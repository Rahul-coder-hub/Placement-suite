import { useState, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { jobs, extractNumericSalary } from './jobsData';
import type { Job, Preferences, JobStatus, StatusUpdate } from './jobsData';

// --- Shared Components ---

const NavLink = ({ to, children, onClick }: { to: string, children: ReactNode, onClick?: () => void }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        textDecoration: 'none',
        color: 'var(--text-primary)',
        fontSize: '15px',
        fontWeight: 500,
        padding: 'var(--space-8) 0',
        position: 'relative',
        display: 'inline-block'
      }}
    >
      {children}
      {isActive && (
        <div style={{
          position: 'absolute',
          bottom: '-2px',
          left: 0,
          right: 0,
          height: '2px',
          background: 'var(--accent)'
        }} />
      )}
    </Link>
  );
};

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Saved', path: '/saved' },
    { label: 'Digest', path: '/digest' },
    { label: 'Settings', path: '/settings' },
    { label: 'Proof', path: '/proof' },
  ];

  return (
    <nav style={{
      height: '64px',
      borderBottom: '1px solid var(--border)',
      background: 'var(--white)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 600, fontSize: '18px' }}>
          Job Notification App
        </Link>

        {/* Desktop Nav */}
        <div className="desktop-nav" style={{ display: 'flex', gap: 'var(--space-24)' }}>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path}>{item.label}</NavLink>
          ))}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            padding: 'var(--space-8)',
            cursor: 'pointer'
          }}
          className="mobile-toggle"
        >
          <div style={{ width: '24px', height: '2px', background: 'var(--text-primary)', margin: '4px 0' }} />
          <div style={{ width: '24px', height: '2px', background: 'var(--text-primary)', margin: '4px 0' }} />
          <div style={{ width: '24px', height: '2px', background: 'var(--text-primary)', margin: '4px 0' }} />
        </button>
      </div>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '64px',
          left: 0,
          right: 0,
          background: 'var(--white)',
          borderBottom: '1px solid var(--border)',
          padding: 'var(--space-24)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-16)',
          zIndex: 99
        }}>
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} onClick={() => setIsOpen(false)}>{item.label}</NavLink>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

// --- Toast Component ---

const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed',
      bottom: 'var(--space-24)',
      right: 'var(--space-24)',
      backgroundColor: 'var(--text-primary)',
      color: 'white',
      padding: 'var(--space-12) var(--space-24)',
      borderRadius: 'var(--radius)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      zIndex: 2000,
      fontSize: '14px',
      fontWeight: 500,
      animation: 'slideUp 0.3s ease-out'
    }}>
      {message}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

// --- Logic Helpers ---

const calculateMatchScore = (job: Job, prefs: Preferences): number => {
  let score = 0;
  if (prefs.roleKeywords.some(kw => job.title.toLowerCase().includes(kw.toLowerCase()))) score += 25;
  if (prefs.roleKeywords.some(kw => job.description.toLowerCase().includes(kw.toLowerCase()))) score += 15;
  if (prefs.preferredLocations.some(loc => job.location.toLowerCase() === loc.toLowerCase())) score += 15;
  if (prefs.preferredMode.includes(job.mode)) score += 10;
  if (job.experience === prefs.experienceLevel) score += 10;
  if (prefs.skills.some(skill => job.skills.some(s => s.toLowerCase() === skill.toLowerCase()))) score += 15;
  if (job.postedDaysAgo <= 2) score += 5;
  if (job.source === 'LinkedIn') score += 5;
  return Math.min(score, 100);
};

const getScoreColor = (score: number) => {
  if (score >= 80) return '#2E7D32';
  if (score >= 60) return '#A57300';
  if (score >= 40) return '#555555';
  return '#999999';
};

const getStatusColor = (status: JobStatus) => {
  switch (status) {
    case 'Applied': return '#1976D2';
    case 'Rejected': return '#D32F2F';
    case 'Selected': return '#388E3C';
    default: return '#757575';
  }
};

// --- Job Components ---

