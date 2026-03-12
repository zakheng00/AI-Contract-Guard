import React, { useRef } from 'react';
import { Upload, FileText, X, FileCheck2 } from 'lucide-react';

/**
 * UploadZone Component
 * Handles contract file uploads (PDF, DOCX)
 * Drag-and-drop enabled
 */
export function UploadZone({ onFileSelect, uploading = false, uploadedFile = null }) {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-teal-600', 'bg-teal-50');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('border-teal-600', 'bg-teal-50');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-teal-600', 'bg-teal-50');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
        onFileSelect(file);
      } else {
        alert('Please upload a PDF or DOCX file');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
          className={`lg:col-span-2 border-2 border-dashed rounded-2xl p-7 cursor-pointer transition-all duration-300 ${
            uploading
              ? 'border-teal-200 bg-teal-50/70'
              : 'border-teal-800/20 bg-white/75 hover:border-teal-600 hover:bg-teal-50/60 hover:shadow-md'
          }`}
        >
          {uploading ? (
            <div className="text-center py-8">
              <div className="animate-spin mb-2 text-2xl text-teal-700">⟳</div>
              <p className="text-teal-900 font-semibold">Uploading and preparing analysis...</p>
              <p className="text-sm text-teal-700/80 mt-1">Large files can take up to a minute.</p>
            </div>
          ) : uploadedFile ? (
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 grid place-items-center mt-0.5">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-slate-900 font-semibold leading-tight break-all">{uploadedFile.name}</p>
                  <p className="text-sm text-slate-600 mt-1">
                    {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB • Ready for review
                  </p>
                  <div className="mt-3 inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Contract loaded
                  </div>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFileSelect(null);
                }}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
                aria-label="Remove uploaded file"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
          ) : (
            <div className="text-center py-5">
              <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white grid place-items-center mx-auto mb-3 shadow-sm">
                <Upload className="w-7 h-7" />
              </div>
              <p className="text-slate-900 font-semibold">Drag and drop your contract</p>
              <p className="text-sm text-slate-600 mt-1">or click to browse local files</p>
              <div className="mt-4 inline-flex gap-2 text-xs text-slate-600">
                <span className="px-2 py-1 rounded-full bg-slate-100 border border-slate-200">PDF</span>
                <span className="px-2 py-1 rounded-full bg-slate-100 border border-slate-200">DOCX</span>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-slate-900 text-slate-100 p-5 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-teal-300" />
            <p className="text-xs uppercase tracking-[0.15em] text-teal-200">Upload Guide</p>
          </div>
          <ul className="space-y-3 text-sm">
            <li className="text-slate-200">Best results on selectable text PDFs, not scanned images.</li>
            <li className="text-slate-300">For long contracts, keep file size below 30MB.</li>
            <li className="text-slate-300">After upload, analysis runs automatically.</li>
          </ul>
          <div className="mt-4 pt-4 border-t border-slate-700 text-xs text-slate-400">
            Data stays in your local project services.
          </div>
        </div>
      </div>
    </div>
  );
}
