import React, { useState } from 'react';
import { FileText, Download, ShieldCheck, Sparkles, ArrowRight, Lock } from 'lucide-react';
import { ContractViewer } from './components/ContractViewer';
import { RiskPanel } from './components/RiskPanel';
import { UploadZone } from './components/UploadZone';
import { useContract } from './hooks/useContract';

function App() {
  const {
    loading,
    error,
    contractData,
    riskAnalysis,
    uploadContract,
    analyzeContract,
    exportReport,
    clearError,
  } = useContract();

  const [uploadedFile, setUploadedFile] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  const handleFileSelect = async (file) => {
    if (file === null) {
      setUploadedFile(null);
      setPdfUrl(null);
      return;
    }

    setUploadedFile(file);

    try {
      const result = await uploadContract(file);
      if (file.type === 'application/pdf') {
        const url = URL.createObjectURL(file);
        setPdfUrl(url);
      } else {
        setPdfUrl(null);
      }

      if (result.id) {
        await analyzeContract(result.id);
      }
    } catch (err) {
      console.error('Upload error:', err);
    }
  };

  const handleExport = async () => {
    if (!contractData?.id) return;
    try {
      await exportReport(contractData.id, 'pdf');
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  const handleRiskClick = (risk) => {
    if (risk.location?.page) {
      const event = new CustomEvent('scrollToPdf', {
        detail: { pageNumber: risk.location.page },
      });
      window.dispatchEvent(event);
    }
  };

  return (
    <div className="app-shell">
      {/* Background grid */}
      <div className="bg-grid" />
      {/* Noise texture overlay */}
      <div className="noise-overlay" />

      {/* Accent glow blobs */}
      <div className="glow-blob glow-blob--a" />
      <div className="glow-blob glow-blob--b" />

      {/* ── Header ── */}
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <FileText size={18} strokeWidth={2.2} />
            </div>
            <div className="brand-text">
              <span className="brand-name">ContractGuard</span>
              <span className="brand-sub">AI · Legal Intelligence</span>
            </div>
          </div>

          <nav className="header-nav">
            <span className="nav-badge">
              <Lock size={11} />
              End-to-end encrypted
            </span>
            <span className="nav-badge nav-badge--accent">
              <ShieldCheck size={11} />
              Model Ready
            </span>
          </nav>
        </div>
        <div className="header-rule" />
      </header>

      {/* ── Main ── */}
      <main className="site-main">
        {/* Hero */}
        <section className="hero reveal">
          <p className="hero-eyebrow">
            <Sparkles size={12} />
            Contract Intelligence Workspace
          </p>
          <h1 className="hero-headline">
            Upload once.&nbsp;
            <em>Audit clauses,</em>
            <br />
            prioritize legal risk.
          </h1>
          <p className="hero-sub">
            Explainable risk signals. Clause-level precision. Results in minutes—not days.
          </p>
        </section>

        {/* Error banner */}
        {error && (
          <div className="error-banner reveal">
            <span>{error}</span>
            <button onClick={clearError} className="error-close">✕</button>
          </div>
        )}

        {/* Upload card */}
        <section className="card upload-card reveal" style={{ animationDelay: '0.1s' }}>
          <div className="card-header">
            <span className="card-label">01 &mdash; Document</span>
            <h2 className="card-title">Upload Contract</h2>
          </div>
          <UploadZone onFileSelect={handleFileSelect} uploading={loading} uploadedFile={uploadedFile} />
        </section>

        {/* Document + Risk split */}
        {uploadedFile && (
          <section className="workspace reveal" style={{ animationDelay: '0.18s' }}>
            <div className="workspace-panel">
              <div className="panel-header">
                <span className="card-label">02 &mdash; Document</span>
                <h3 className="panel-title">Contract Viewer</h3>
              </div>
              <div className="panel-body">
                <ContractViewer pdfUrl={pdfUrl} />
              </div>
            </div>

            <div className="workspace-divider">
              <ArrowRight size={14} />
            </div>

            <div className="workspace-panel">
              <div className="panel-header">
                <span className="card-label">03 &mdash; Analysis</span>
                <h3 className="panel-title">Risk Signals</h3>
              </div>
              <div className="panel-body">
                <RiskPanel risks={riskAnalysis} onRiskClick={handleRiskClick} loading={loading} />
              </div>
            </div>
          </section>
        )}

        {/* Export */}
        {contractData && (
          <div className="export-row reveal" style={{ animationDelay: '0.26s' }}>
            <button
              onClick={handleExport}
              disabled={loading || !contractData.id}
              className="export-btn"
            >
              <Download size={16} strokeWidth={2.2} />
              Export Full Report
            </button>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="site-footer">
        <p>© {new Date().getFullYear()} ContractGuard &mdash; AI Legal Intelligence</p>
        <p>Powered by large language models. Not a substitute for qualified legal counsel.</p>
      </footer>
    </div>
  );
}

export default App;