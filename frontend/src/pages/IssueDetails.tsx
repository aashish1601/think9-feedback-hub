import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Sparkles, ShieldCheck, Flame, AlertTriangle, Layers, Quote } from 'lucide-react';

export default function IssueDetails() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get(`/issues/${id}`).then(res => setData(res.data)).catch(console.error);
  }, [id]);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-mono animate-pulse">Retrieving RAG Cluster Evidence...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link to="/issues" className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-mono">
              <ArrowLeft size={14} /> Back to Issues
            </Link>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            {data.cluster.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {data.cluster.is_emerging && (
            <span className="flex items-center gap-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-semibold">
              <Flame size={14} /> Emerging Spike
            </span>
          )}
          {data.cluster.is_cross_brand && (
            <span className="flex items-center gap-1 bg-purple-500/10 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-full text-xs font-semibold">
              <AlertTriangle size={14} /> Cross-Brand Cluster
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: RAG Customer Evidence */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <h3 className="font-bold text-slate-200 text-base flex items-center gap-2">
                <Quote className="text-indigo-400" size={20} />
                <span>RAG Evidence (Customer Feedback Quotes)</span>
              </h3>
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md">
                {data.feedbacks.length} Items
              </span>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {data.feedbacks.map((fb: any) => (
                <div
                  key={fb.id}
                  className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl relative space-y-3 hover:border-slate-700 transition-colors"
                >
                  {fb.is_growth_opportunity && (
                    <span className="absolute top-3 right-3 bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Sparkles size={10} /> Growth Opp
                    </span>
                  )}
                  <p className="text-sm text-slate-200 leading-relaxed italic font-serif">
                    "{fb.text}"
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                    <span className="bg-indigo-950/80 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded text-[11px]">
                      {fb.brand || 'General Brand'}
                    </span>
                    <span>{fb.date}</span>
                    <span
                      className={`font-semibold ${
                        fb.severity === 'High' ? 'text-red-400' : 'text-slate-400'
                      }`}
                    >
                      Sev: {fb.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Hypothesis & Metrics */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Hypothesis Card */}
          <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-5">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
              <Sparkles size={18} />
              <span>Gemini Quality Analyst Synthesis</span>
            </div>

            {data.action ? (
              <>
                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-2">Root-Cause Hypothesis</span>
                  <p className="text-sm text-slate-200 italic leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    "{data.action.hypothesis}"
                  </p>
                </div>

                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-2">Recommended Remediation Action</span>
                  <div className="p-4 bg-indigo-950/60 border border-indigo-500/30 rounded-xl text-sm text-indigo-200 font-medium leading-relaxed">
                    {data.action.recommended_action}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">AI Confidence Score:</span>
                    <span className="font-bold text-indigo-400 text-sm">{data.action.confidence_score}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-indigo-400 h-full rounded-full" style={{ width: `${data.action.confidence_score}%` }} />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Approval Queue Status:</span>
                    <span
                      className={`font-bold px-2.5 py-0.5 rounded ${
                        data.action.status === 'Approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : data.action.status === 'Rejected'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {data.action.status}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400 italic">
                No automatic action generated for this cluster (priority score below threshold).
              </p>
            )}
          </div>

          {/* Metrics Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 font-mono text-xs">
            <h3 className="font-bold text-slate-200 text-sm font-sans flex items-center gap-2">
              <Layers size={16} className="text-indigo-400" />
              <span>Cluster Metrics</span>
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Priority Score:</span>
                <span className="font-bold text-white">{data.cluster.priority_score} / 100</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Is Emerging:</span>
                <span className="font-bold text-white">{data.cluster.is_emerging ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-400">Cross-Brand Overlap:</span>
                <span className="font-bold text-white">{data.cluster.is_cross_brand ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}