import os
import time
import psycopg2
from psycopg2.extras import RealDictCursor, execute_values
import pandas as pd
import re
import json

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:ali123@db:5432/csv_system")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "/app")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")


def generate_slug(text):
    text = str(text).lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '-', text)
    text = re.sub(r'^-+|-+$', '', text)
    return text


def normalize_price(price):
    if pd.isna(price):
        return None
    price_str = str(price).replace('$', '').replace(',', '').replace('₹', '').replace('€', '').strip()
    try:
        return round(float(price_str), 2)
    except ValueError:
        return None


def safe_float(value):
    if pd.isna(value):
        return None
    try:
        return round(float(value), 2)
    except (ValueError, TypeError):
        return None


def find_column(df_columns, candidates):
    columns_lower = {col: col.lower().strip() for col in df_columns}
    for candidate in candidates:
        for col, lower in columns_lower.items():
            if candidate.lower() in lower:
                return col
    return None


def generate_ai_summary(insights_dict):
    """Call Groq API (Llama 3) for high-quality insights summary."""
    if GROQ_API_KEY:
        try:
            import requests as req
            prompt = f"""You are a senior data analyst. Analyze this dataset summary and write a concise, 
professional insight report (2-3 sentences). Highlight the most important patterns or anomalies.
Be specific with the numbers provided.

Dataset stats:
- Total rows: {insights_dict['total_rows']}
- Processed rows: {insights_dict['processed_rows']}
- Duplicates removed: {insights_dict['duplicates_removed']}
- Columns detected: {', '.join(insights_dict['columns_detected'])}
- Missing fields: {json.dumps(insights_dict['missing_fields'])}
- Most common category: {insights_dict.get('most_common_category', 'N/A')}
- Price range: {json.dumps(insights_dict.get('price_stats', {}))}
- Rating range: {json.dumps(insights_dict.get('rating_stats', {}))}
- Data quality score: {insights_dict['data_quality_score']}/100

Format: Write in plain English without any introductory phrases or markdown formatting.
"""
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "llama-3.1-8b-instant",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.5
            }
            resp = req.post(url, json=payload, headers=headers, timeout=15)
            if resp.status_code != 200:
                print(f"Groq API returned status {resp.status_code}: {resp.text}")
            resp.raise_for_status()
            
            return resp.json()["choices"][0]["message"]["content"].strip()
        except Exception as e:
            print(f"Groq API call failed: {e}")

    d = insights_dict
    parts = [f"The dataset contains {d['total_rows']} total rows with {d['processed_rows']} successfully processed."]
    if d['duplicates_removed'] > 0:
        parts.append(f"{d['duplicates_removed']} duplicate entries were removed.")
    missing = d.get('missing_fields', {})
    if missing:
        worst = max(missing, key=missing.get)
        parts.append(f"The '{worst}' column had {missing[worst]} missing values.")
    cat = d.get('most_common_category')
    if cat: parts.append(f"Top category: {cat}.")
    return " ".join(parts)


def build_insights(df, name_col, price_col, category_col, rating_col, initial_count, processed_count, dup_count):
    insights = {}
    insights['total_rows'] = initial_count
    insights['processed_rows'] = processed_count
    insights['duplicates_removed'] = dup_count
    insights['error_rows'] = initial_count - processed_count - dup_count
    
    detected = [col for col in [name_col, price_col, category_col, rating_col] if col]
    insights['columns_detected'] = detected

    missing_fields = {}
    col_map = {'name': name_col, 'price': price_col, 'category': category_col, 'rating': rating_col}
    for field, col in col_map.items():
        if col and col in df.columns:
            null_count = int(df[col].isna().sum() + (df[col].astype(str).str.lower() == 'nan').sum())
            if null_count > 0: missing_fields[field] = null_count
    insights['missing_fields'] = missing_fields

    if category_col and category_col in df.columns:
        top_cat = df[category_col].astype(str).replace('nan', None).dropna().mode()
        insights['most_common_category'] = str(top_cat.iloc[0]) if not top_cat.empty else None
    
    if price_col and price_col in df.columns:
        clean_prices = df[price_col].apply(normalize_price).dropna()
        if not clean_prices.empty:
            insights['price_stats'] = {
                'min': round(float(clean_prices.min()), 2),
                'max': round(float(clean_prices.max()), 2),
                'avg': round(float(clean_prices.mean()), 2),
            }

    if rating_col and rating_col in df.columns:
        clean_ratings = df[rating_col].apply(safe_float).dropna()
        if not clean_ratings.empty:
            insights['rating_stats'] = {
                'min': round(float(clean_ratings.min()), 2),
                'max': round(float(clean_ratings.max()), 2),
                'avg': round(float(clean_ratings.mean()), 2),
            }

    total_cells = initial_count * len(detected) if detected else 1
    missing_cells = sum(missing_fields.values())
    insights['data_quality_score'] = max(0, round(100 - (missing_cells / total_cells * 100) - (dup_count / max(initial_count, 1) * 20)))
    insights['summary'] = generate_ai_summary(insights)
    return insights


