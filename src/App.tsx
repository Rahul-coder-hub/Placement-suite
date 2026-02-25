import { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Briefcase, BarChart2, FileText, Settings, Layout, ChevronLeft, ChevronRight, Bell } from 'lucide-react';

import { useUnifiedStore } from './engines/useUnifiedStore';
import { calculateUnifiedReadiness } from './engines/scoringEngine';
import { JobsModule } from './modules/jobs/JobsModule';
import { ReadinessModule } from './modules/readiness/ReadinessModule';
import { ResumeModule } from './modules/resume/ResumeModule';
import { NotificationProvider } from './engines/NotificationContext';

// --- Shared Components ---

const SidebarLink = ({ to, icon: Icon, label, collapsed }: { to: string, icon: any, label: string, collapsed: boolean }) => {
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all no-underline ${isActive ? 'bg-black text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-black'
        }`}
    >
      <Icon size={20} />
      {!collapsed && <span className="font-medium text-sm">{label}</span>}
    </Link>
  );
};

const LayoutShell = ({ children }: { children: ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const store = useUnifiedStore();
  const readinessValue = calculateUnifiedReadiness(store as any);

  const menuItems = [
    { label: 'Suite Dashboard', path: '/dashboard', icon: Layout },
    { label: 'Job Tracker', path: '/jobs', icon: Briefcase },
    { label: 'Readiness Hub', path: '/readiness', icon: BarChart2 },
    { label: 'AI Resume', path: '/resume', icon: FileText },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#F7F6F3]">
      <aside
        className={`bg-white border-r border-gray-200 transition-all duration-300 flex flex-col ${collapsed ? 'w-20' : 'w-64'
          }`}
      >
        <div className="h-16 flex items-center px-6 border-b border-gray-100 justify-between">
          {!collapsed && <span className="font-black text-lg tracking-tight uppercase">Placement Suite</span>}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-gray-100 rounded text-gray-400"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map(item => (
            <SidebarLink
              key={item.path}
              to={item.path}
              icon={item.icon}
              label={item.label}
              collapsed={collapsed}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
              RA
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">Rahul</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Candidate</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">
            {menuItems.find(i => location.pathname.startsWith(i.path))?.label || 'Overview'}
          </h2>
          <div className="flex items-center gap-6">
            <button className="text-gray-400 hover:text-black relative">
              <Bell size={20} />
              <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-8 w-px bg-gray-100" />
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Readiness Level {readinessValue}%</span>
              <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 transition-all duration-1000" style={{ width: `${readinessValue}%` }} />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

// --- Module Components ---

const UnifiedDashboard = () => {
  const store = useUnifiedStore();
  const { jobs, readiness, atsScore } = store;
  const centralScore = calculateUnifiedReadiness(store as any);

  const activeApps = useMemo(() => jobs.filter(j => j.status === 'Applied').length, [jobs]);
  const avgReadiness = useMemo(() => {
    if (readiness.length === 0) return 0;
    return Math.round(readiness.reduce((acc, curr) => acc + curr.finalScore, 0) / readiness.length);
  }, [readiness]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black">Welcome back, Rahul!</h1>
          <p className="text-gray-400 font-medium">Your unified readiness is trending upwards.</p>
        </div>
        <div className="text-right">
          <div className="text-5xl font-black text-indigo-600">{centralScore}%</div>
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Readiness Level</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Active Applications</h3>
          <p className="text-4xl font-black">{activeApps}</p>
          <div className="mt-4 text-xs font-bold text-green-600 flex items-center gap-1">
            <span>Tracking {jobs.length} total roles</span>
          </div>
        </div>
        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Readiness Hub</h3>
          <p className="text-4xl font-black">{avgReadiness}%</p>
          <div className="mt-4 text-xs font-bold text-indigo-600 flex items-center gap-1">
            <span>Based on {readiness.length} analyses</span>
          </div>
        </div>
        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Resume Core</h3>
          <p className="text-4xl font-black">{atsScore}%</p>
          <div className="mt-4 text-xs font-bold text-purple-600 flex items-center gap-1">
            <span>ATS Verification Score</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Recommended Actions</h3>
            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-widest">AI Suggested</span>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center">
                <FileText size={20} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm">Optimize Resume for SDE Intern @ Amazon</h4>
                <p className="text-xs text-gray-400 font-medium">ATS score is 15% below threshold</p>
              </div>
              <Link to="/resume" className="text-xs font-black text-indigo-600 hover:underline">BUILD</Link>
            </div>
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <BarChart2 size={20} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm">Practice System Design Mock</h4>
                <p className="text-xs text-gray-400 font-medium">Recommended for your Next Interview</p>
              </div>
              <Link to="/readiness" className="text-xs font-black text-indigo-600 hover:underline">START</Link>
            </div>
          </div>
        </div>

        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Top Match Roles</h3>
            <Link to="/jobs" className="text-xs font-black text-indigo-600 hover:underline">VIEW ALL</Link>
          </div>
          <div className="space-y-4">
            {jobs.slice(0, 3).map(j => (
              <div key={j.id} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center font-black text-indigo-600">
                  {j.company[0]}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm">{j.title}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{j.company} • {j.location}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black">{j.mode}</div>
                  <div className="text-[10px] font-bold text-green-600">92% Match</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <NotificationProvider>
      <Router>
        <LayoutShell>
          <Routes>
            <Route path="/" element={<UnifiedDashboard />} />
            <Route path="/dashboard" element={<UnifiedDashboard />} />
            <Route path="/jobs/*" element={<JobsModule />} />
            <Route path="/readiness/*" element={<ReadinessModule />} />
            <Route path="/resume/*" element={<ResumeModule />} />
            <Route path="/settings" element={<div>Unified Settings</div>} />
            <Route path="*" element={<div>Page Not Found</div>} />
          </Routes>
        </LayoutShell>
      </Router>
    </NotificationProvider>
  );
}
