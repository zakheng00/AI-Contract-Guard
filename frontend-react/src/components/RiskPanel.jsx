import React from 'react';
import { AlertTriangle, CheckCircle, AlertCircle, Info, Radar, ArrowUpRight } from 'lucide-react';

/**
 * RiskPanel Component
 * Right panel: Displays risk analysis results from AI
 * Interactive: clicking a risk scrolls PDF to relevant location
 */
export function RiskPanel({ risks = [], onRiskClick, loading = false }) {
  const safeRisks = Array.isArray(risks) ? risks : [];

  const getRiskIcon = (status) => {
    switch (status) {
      case 'Pass':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Risk':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'Warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getRiskBadge = (status) => {
    switch (status) {
      case 'Pass':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Risk':
        return 'bg-rose-50 text-rose-700 border border-rose-200';
      case 'Warning':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  const getRiskColor = (status) => {
    switch (status) {
      case 'Pass':
        return 'border-l-4 border-green-600 bg-green-50';
      case 'Risk':
        return 'border-l-4 border-red-600 bg-red-50';
      case 'Warning':
        return 'border-l-4 border-yellow-600 bg-yellow-50';
      default:
        return 'border-l-4 border-blue-600 bg-blue-50';
    }
  };

  const passed = safeRisks.filter((r) => r.status === 'Pass').length;
  const warnings = safeRisks.filter((r) => r.status === 'Warning').length;
  const critical = safeRisks.filter((r) => r.status === 'Risk').length;

  return (
    <div className="flex flex-col h-full rounded-2xl overflow-hidden border border-white/10 bg-[#0f1316] shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
      <div className="sticky top-0 z-10 bg-gradient-to-r from-[#1b3f46] via-[#1f5255] to-[#25666a] text-white p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-teal-100/90">AI Risk Intelligence</p>
            <h2 className="text-xl font-semibold mt-1">Clause Risk Report</h2>
          </div>
          <Radar className="w-5 h-5 text-teal-100" />
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 text-center text-sm">
          <div className="rounded-lg bg-white/10 py-2">
            <p className="text-lg font-semibold">{passed}</p>
            <p className="text-xs text-teal-100">Pass</p>
          </div>
          <div className="rounded-lg bg-white/10 py-2">
            <p className="text-lg font-semibold">{warnings}</p>
            <p className="text-xs text-teal-100">Warning</p>
          </div>
          <div className="rounded-lg bg-white/10 py-2">
            <p className="text-lg font-semibold">{critical}</p>
            <p className="text-xs text-teal-100">Risk</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-3 bg-[#0f1316]">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-slate-300 text-center">
              <div className="animate-spin mb-2 text-xl">⟳</div>
              <p>Analyzing contract...</p>
            </div>
          </div>
        ) : safeRisks.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-300">
            <p className="text-center max-w-xs">No analysis yet. Upload a contract to generate a detailed clause-by-clause risk report.</p>
          </div>
        ) : (
          safeRisks.map((risk, index) => (
            <div
              key={index}
              onClick={() => onRiskClick?.(risk)}
              className={`p-4 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${getRiskColor(
                risk.status
              )}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">{getRiskIcon(risk.status)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{risk.clause_name}</h3>
                    <span className={`inline-flex px-2 py-1 rounded-full text-[11px] font-semibold ${getRiskBadge(risk.status)}`}>
                      {risk.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{risk.reason}</p>
                  {risk.suggestion && (
                    <div className="mt-2 p-2.5 bg-white/90 rounded-lg text-sm text-slate-700 border border-teal-100">
                      <strong>Suggestion:</strong> {risk.suggestion}
                    </div>
                  )}
                  <div className="mt-2 text-xs text-slate-600 inline-flex items-center gap-1">
                    Jump to location
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {safeRisks.length > 0 && (
        <div className="border-t border-white/10 bg-[#12181c] p-3 text-xs text-slate-300 text-center">
          Click any risk card to navigate to the related contract page.
        </div>
      )}
    </div>
  );
}