def process_file(conn, file_record):
    file_id = file_record['id']
    file_path = file_record['filePath']
    print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Processing File ID {file_id}")

    try:
        full_path = os.path.join(UPLOAD_DIR, file_path) if not file_path.startswith(UPLOAD_DIR) else file_path
        if not os.path.exists(full_path): raise FileNotFoundError("File note found on server.")
        
        df = pd.read_csv(full_path)
        if df.empty: raise ValueError("CSV is completely empty.")
        
        initial_count = len(df)
        if initial_count > 10000:
            raise ValueError(f"Limit Exceeded: File has {initial_count} rows. Maximum allowed is 10,000.")

        name_col = find_column(df.columns, ['name', 'title', 'product', 'item'])
        price_col = find_column(df.columns, ['price', 'cost', 'amount', 'mrp'])
        category_col = find_column(df.columns, ['category', 'type', 'department', 'group'])
        rating_col = find_column(df.columns, ['rating', 'stars', 'score', 'review'])
        desc_col = find_column(df.columns, ['description', 'desc', 'details', 'info'])

        if not name_col:
            name_col = next((c for c in df.columns if df[c].dtype == 'object'), None)
            if not name_col: raise ValueError("Could not detect a product name column.")

        df[name_col] = df[name_col].astype(str).str.strip()
        df = df[df[name_col].notna() & (df[name_col] != '') & (df[name_col].str.lower() != 'nan')]
        
        df['_slug'] = df[name_col].apply(generate_slug)
        df['_price'] = df[price_col].apply(normalize_price) if price_col else None
        df['_category'] = df[category_col].astype(str).str.strip().replace('nan', None) if category_col else None
        df['_rating'] = df[rating_col].apply(safe_float) if rating_col else None
        df['_desc'] = df[desc_col].astype(str).str.strip().replace('nan', None) if desc_col else None

        df.drop_duplicates(subset=[name_col], keep='first', inplace=True)
        processed_count = len(df)
        dup_count = initial_count - processed_count
        
        insights = build_insights(df, name_col, price_col, category_col, rating_col, initial_count, processed_count, dup_count)
        
        records = [
            (
                file_id, 
                str(row[name_col]).strip(), 
                row['_slug'], 
                None if pd.isna(row['_price']) else row['_price'],
                None if pd.isna(row['_category']) else row['_category'],
                None if pd.isna(row['_rating']) else row['_rating'],
                None if pd.isna(row['_desc']) else row['_desc'],
                'now()'
            )
            for _, row in df.iterrows()
        ]

        with conn.cursor() as cur:
            insert_query = """INSERT INTO "Product" ("fileId", "name", "slug", "price", "category", "rating", "description", "createdAt") VALUES %s"""
            execute_values(cur, insert_query, records)
            
            update_query = """UPDATE "File" SET status = 'Completed', "errorMessage" = %s, "totalRows" = %s, "processedRows" = %s, "insights" = %s WHERE id = %s"""
            cur.execute(update_query, (f"Successfully processed {processed_count} products.", initial_count, processed_count, json.dumps(insights), file_id))
        
        conn.commit()
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] File ID {file_id} Completed.")

    except Exception as e:
        conn.rollback()
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] File ID {file_id} Failed: {e}")
        with conn.cursor() as cur:
            cur.execute("""UPDATE "File" SET status = 'Failed', "errorMessage" = %s WHERE id = %s""", (str(e), file_id))
        conn.commit()


def main():
    print("Python CSV Worker (Groq Llama 3) started.")
    while True:
        try:
            conn = psycopg2.connect(DATABASE_URL)
            print("Connected to Database!")
            break
        except Exception as e:
            print(f"Retrying connection: {e}"); time.sleep(5)

    while True:
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute("""SELECT * FROM "File" WHERE status = 'Pending' ORDER BY "uploadedAt" ASC LIMIT 1""")
                row = cur.fetchone()
                if row:
                    file_id = row['id']
                    cur.execute("""UPDATE "File" SET status = 'Processing' WHERE id = %s AND status = 'Pending' RETURNING id""", (file_id,))
                    if cur.fetchone():
                        conn.commit()
                        time.sleep(2)
                        process_file(conn, row)
                else: conn.commit(); time.sleep(2)
        except Exception as e:
            print(f"Polling error: {e}"); conn.rollback(); time.sleep(5)


if __name__ == "__main__":
    main()