const JobCard = ({ job, score, status, onStatusChange, onSave, onOpen, isSaved }: {
  job: Job,
  score: number,
  status: JobStatus,
  onStatusChange: (id: string, status: JobStatus) => void,
  onSave: (id: string) => void,
  onOpen: (job: Job) => void,
  isSaved: boolean
}) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-16)' }}>
      <div style={{
        backgroundColor: getStatusColor(status),
        color: 'white',
        padding: '2px 8px',
        borderRadius: '4px',
        fontSize: '10px',
        fontWeight: 700,
        textTransform: 'uppercase'
      }}>
        {status}
      </div>
      <div style={{ backgroundColor: getScoreColor(score), color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
        {score}% Match
      </div>
    </div>

    <div style={{ marginBottom: 'var(--space-16)' }}>
      <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>{job.title}</h3>
      <p style={{ color: 'var(--accent)', fontWeight: 500, fontSize: '14px' }}>{job.company}</p>
    </div>

    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)', marginBottom: 'var(--space-16)', fontSize: '13px', color: '#666' }}>
      <span>{job.location} • {job.mode}</span>
      <span>|</span>
      <span>Exp: {job.experience}</span>
    </div>

    <div style={{ display: 'flex', gap: '4px', marginBottom: 'var(--space-16)', flexWrap: 'wrap' }}>
      {(['Not Applied', 'Applied', 'Rejected', 'Selected'] as JobStatus[]).map(s => (
        <button
          key={s}
          onClick={() => onStatusChange(job.id, s)}
          style={{
            fontSize: '10px',
            padding: '4px 6px',
            borderRadius: '4px',
            border: `1px solid ${s === status ? getStatusColor(s) : '#ddd'}`,
            backgroundColor: s === status ? getStatusColor(s) : 'transparent',
            color: s === status ? 'white' : '#666',
            cursor: 'pointer',
            fontWeight: s === status ? 600 : 400
          }}
        >
          {s}
        </button>
      ))}
    </div>

    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span className={`badge ${job.source === 'LinkedIn' ? 'badge-shipped' : job.source === 'Naukri' ? 'badge-in-progress' : 'badge-not-started'}`} style={{ fontSize: '11px' }}>
          {job.source}
        </span>
        <span style={{ fontSize: '12px', color: '#999' }}>{job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo} days ago`}</span>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
        <button className="btn-secondary" onClick={() => onOpen(job)} style={{ padding: '4px 12px', fontSize: '13px' }}>View</button>
        <button className="btn-secondary" onClick={() => onSave(job.id)} style={{ padding: '4px 12px', fontSize: '13px', backgroundColor: isSaved ? 'rgba(139,0,0,0.1)' : 'transparent', borderColor: 'var(--accent)' }}>
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  </div>
);

const JobModal = ({ job, onClose, score }: { job: Job, onClose: () => void, score: number }) => (
  <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 'var(--space-24)' }} onClick={onClose}>
    <div className="card" style={{ maxWidth: '720px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-24)' }}>
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: 'var(--space-8)' }}>{job.title}</h1>
          <h2 style={{ fontSize: '20px', color: 'var(--accent)', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{job.company}</h2>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ backgroundColor: getScoreColor(score), color: 'white', padding: '6px 12px', borderRadius: '4px', fontWeight: 600, marginBottom: '8px' }}>{score}% Match</div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-24)', marginBottom: 'var(--space-24)', padding: 'var(--space-16) 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div><label style={{ fontSize: '12px', color: '#999', display: 'block', textTransform: 'uppercase' }}>Location</label><span style={{ fontWeight: 500 }}>{job.location} ({job.mode})</span></div>
        <div><label style={{ fontSize: '12px', color: '#999', display: 'block', textTransform: 'uppercase' }}>Experience</label><span style={{ fontWeight: 500 }}>{job.experience}</span></div>
        <div><label style={{ fontSize: '12px', color: '#999', display: 'block', textTransform: 'uppercase' }}>Salary</label><span style={{ fontWeight: 500 }}>{job.salaryRange}</span></div>
      </div>
      <div style={{ marginBottom: 'var(--space-40)' }}><h3 style={{ fontSize: '18px', marginBottom: 'var(--space-8)' }}>Description</h3><p style={{ lineHeight: '1.8', color: '#444' }}>{job.description}</p></div>
      <div style={{ display: 'flex', gap: 'var(--space-16)' }}><a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', padding: 'var(--space-16)' }}>Apply for this role</a></div>
    </div>
  </div>
);

// --- Pages ---

const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <main className="container" style={{ padding: 'var(--space-64) 0', textAlign: 'center' }}>
      <h1 style={{ fontSize: '64px', marginBottom: 'var(--space-24)' }}>Stop Missing The Right Jobs.</h1>
      <p style={{ fontSize: '20px', color: '#666', marginBottom: 'var(--space-40)', maxWidth: 'var(--max-width-text)', margin: '0 auto var(--space-40)' }}>Precision-matched job discovery delivered daily at 9AM.</p>
      <button className="btn-primary" onClick={() => navigate('/settings')} style={{ fontSize: '18px', padding: 'var(--space-16) var(--space-40)' }}>Start Tracking</button>
    </main>
  );
};

const DashboardPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [expFilter, setExpFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState('Latest');
  const [showOnlyMatches, setShowOnlyMatches] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [jobStatuses, setJobStatuses] = useState<Record<string, JobStatus>>({});
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('savedJobs');
    if (saved) setSavedJobIds(JSON.parse(saved));
    const statuses = localStorage.getItem('jobTrackerStatus');
    if (statuses) setJobStatuses(JSON.parse(statuses));
    const storedPrefs = localStorage.getItem('jobTrackerPreferences');
    if (storedPrefs) setPrefs(JSON.parse(storedPrefs));
  }, []);

  const handleStatusChange = (id: string, newStatus: JobStatus) => {
    const newStatuses = { ...jobStatuses, [id]: newStatus };
    setJobStatuses(newStatuses);
    localStorage.setItem('jobTrackerStatus', JSON.stringify(newStatuses));
    const job = jobs.find(j => j.id === id);
    if (job) {
      const history = JSON.parse(localStorage.getItem('jobTrackerStatusHistory') || '[]');
      const update: StatusUpdate = { jobId: id, jobTitle: job.title, company: job.company, status: newStatus, timestamp: new Date().toISOString() };
      localStorage.setItem('jobTrackerStatusHistory', JSON.stringify([update, ...history].slice(0, 20)));
    }
    setToastMessage(`Status updated: ${newStatus}`);
  };

  const filteredJobs = useMemo(() => {
    let result = jobs.map(job => ({ ...job, score: prefs ? calculateMatchScore(job, prefs) : 0, status: jobStatuses[job.id] || 'Not Applied' }));
    result = result.filter(job => {
      const matchesSearch = !searchTerm || job.title.toLowerCase().includes(searchTerm.toLowerCase()) || job.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLocation = !locationFilter || job.location.toLowerCase() === locationFilter.toLowerCase();
      const matchesMode = !modeFilter || job.mode === modeFilter;
      const matchesExp = !expFilter || job.experience === expFilter;
      const matchesSource = !sourceFilter || job.source === sourceFilter;
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const passesThreshold = !showOnlyMatches || !prefs || job.score >= prefs.minMatchScore;
      return matchesSearch && matchesLocation && matchesMode && matchesExp && matchesSource && matchesStatus && passesThreshold;
    });
    result.sort((a, b) => {
      if (sortBy === 'Latest') return a.postedDaysAgo - b.postedDaysAgo;
      if (sortBy === 'Match Score') return b.score - a.score;
      if (sortBy === 'Salary') return extractNumericSalary(b.salaryRange) - extractNumericSalary(a.salaryRange);
      return 0;
    });
    return result;
  }, [searchTerm, locationFilter, modeFilter, expFilter, sourceFilter, statusFilter, sortBy, showOnlyMatches, prefs, jobStatuses]);

  return (
    <main className="container" style={{ padding: 'var(--space-40) 0' }}>
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-24)' }}>
        <h1 style={{ fontSize: '40px' }}>Dashboard</h1>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
          <input type="checkbox" checked={showOnlyMatches} onChange={e => setShowOnlyMatches(e.target.checked)} disabled={!prefs} />
          Matches only ({prefs?.minMatchScore || 0}%)
        </label>
      </div>
      <div className="card" style={{ marginBottom: 'var(--space-40)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)' }}>
        <input type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ flex: '1 1 200px', padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none' }} />
        <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'white' }}>
          <option value="">All Locations</option><option value="Bangalore">Bangalore</option><option value="Pune">Pune</option><option value="Anywhere">Remote</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'white' }}>
          <option value="All">All Statuses</option><option value="Not Applied">Not Applied</option><option value="Applied">Applied</option><option value="Rejected">Rejected</option><option value="Selected">Selected</option>
        </select>
        <select value={expFilter} onChange={e => setExpFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'white' }}>
          <option value="">All Experience</option>
          <option value="Fresher">Fresher</option>
          <option value="0-1">0-1 Year</option>
          <option value="1-3">1-3 Years</option>
          <option value="3-5">3-5 Years</option>
        </select>
        <select value={modeFilter} onChange={e => setModeFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'white' }}>
          <option value="">All Modes</option><option value="Remote">Remote</option><option value="Hybrid">Hybrid</option><option value="Onsite">Onsite</option>
        </select>
        <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Sources</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="Naukri">Naukri</option>
          <option value="Indeed">Indeed</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'white' }}>
          <option value="Latest">Latest</option><option value="Match Score">Match Score</option><option value="Salary">Salary</option>
        </select>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-24)' }}>
        {filteredJobs.map(job => (
          <JobCard key={job.id} job={job} score={job.score} status={job.status} onStatusChange={handleStatusChange} onSave={(id) => {
            const newSaved = savedJobIds.includes(id) ? savedJobIds.filter(i => i !== id) : [...savedJobIds, id];
            setSavedJobIds(newSaved); localStorage.setItem('savedJobs', JSON.stringify(newSaved));
          }} onOpen={setSelectedJob} isSaved={savedJobIds.includes(job.id)} />
        ))}
      </div>
      {selectedJob && <JobModal job={selectedJob} score={prefs ? calculateMatchScore(selectedJob, prefs) : 0} onClose={() => setSelectedJob(null)} />}
    </main>
  );
};

const SavedPage = () => {
  const [savedJobs, setSavedJobs] = useState<(Job & { score: number, status: JobStatus })[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobStatuses, setJobStatuses] = useState<Record<string, JobStatus>>({});
  const [prefs, setPrefs] = useState<Preferences | null>(null);

  useEffect(() => {
    const storedPrefs = localStorage.getItem('jobTrackerPreferences');
    const parsedPrefs = storedPrefs ? JSON.parse(storedPrefs) : null;
    setPrefs(parsedPrefs);
    const statuses = JSON.parse(localStorage.getItem('jobTrackerStatus') || '{}');
    setJobStatuses(statuses);
    const savedIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
    setSavedJobs(jobs.filter(j => savedIds.includes(j.id)).map(j => ({ ...j, score: parsedPrefs ? calculateMatchScore(j, parsedPrefs) : 0, status: statuses[j.id] || 'Not Applied' })));
  }, []);

  return (
    <main className="container" style={{ padding: 'var(--space-40) 0' }}>
      <h1 style={{ fontSize: '40px', marginBottom: 'var(--space-24)' }}>Saved Jobs</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-24)' }}>
        {savedJobs.map(job => (
          <JobCard key={job.id} job={job} score={job.score} status={job.status} onStatusChange={(id, s) => {
            const newStatuses = { ...jobStatuses, [id]: s }; setJobStatuses(newStatuses); localStorage.setItem('jobTrackerStatus', JSON.stringify(newStatuses));
            setSavedJobs(savedJobs.map(j => j.id === id ? { ...j, status: s } : j));
          }} onSave={(id) => {
            const newSaved = savedJobs.filter(j => j.id !== id); setSavedJobs(newSaved); localStorage.setItem('savedJobs', JSON.stringify(newSaved.map(j => j.id)));
          }} onOpen={setSelectedJob} isSaved={true} />
        ))}
      </div>
      {selectedJob && <JobModal job={selectedJob} score={prefs ? calculateMatchScore(selectedJob, prefs) : 0} onClose={() => setSelectedJob(null)} />}
    </main>
  );
};

const SettingsPage = () => {
  const [formData, setFormData] = useState<Preferences>({ roleKeywords: [], preferredLocations: [], preferredMode: ['Remote'], experienceLevel: 'Fresher', skills: [], minMatchScore: 40 });
  const [inputValue, setInputValue] = useState({ keywords: '', locations: '', skills: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('jobTrackerPreferences');
    if (stored) {
      const parsed = JSON.parse(stored);
      setFormData(parsed);
      setInputValue({ keywords: parsed.roleKeywords.join(', '), locations: parsed.preferredLocations.join(', '), skills: parsed.skills.join(', ') });
    }
  }, []);

  const handleSave = () => {
    const prefs: Preferences = { ...formData, roleKeywords: inputValue.keywords.split(',').map(s => s.trim()).filter(Boolean), preferredLocations: inputValue.locations.split(',').map(s => s.trim()).filter(Boolean), skills: inputValue.skills.split(',').map(s => s.trim()).filter(Boolean) };
    localStorage.setItem('jobTrackerPreferences', JSON.stringify(prefs));
    setFormData(prefs); setMessage('Preferences saved.');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <main className="container" style={{ padding: 'var(--space-64) 0' }}>
      <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-40)' }}>Settings</h1>
      {message && <div className="badge badge-shipped" style={{ marginBottom: 'var(--space-24)' }}>{message}</div>}
      <div className="card" style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
        <input type="text" value={inputValue.keywords} onChange={e => setInputValue({ ...inputValue, keywords: e.target.value })} placeholder="Keywords..." style={{ padding: 'var(--space-16)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }} />
        <input type="text" value={inputValue.locations} onChange={e => setInputValue({ ...inputValue, locations: e.target.value })} placeholder="Locations..." style={{ padding: 'var(--space-16)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }} />
        <div style={{ flex: 1 }}><label>Min Match Score: {formData.minMatchScore}%</label><input type="range" min="0" max="100" value={formData.minMatchScore} onChange={e => setFormData({ ...formData, minMatchScore: parseInt(e.target.value) })} style={{ width: '100%' }} /></div>
        <button className="btn-primary" onClick={handleSave}>Save</button>
      </div>
    </main>
  );
};

const DigestPage = () => {
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [digest, setDigest] = useState<(Job & { score: number })[] | null>(null);
  const [history, setHistory] = useState<StatusUpdate[]>([]);
  const [status, setStatus] = useState<'idle' | 'generating' | 'done'>('idle');

  const todayStr = new Date().toISOString().split('T')[0];
  const digestKey = `jobTrackerDigest_${todayStr}`;

  useEffect(() => {
    const storedPrefs = localStorage.getItem('jobTrackerPreferences');
    if (storedPrefs) setPrefs(JSON.parse(storedPrefs));
    const storedDigest = localStorage.getItem(digestKey);
    if (storedDigest) { setDigest(JSON.parse(storedDigest)); setStatus('done'); }
    const storedHistory = localStorage.getItem('jobTrackerStatusHistory');
    if (storedHistory) setHistory(JSON.parse(storedHistory));
  }, [digestKey]);

  const generateDigest = () => {
    if (!prefs) return;
    setStatus('generating');
    setTimeout(() => {
      const topJobs = jobs.map(job => ({ ...job, score: calculateMatchScore(job, prefs) })).sort((a, b) => b.score - a.score || a.postedDaysAgo - b.postedDaysAgo).slice(0, 10);
      setDigest(topJobs); localStorage.setItem(digestKey, JSON.stringify(topJobs)); setStatus('done');
    }, 1000);
  };

  return (
    <main style={{ padding: 'var(--space-64) 0' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-40)' }}>Daily Digest</h1>
        {history.length > 0 && (
          <div className="card" style={{ marginBottom: 'var(--space-40)' }}>
            <h2 style={{ fontSize: '20px', marginBottom: 'var(--space-16)' }}>Recent Status Updates</h2>
            {history.map((u, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}><span>{u.jobTitle} @ {u.company}</span><span style={{ backgroundColor: getStatusColor(u.status), color: 'white', padding: '2px 8px', borderRadius: '4px' }}>{u.status}</span></div>)}
          </div>
        )}
        {!digest && prefs && <button className="btn-primary" onClick={generateDigest} disabled={status === 'generating'}>{status === 'generating' ? 'Generating...' : 'Generate 9AM Digest'}</button>}
        {digest && <div className="card"><h3>Top 10 For You</h3>{digest.map((j, i) => <div key={j.id} style={{ marginBottom: '16px' }}><strong>{i + 1}. {j.title}</strong> - {j.score}% Match</div>)}</div>}
      </div>
    </main>
  );
};

// --- Test Checklist Page ---

const TestChecklistPage = () => {
  const [checklist, setChecklist] = useState<boolean[]>(new Array(10).fill(false));
  const items = [
    { label: "Preferences persist after refresh", hint: "Save settings, refresh, confirm they are still there." },
    { label: "Match score calculates correctly", hint: "Check score on dashboard after setting preferences." },
    { label: "\"Show only matches\" toggle works", hint: "Toggle checkbox on dashboard, confirm filtering." },
    { label: "Save job persists after refresh", hint: "Save a job, refresh, confirm it remains in Saved." },
    { label: "Apply opens in new tab", hint: "Click Apply button, ensure browser opens new tab." },
    { label: "Status update persists after refresh", hint: "Change status, refresh, confirm badge remains." },
    { label: "Status filter works correctly", hint: "Use status dropdown, confirm AND logic applies." },
    { label: "Digest generates top 10 by score", hint: "Click generate, ensure jobs are best matches." },
    { label: "Digest persists for the day", hint: "Refresh Digest page, ensure it stays loaded." },
    { label: "No console errors on main pages", hint: "Check browser devtools for any red errors." }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('jobTrackerTestStatus');
    if (saved) setChecklist(JSON.parse(saved));
  }, []);

  const handleToggle = (index: number) => {
    const next = [...checklist];
    next[index] = !next[index];
    setChecklist(next);
    localStorage.setItem('jobTrackerTestStatus', JSON.stringify(next));
  };

  const passedCount = checklist.filter(Boolean).length;

  return (
    <main className="container" style={{ padding: 'var(--space-64) 0' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Test Checklist</h1>

        <div className="card" style={{ marginBottom: 'var(--space-32)', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', marginBottom: 'var(--space-8)' }}>Tests Passed: {passedCount} / 10</h2>
          {passedCount < 10 && (
            <p style={{ color: 'var(--warning-text)', fontWeight: 600 }}>Resolve all issues before shipping.</p>
          )}
        </div>

        <div className="card">
          {items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-12)', padding: 'var(--space-12) 0', borderBottom: idx < items.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <input
                type="checkbox"
                checked={checklist[idx]}
                onChange={() => handleToggle(idx)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span style={{ flex: 1, fontSize: '16px' }}>{item.label}</span>
              <div
                title={item.hint}
                style={{ cursor: 'help', color: '#999', border: '1px solid #ddd', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}
              >
                ?
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'var(--space-32)', display: 'flex', justifyContent: 'space-between' }}>
          <button
            className="btn-secondary"
            onClick={() => { setChecklist(new Array(10).fill(false)); localStorage.removeItem('jobTrackerTestStatus'); }}
          >
            Reset Test Status
          </button>
          <Link
            to="/jt/08-ship"
            className="btn-primary"
            style={{ textDecoration: 'none', opacity: passedCount === 10 ? 1 : 0.5 }}
          >
            Proceed to Ship
          </Link>
        </div>
      </div>
    </main>
  );
};

// --- Ship Lock Page ---

const ShipLockPage = () => {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('jobTrackerTestStatus');
    if (saved) {
      const checklist = JSON.parse(saved);
      setPassed(checklist.filter(Boolean).length === 10);
    }
  }, []);

  if (!passed) {
    return (
      <main className="container" style={{ padding: 'var(--space-64) 0', textAlign: 'center' }}>
        <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-24)', color: 'var(--warning-text)' }}>Ship Locked</h1>
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: 'var(--space-64)' }}>
          <p style={{ fontSize: '20px', color: '#666', marginBottom: 'var(--space-32)' }}>
            Complete all tests before shipping. 10/10 verification required.
          </p>
          <Link to="/jt/07-test" className="btn-primary" style={{ textDecoration: 'none' }}>Return to Checklist</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container" style={{ padding: 'var(--space-64) 0', textAlign: 'center' }}>
      <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-24)', color: 'var(--success-text, #2E7D32)' }}>Ready for Shipment</h1>
      <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: 'var(--space-64)', border: '2px solid #2E7D32' }}>
        <p style={{ fontSize: '20px', color: '#666', marginBottom: 'var(--space-32)' }}>
          All 10 verification steps passed. The Job Notification Tracker is stable and ready.
        </p>
        <button className="btn-primary" style={{ background: '#2E7D32' }}>Deploy to Production</button>
      </div>
    </main>
  );
};

const ProofPage = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Proof</h1>
    <p style={{ fontSize: '18px', color: '#666' }}>Build artifacts and verification records.</p>
  </main>
);

const NotFound = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Page Not Found</h1>
    <Link to="/" style={{ color: 'var(--accent)' }}>Return Home</Link>
  </main>
);

const ProofFooter = () => (
  <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', padding: 'var(--space-40)', background: 'var(--white)' }}>
    <div className="container" style={{ display: 'flex', gap: 'var(--space-40)', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked readOnly /><span>UI Built</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked readOnly /><span>Logic Working</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked readOnly /><span>Test Passed</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input type="checkbox" checked readOnly /><span>Deployed</span></div>
    </div>
  </footer>
);

export default function App() {
  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg)' }}>
        <Navigation />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/digest" element={<DigestPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/proof" element={<ProofPage />} />
            <Route path="/jt/07-test" element={<TestChecklistPage />} />
            <Route path="/jt/08-ship" element={<ShipLockPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
        <ProofFooter />
      </div>
    </Router>
  );
}
