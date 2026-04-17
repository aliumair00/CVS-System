# CSV Inventory System

A full-stack application for uploading and managing CSV inventory data. Built with Next.js, PostgreSQL, Prisma, and a Python background worker.

## Features

- **Next.js Frontend & API:** Provides a responsive UI (with Tailwind CSS) for uploading and managing inventory data.
- **Python Background Worker:** Processes uploaded CSV files in the background, allowing handling of large datasets without blocking the main application.
- **PostgreSQL Database:** Robust relational database for storing inventory records.
- **Dockerized Setup:** Simple service orchestration using Docker Compose.

## Prerequisites

- Node.js (v18+)
- Docker and Docker Compose
- API Key from Groq (if applicable)

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/aliumair00/CVS-System.git
   cd CVS-System/project
   ```

2. **Install Frontend dependencies:**
   ```bash
   npm install
   ```

3. **Environment Variables:**
   Create a `.env` file in the root directory of the project and configure necessary environment variables:
   ```env
   DATABASE_URL="postgresql://postgres:ali123@localhost:5432/csv_system"
   GROQ_API_KEY="your_groq_api_key_here"
   ```
   *Note: The `.env` file is excluded from version control for security.*

4. **Start the database and worker:**
   Run the following command to start the PostgreSQL database and the Python worker via Docker Compose:
   ```bash
   docker-compose up -d
   ```

5. **Run Database Migrations:**
   Apply Prisma migrations to initialize the database schema:
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

6. **Start the development server:**
   ```bash
   npm run dev
   ```

7. **Access the application:**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Approach & Tradeoffs

- **Background Processing vs Synchronous API:** Instead of parsing and inserting large CSV files directly in the Next.js API route (which could lead to timeouts or memory issues), parsing and processing is offloaded to a dedicated Python worker running in a Docker container. This ensures better scalability, reliability, and responsiveness of the frontend at the cost of additional architectural complexity.
- **File System Storage:** Uploaded files are temporarily stored in the local `uploads` directory for the worker to pick up and process. While suitable for a single-server setup, a distributed file storage service (like AWS S3) might be necessary if this were scaled horizontally across multiple servers.
- **Prisma ORM:** Used Prisma for type-safe database access. The tradeoff is the abstraction layer which makes writing highly complex optimal raw SQL less direct, but it significantly speeds up development, migrations, and schema management.
- **Tailwind CSS:** Used for fast, utility-first styling to create a responsive and modern UI without having to manage separate CSS files or external UI component libraries.
