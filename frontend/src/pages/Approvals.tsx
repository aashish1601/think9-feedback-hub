import { useEffect, useState } from 'react';
import api from '../services/api';
import { CheckCircle, XCircle, Clock, ShieldCheck, Sparkles } from 'lucide-react';

export default function Approvals() {
  const [actions, setActions] = useState<any[]>([]);

  useEffect(() => {
    fetchActions();
  }, []);

  const fetchActions = () => {
    api.get('/actions').then(res => setActions(res.data)).catch(console.error);
  };

  const handleUpdate = async (id: number, status: string) => {
    try {
      await api.put(`/actions/${id}/status`, { status });
      fetchActions();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Human-in-the-Loop Approvals
            <span className="text-xs font-mono font-medium px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 rounded-md">
              QUEUE
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review, modify, approve, or reject AI-generated remediation actions before execution.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {actions.map((action) => (
          <div
            key={action.id}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md flex flex-col md:flex-row gap-6 justify-between items-start md:items-center hover:border-slate-700 transition-colors"
          >
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/80 px-2.5 py-1 rounded border border-indigo-500/30">
                  ISSUE CLUSTER
                </span>
                <h3 className="font-extrabold text-white text-lg">{action.cluster_title}</h3>
              </div>

              <div className="space-y-2 text-sm">
                <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80">
                  <span className="text-xs font-mono text-slate-400 block mb-1">HYPOTHESIS</span>
                  <p className="text-slate-200 italic font-serif">"{action.hypothesis}"</p>
                </div>

                <div className="p-3.5 bg-indigo-950/40 rounded-xl border border-indigo-500/30 text-indigo-200 font-medium">
                  <span className="text-xs font-mono text-indigo-400 block mb-1">RECOMMENDED REMEDIATION ACTION</span>
                  <p>{action.recommended_action}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono text-slate-400 pt-1">
                <span>Confidence: <span className="font-bold text-indigo-400">{action.confidence_score}%</span></span>
                <span>•</span>
                <span>Logged: {new Date(action.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="w-full md:w-auto min-w-[150px] flex md:flex-col items-center justify-center gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-slate-800">
              {action.status === 'Pending' ? (
                <>
                  <button
                    onClick={() => handleUpdate(action.id, 'Approved')}
                    className="w-full py-2.5 px-4 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-105"
                  >
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button
                    onClick={() => handleUpdate(action.id, 'Rejected')}
                    className="w-full py-2.5 px-4 bg-red-600/20 hover:bg-red-600/40 text-red-300 border border-red-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-105"
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </>
              ) : (
                <div
                  className={`w-full text-center py-2 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border ${
                    action.status === 'Approved'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-red-500/10 text-red-400 border-red-500/30'
                  }`}
                >
                  {action.status === 'Approved' ? <ShieldCheck size={16} /> : <XCircle size={16} />}
                  <span>{action.status}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {actions.length === 0 && (
          <div className="p-12 text-center bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl text-slate-400 space-y-3">
            <Clock size={36} className="mx-auto text-slate-600" />
            <p className="font-medium text-slate-300">No actions pending human approval.</p>
            <p className="text-xs text-slate-500 font-mono">
              Actions are generated automatically when high priority clusters are detected.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}