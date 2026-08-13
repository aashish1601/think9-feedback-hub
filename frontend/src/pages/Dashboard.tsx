import { useEffect, useState } from 'react';
import api from '../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { MessageSquare, Layers, Flame, AlertOctagon, TrendingUp, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/dashboard/stats').then(res => setStats(res.data)).catch(console.error);
  }, []);

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm font-mono animate-pulse">Loading AI Analytics Stats...</p>
      </div>
    );
  }

  const normalCount = Math.max(0, stats.total_feedback - stats.urgent_alerts - stats.growth_opportunities);
  const data = [
    { name: 'Standard Feedback', value: normalCount },
    { name: 'Urgent Alerts', value: stats.urgent_alerts },
    { name: 'Growth Opportunities', value: stats.growth_opportunities },
  ];
  const COLORS = ['#6366f1', '#ef4444', '#3b82f6'];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            Overview Dashboard
            <span className="text-xs font-mono font-medium px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 rounded-md">
              LIVE METRICS
            </span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time aggregate feedback intelligence across all 30+ brands.</p>
        </div>
        <Link
          to="/upload"
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:scale-105"
        >
          <Sparkles size={16} />
          Upload New CSV Batch
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden group hover:border-indigo-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Total Feedback</span>
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <MessageSquare size={18} />
            </div>
          </div>
          <p className="text-3xl font-black text-white mt-3 font-mono">{stats.total_feedback}</p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>Ingested into ChromaDB</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden group hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">DBSCAN Clusters</span>
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl">
              <Layers size={18} />
            </div>
          </div>
          <p className="text-3xl font-black text-white mt-3 font-mono">{stats.total_clusters}</p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>Semantic density groups</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Emerging Issues</span>
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
              <Flame size={18} />
            </div>
          </div>
          <p className="text-3xl font-black text-amber-400 mt-3 font-mono">{stats.emerging_issues}</p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-amber-300/80">
            <span>Spikes in last 7 days</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden group hover:border-red-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Urgent Alerts</span>
            <div className="p-2.5 bg-red-500/10 text-red-400 rounded-xl">
              <AlertOctagon size={18} />
            </div>
          </div>
          <p className="text-3xl font-black text-red-400 mt-3 font-mono">{stats.urgent_alerts}</p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-red-300/80">
            <span>High Severity items</span>
          </div>
        </div>
      </div>

      {/* Analytics Charts & Growth Opps Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pie Chart Card */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-200 text-base flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-400" /> Feedback Distribution Breakdown
            </h3>
            <span className="text-xs text-slate-400 font-mono">By Category Signal</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={6}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 pt-4 border-t border-slate-800 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500" /> Standard Feedback
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" /> Urgent Alerts
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500" /> Growth Opps
            </div>
          </div>
        </div>

        {/* Growth Opportunities Highlight */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 text-indigo-400 pointer-events-none">
            <TrendingUp size={140} />
          </div>
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs mb-3 font-mono">
              <Sparkles size={16} />
              <span>AI DETECTED SIGNALS</span>
            </div>
            <h3 className="font-extrabold text-xl text-white">Growth Opportunities</h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Unmet feature requests, flavor preferences, and positive buyer signals extracted by Gemini 2.5.
            </p>
          </div>

          <div className="my-6 text-center">
            <span className="text-6xl font-black bg-gradient-to-r from-indigo-400 via-purple-300 to-blue-400 bg-clip-text text-transparent font-mono">
              {stats.growth_opportunities}
            </span>
            <p className="text-xs text-slate-300 mt-2 font-medium">Actionable Growth Drivers Identified</p>
          </div>

          <Link
            to="/issues"
            className="w-full py-3 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <span>Explore Issues & Opportunity Hub</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}