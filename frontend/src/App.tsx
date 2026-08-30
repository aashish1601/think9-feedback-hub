import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Issues from './pages/Issues';
import IssueDetails from './pages/IssueDetails';
import Approvals from './pages/Approvals';
import { LayoutDashboard, UploadCloud, AlertTriangle, CheckSquare, Sparkles, Cpu, Layers } from 'lucide-react';

function NavLink({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
        isActive
          ? 'bg-gradient-to-r from-indigo-600/30 to-purple-600/30 text-white border border-indigo-500/40 shadow-lg shadow-indigo-500/10'
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
      }`}
    >
      <Icon size={18} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
      <span>{label}</span>
      {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />}
    </Link>
  );
}

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-slate-950 font-sans text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900/90 border-r border-slate-800 flex flex-col justify-between z-20 backdrop-blur-xl">
          <div>
            {/* Brand Logo */}
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
                <Cpu size={22} className="text-white" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  Think9
                </h1>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider">QUALITY HUB <span className="ml-2 text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-full font-bold">v1.1</span></p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="p-4 space-y-1.5 mt-2">
              <NavLink to="/" icon={LayoutDashboard} label="Dashboard" />
              <NavLink to="/issues" icon={AlertTriangle} label="Issues Hub" />
              <NavLink to="/approvals" icon={CheckSquare} label="Approvals Queue" />
              <NavLink to="/upload" icon={UploadCloud} label="Upload & Ingestion" />
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/issues" element={<Issues />} />
            <Route path="/issues/:id" element={<IssueDetails />} />
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/upload" element={<Upload />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}