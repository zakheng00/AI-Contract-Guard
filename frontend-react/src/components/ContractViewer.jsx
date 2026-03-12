import React, { useEffect, useState } from 'react';
import { Document, Page } from 'react-pdf';
import { FileSearch, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * ContractViewer Component
 * Left panel: PDF preview with optional highlighting
 * Displays the uploaded contract document
 */
export function ContractViewer({ pdfUrl, highlightedPages = [] }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageWidth, setPageWidth] = useState(520);
  const [pdfError, setPdfError] = useState('');

  useEffect(() => {
    const updatePageWidth = () => {
      if (window.innerWidth < 768) {
        setPageWidth(310);
      } else if (window.innerWidth < 1280) {
        setPageWidth(430);
      } else {
        setPageWidth(560);
      }
    };

    updatePageWidth();
    window.addEventListener('resize', updatePageWidth);

    return () => window.removeEventListener('resize', updatePageWidth);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setPdfError('');
    setNumPages(numPages);
  };

  const onDocumentLoadError = (error) => {
    console.error('PDF load error:', error);
    setNumPages(null);
    setPdfError(error?.message || 'Failed to load PDF file.');
  };

  useEffect(() => {
    setPdfError('');
    setPageNumber(1);
  }, [pdfUrl]);

  const goToPreviousPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= numPages) {
      setPageNumber(page);
    }
  };

  return (
    <div className="flex flex-col h-full rounded-2xl overflow-hidden border border-slate-200 bg-white/90 backdrop-blur-sm shadow-[0_14px_34px_rgba(20,34,41,0.08)]">
      <div className="bg-[#142b31] text-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-teal-200">Document Workspace</p>
            <h2 className="text-lg font-semibold mt-1">Contract Preview</h2>
          </div>
          {numPages && (
            <span className="text-xs px-2 py-1 rounded-full bg-white/10 border border-white/20">
              {numPages} pages
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 md:p-5 bg-[radial-gradient(circle_at_20%_20%,#f8fcfb_0%,#edf4f2_52%,#e6efec_100%)] flex justify-center">
        {pdfUrl ? (
          <div className="bg-white rounded-xl shadow-[0_10px_30px_rgba(20,34,41,0.12)] border border-slate-200 p-2">
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              error="Unable to preview this file as PDF. Try another PDF or re-export the document."
            >
              <Page pageNumber={pageNumber} width={pageWidth} />
            </Document>
            {pdfError && (
              <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {pdfError}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-500 text-center py-16">
            <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-700 grid place-items-center mb-3">
              <FileSearch className="w-7 h-7" />
            </div>
            <p className="font-semibold text-slate-700">No contract loaded</p>
            <p className="text-sm text-slate-500 mt-1">Upload a PDF or DOCX to start inspection.</p>
          </div>
        )}
      </div>

      {numPages && (
        <div className="border-t border-slate-200 bg-white/95 p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              onClick={goToPreviousPage}
              disabled={pageNumber <= 1}
              className="inline-flex items-center gap-1 px-4 py-2 bg-teal-700 text-white rounded-lg hover:bg-teal-800 disabled:bg-slate-300 disabled:text-slate-500 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <div className="text-sm text-slate-600 font-medium">
              Page {pageNumber} of {numPages}
            </div>

            <button
              onClick={goToNextPage}
              disabled={pageNumber >= numPages}
              className="inline-flex items-center gap-1 px-4 py-2 bg-teal-700 text-white rounded-lg hover:bg-teal-800 disabled:bg-slate-300 disabled:text-slate-500 transition"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex gap-2 flex-wrap">
            {Array.from({ length: Math.min(numPages, 5) }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  pageNumber === page
                    ? 'bg-[#142b31] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
