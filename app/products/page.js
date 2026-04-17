"use client";

import { useState, useEffect } from "react";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products");
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p) => {
    const s = search.toLowerCase();
    return (
      (p.name && p.name.toLowerCase().includes(s)) ||
      (p.category && p.category.toLowerCase().includes(s)) ||
      (p.slug && p.slug.toLowerCase().includes(s)) ||
      (p.description && p.description.toLowerCase().includes(s))
    );
  });

  // Dynamic columns — only show columns that have at least one non-null value
  const COLUMNS = [
    { key: "name", label: "Product Name" },
    { key: "slug", label: "Slug" },
    { key: "category", label: "Category" },
    { key: "price", label: "Price" },
    { key: "rating", label: "Rating" },
    { key: "description", label: "Description" },
    { key: "file", label: "Source File" },
  ];

  const visibleColumns = COLUMNS.filter((col) => {
    if (col.key === "file") return true;
    return products.some((p) => p[col.key] != null && p[col.key] !== "");
  });

  const renderCell = (product, colKey) => {
    switch (colKey) {
      case "price":
        return product.price != null
          ? <span className="font-bold text-slate-900 dark:text-white">${product.price.toFixed(2)}</span>
          : <span className="text-slate-300 dark:text-slate-600 text-xs italic">—</span>;
      case "rating":
        return product.rating != null ? (
          <span className="inline-flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{product.rating.toFixed(1)}</span>
          </span>
        ) : <span className="text-slate-300 dark:text-slate-600 text-xs italic">—</span>;
      case "category":
        return product.category
          ? <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-500/10 text-primary-700 dark:text-primary-400">{product.category}</span>
          : <span className="text-slate-300 dark:text-slate-600 text-xs italic">—</span>;
      case "slug":
        return product.slug
          ? <span className="font-mono text-xs text-slate-500 dark:text-slate-400">/{product.slug}</span>
          : <span className="text-slate-300 dark:text-slate-600 text-xs italic">—</span>;
      case "description":
        return product.description
          ? <span className="text-sm text-slate-600 dark:text-slate-400 line-clamp-1 max-w-[200px]" title={product.description}>{product.description}</span>
          : <span className="text-slate-300 dark:text-slate-600 text-xs italic">—</span>;
      case "file":
        return <span className="text-xs text-slate-400 font-mono">{product.file?.fileName ?? "—"}</span>;
      default:
        return <span className="text-sm text-slate-700 dark:text-slate-300">{product[colKey] ?? "—"}</span>;
    }
  };

  return (
    <div className="flex-1 p-6 md:p-12 animate-in">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Products Catalog</h1>
            <p className="text-slate-500 dark:text-slate-400">
              {loading ? "Loading..." : `${filteredProducts.length} of ${products.length} products`}
            </p>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all w-full md:w-64"
            />
            <svg className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </header>

        {loading ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden animate-pulse">
            <div className="h-12 bg-gray-50 dark:bg-slate-800 border-b border-gray-100 dark:border-slate-800"></div>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 border-b border-gray-50 dark:border-slate-800 flex items-center px-6 gap-8">
                <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-40"></div>
                <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-20"></div>
                <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-16"></div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 dark:bg-slate-900/30 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-400">No products found</h3>
            <p className="text-slate-500 mt-2">Try uploading a CSV or changing your search.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-800/50">
                    <th className="px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider w-10">#</th>
                    {visibleColumns.map((col) => (
                      <th key={col.key} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                  {filteredProducts.map((product, idx) => (
                    <tr key={product.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-4 py-3 text-xs text-slate-400 font-mono">{idx + 1}</td>
                      {visibleColumns.map((col) => (
                        <td key={col.key} className="px-4 py-3">
                          {renderCell(product, col.key)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-3 bg-gray-50/30 dark:bg-slate-800/20 border-t border-gray-50 dark:border-slate-800">
              <span className="text-xs text-slate-400">
                Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
                {search && ` matching "${search}"`}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
