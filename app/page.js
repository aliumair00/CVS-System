"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const uploadFile = async () => {
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setFile(null);
        window.location.href = "/files";
      } else {
        const result = await response.json();
        console.error("Upload error:", result.error);
        alert(`Upload failed: ${result.error || 'Unknown error occurred'}`);
      }
    } catch (error) {
      console.error("Upload exception:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 sm:px-6 animate-in py-8 sm:py-0">
      <div className="w-full max-w-2xl text-center mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-900 dark:text-white leading-tight">
          Import Your Data <br className="block sm:hidden" /> <span className="text-primary-600">Effortlessly</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-lg mx-auto px-2">
          Upload your CSV files and watch them transform into beautiful, organized product lists in seconds.
        </p>
      </div>

      <div 
        className={`w-full max-w-2xl p-1 lg:p-2 rounded-3xl transition-all duration-300 ${
          isDragging ? 'bg-primary-500 shadow-2xl shadow-primary-500/20' : 'bg-gray-100 dark:bg-slate-800/50'
        }`}
      >
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative group flex flex-col items-center justify-center w-full min-h-[250px] sm:min-h-[350px] border-2 border-dashed rounded-[1.25rem] transition-all duration-300 px-4 py-8 sm:px-6 sm:py-12 ${
            isDragging 
            ? 'bg-white dark:bg-slate-950 border-primary-500' 
            : 'bg-white dark:bg-slate-950 border-gray-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-600'
          }`}
        >
          <div className={`mb-6 p-4 rounded-2xl transition-all duration-300 ${
            isDragging ? 'bg-primary-50 scale-110' : 'bg-gray-50 dark:bg-slate-900 group-hover:scale-105'
          }`}>
            <svg 
              className={`w-12 h-12 transition-colors duration-300 ${isDragging ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-500'}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          <div className="text-center mb-8 px-2 max-w-full">
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mb-2 truncate px-2">
              {file ? file.name : "Select or drag a CSV file"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {file 
                ? `${(file.size / 1024).toFixed(2)} KB - Ready to upload` 
                : "Limit 50MB per file • Only CSV files"}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full mt-2 max-w-xs sm:max-w-none mx-auto">
            <label className="text-center cursor-pointer bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 px-6 py-3 rounded-xl font-semibold shadow-sm transition-all hover:bg-gray-50 dark:hover:bg-slate-800 active:scale-95 w-full sm:w-auto">
              <span>Choose File</span>
              <input 
                type="file" 
                accept=".csv" 
                className="hidden" 
                onChange={(e) => setFile(e.target.files[0])}
              />
            </label>
            
            <button 
              onClick={uploadFile}
              disabled={!file || isUploading}
              className={`px-6 sm:px-8 py-3 rounded-xl font-semibold shadow-lg transition-all active:scale-95 w-full sm:w-auto ${
                file && !isUploading
                ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-primary-600/20' 
                : 'bg-gray-200 dark:bg-slate-800 text-gray-400 cursor-not-allowed opacity-50'
              }`}
            >
              {isUploading ? "Processing..." : "Upload Now"}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 w-full max-w-4xl text-center md:text-left pb-8 sm:pb-0">
        <div className="p-5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="text-primary-600 mb-2 font-bold text-xl">01</div>
          <h4 className="font-semibold mb-1 text-slate-900 dark:text-white">Simple Upload</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">Just drag and drop your file and we handle the rest.</p>
        </div>
        <div className="p-5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="text-primary-600 mb-2 font-bold text-xl">02</div>
          <h4 className="font-semibold mb-1 text-slate-900 dark:text-white">Process Data</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">Real-time parsing and validation of your products.</p>
        </div>
        <div className="p-5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800 shadow-sm sm:col-span-2 md:col-span-1 hover:shadow-md transition-shadow">
          <div className="text-primary-600 mb-2 font-bold text-xl">03</div>
          <h4 className="font-semibold mb-1 text-slate-900 dark:text-white">View Results</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">Browse your imported data in a clean product grid.</p>
        </div>
      </div>
    </div>
  );
}

