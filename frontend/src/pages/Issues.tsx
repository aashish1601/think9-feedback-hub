import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AlertTriangle, Flame, Layers, ArrowRight, Sparkles } from 'lucide-react';

export default function Issues() {
  const [issues, setIssues] = useState<any[]>([]);

  useEffect(() => {
    api.get('/issues').then(res => setIssues(res.data)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Issues & Clusters Hub
            <span className="text-xs font-mono font-medium px-2.5 py-1 bg-purple-500/10 border border-purple-500/30 text-purple-300 rounded-md">
              DBSCAN CLUSTERS
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Prioritized clusters of customer feedback grouped naturally by semantic embedding vectors.
          </p>
        </div>
        <Link
          to="/upload"
          className="px-4 py-2.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
        >
          <Sparkles size={16} />
          Ingest More Data
        </Link>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-mono text-xs uppercase tracking-wider">
              <th className="p-4 pl-6">Cluster Title</th>
              <th className="p-4">Priority Score</th>
              <th className="p-4">Signals & Tags</th>
              <th className="p-4 pr-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {issues.map((issue) => (
              <tr key={issue.id} className="hover:bg-slate-800/40 transition-colors group">
                <td className="p-4 pl-6 font-semibold text-white">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg group-hover:scale-110 transition-transform">
                      <Layers size={16} />
                    </div>
                    <span>{issue.title}</span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                        issue.priority_score > 50
                          ? 'bg-red-500/10 text-red-400 border-red-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {issue.priority_score} / 100
                    </span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {issue.is_emerging && (
                      <span className="flex items-center gap-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        <Flame size={12} /> Emerging
                      </span>
                    )}
                    {issue.is_cross_brand && (
                      <span className="flex items-center gap-1 bg-purple-500/10 text-purple-300 border border-purple-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        <AlertTriangle size={12} /> Cross-Brand
                      </span>
                    )}
                    {!issue.is_emerging && !issue.is_cross_brand && (
                      <span className="text-slate-500 text-xs font-mono">Standard Cluster</span>
                    )}
                  </div>
                </td>
                <td className="p-4 pr-6 text-right">
                  <Link
                    to={`/issues/${issue.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 rounded-lg text-xs font-semibold border border-indigo-500/30 transition-all"
                  >
                    <span>View RAG Details</span>
                    <ArrowRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
            {issues.length === 0 && (
              <tr>
                <td colSpan={4} className="p-12 text-center text-slate-500">
                  <div className="flex flex-col items-center space-y-3">
                    <Layers size={36} className="text-slate-600" />
                    <p className="text-slate-400 font-medium">No issue clusters found yet.</p>
                    <Link to="/upload" className="text-indigo-400 hover:underline text-xs">
                      Upload CSV data to trigger AI pipeline
                    </Link>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}