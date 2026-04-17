"use client";

import { useState, useEffect, useRef } from "react";

function InsightsModal({ file, onClose }) {
  const ins = file?.insights;
  if (!ins) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Insights</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{file.fileName}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
            <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* AI Summary */}
          {ins.summary && (
            <div className="p-4 rounded-2xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">AI Summary</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{ins.summary}</p>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total Rows", value: ins.total_rows ?? file.totalRows ?? "—", color: "text-slate-900 dark:text-white" },
              { label: "Processed", value: ins.processed_rows ?? file.processedRows ?? "—", color: "text-emerald-600" },
              { label: "Duplicates", value: ins.duplicates_removed ?? "0", color: "text-amber-600" },
              { label: "Quality Score", value: ins.data_quality_score != null ? `${ins.data_quality_score}/100` : "—", color: "text-primary-600" },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 text-center">
                <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Missing Fields */}
          {ins.missing_fields && Object.keys(ins.missing_fields).length > 0 ? (
            <div>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Missing / Incomplete Fields</h3>
              <div className="space-y-2">
                {Object.entries(ins.missing_fields).map(([field, count]) => (
                  <div key={field} className="flex items-center justify-between p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20">
                    <span className="text-sm font-medium text-rose-700 dark:text-rose-400 capitalize">{field}</span>
                    <span className="text-xs font-bold text-rose-600 bg-rose-100 dark:bg-rose-500/20 px-2 py-0.5 rounded-full">{count} empty rows</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
              <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">No missing fields detected</span>
            </div>
          )}

          {/* Category + Price + Rating stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ins.most_common_category && (
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800">
                <p className="text-xs text-slate-500 mb-1">Most Common Category</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{ins.most_common_category}</p>
              </div>
            )}
            {ins.price_stats && (
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800">
                <p className="text-xs text-slate-500 mb-1">Price Range</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  ${ins.price_stats.min} — ${ins.price_stats.max}
                </p>
                <p className="text-xs text-slate-500">Avg: ${ins.price_stats.avg}</p>
              </div>
            )}
            {ins.rating_stats && (
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800">
                <p className="text-xs text-slate-500 mb-1">Rating Range</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {ins.rating_stats.min} — {ins.rating_stats.max}
                </p>
                <p className="text-xs text-slate-500">Avg: {ins.rating_stats.avg}</p>
              </div>
            )}
            {ins.columns_detected && (
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800">
                <p className="text-xs text-slate-500 mb-2">Columns Detected</p>
                <div className="flex flex-wrap gap-1">
                  {ins.columns_detected.map((col) => (
                    <span key={col} className="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-400 font-medium">{col}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ file, onConfirm, onCancel, isDeleting }) {
  if (!file) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-600 flex items-center justify-center mb-4">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Delete File</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Are you sure you want to delete <span className="font-semibold text-slate-700 dark:text-slate-300">{file.fileName}</span>? This will permanently remove it and all processed products.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              disabled={isDeleting}
              className="px-4 py-2 flex-1 sm:flex-none text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-4 py-2 flex-1 sm:flex-none text-sm font-semibold text-white bg-rose-600 rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDeleting ? "Deleting..." : "Delete Permanently"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FilesPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const intervalRef = useRef(null);

  const ACTIVE_STATUSES = ["Pending", "Processing"];

  const fetchFiles = async () => {
    if (selectedFile || fileToDelete || isDeleting) return;

    try {
      const response = await fetch("/api/files");
      if (response.ok) {
        const data = await response.json();
        setFiles(data);
        setLastUpdated(new Date());
        const hasActive = data.some((f) => ACTIVE_STATUSES.includes(f.status));
        if (!hasActive && intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    } catch (error) {
      console.error("Failed to fetch files:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
    intervalRef.current = setInterval(fetchFiles, 2000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const executeDelete = async () => {
    if (!fileToDelete) return;
    
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/files/${fileToDelete.id}`, { 
        method: "DELETE",
      });
      
      const result = await response.json();

      if (response.ok) {
        setFiles(prev => prev.filter(f => f.id !== fileToDelete.id));
        setFileToDelete(null);
      } else {
        alert("Failed to delete file: " + (result.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Error deleting file.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      case "Processing":
        return "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 animate-pulse";
      case "Failed":
        return "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  };

  const totalRows = files.reduce((sum, f) => sum + (f.totalRows || 0), 0);
  const processedRows = files.reduce((sum, f) => sum + (f.processedRows || 0), 0);
  const failedFiles = files.filter((f) => f.status === "Failed").length;

  return (
    <div className="flex-1 p-6 md:p-12 animate-in">
      {selectedFile && <InsightsModal file={selectedFile} onClose={() => setSelectedFile(null)} />}
      <DeleteConfirmModal 
        file={fileToDelete} 
        isDeleting={isDeleting}
        onConfirm={executeDelete} 
        onCancel={() => setFileToDelete(null)} 
      />
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Uploaded Files</h1>
            <p className="text-slate-500 dark:text-slate-400">Track and manage your data imports.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
            {files.some((f) => ACTIVE_STATUSES.includes(f.status)) ? (
              <span className="flex items-center gap-1.5 text-amber-500 font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                Live — auto-refreshing
              </span>
            ) : (
              <span>{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : ""}</span>
            )}
          </div>
        </header>

        {/* Stats Banner */}
        {files.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "Total Rows Imported", value: totalRows.toLocaleString(), icon: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4", color: "text-primary-600" },
              { label: "Processed Rows", value: processedRows.toLocaleString(), icon: "M5 13l4 4L19 7", color: "text-emerald-600" },
              { label: "Failed Files", value: failedFiles, icon: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z", color: failedFiles > 0 ? "text-rose-600" : "text-slate-400" },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl bg-gray-50 dark:bg-slate-800 ${stat.color}`}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                    </svg>
                  </div>
                  <div>
                    <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-slate-500">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-50 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">File Name</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Rows</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Products</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Uploaded</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-48"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-12 mx-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-12 mx-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-24"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-20 mx-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-16 ml-auto"></div></td>
                    </tr>
                  ))
                ) : files.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">No files uploaded yet.</td>
                  </tr>
                ) : (
                  files.map((file) => (
                    <tr key={file.id} className="group hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary-50 dark:bg-primary-500/10 text-primary-600">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <span className="font-medium text-slate-900 dark:text-slate-200 block">{file.fileName}</span>
                            {file.status === "Failed" && file.errorMessage && (
                              <span className="text-[10px] text-rose-500 line-clamp-1">{file.errorMessage}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 text-center">
                        {file.totalRows != null ? file.totalRows : "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 text-center">{file._count.products}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{formatDate(file.uploadedAt)}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyles(file.status)}`}>
                          {["Processing", "Pending"].includes(file.status) && (
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current"></span>
                            </span>
                          )}
                          {file.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {file.insights && (
                            <button
                              onClick={() => setSelectedFile(file)}
                              className="text-xs font-semibold text-primary-600 hover:text-primary-700 px-3 py-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-colors"
                            >
                              View Insights
                            </button>
                          )}
                          <button
                            onClick={() => setFileToDelete(file)}
                            className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors border border-transparent hover:border-rose-100 dark:hover:border-rose-500/20"
                            title="Delete File"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 bg-gray-50/30 dark:bg-slate-800/20 border-t border-gray-50 dark:border-slate-800">
            <span className="text-sm text-slate-500">
              {files.length} {files.length === 1 ? "file" : "files"} found
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
