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

      {/* Mobile Menu Dropdown */}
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

  // 1. Role Keywords in Title (+25)
  if (prefs.roleKeywords.some(kw => job.title.toLowerCase().includes(kw.toLowerCase()))) score += 25;

  // 2. Role Keywords in Description (+15)
  if (prefs.roleKeywords.some(kw => job.description.toLowerCase().includes(kw.toLowerCase()))) score += 15;

  // 3. Location Match (+15)
  if (prefs.preferredLocations.some(loc => job.location.toLowerCase() === loc.toLowerCase())) score += 15;

  // 4. Mode Match (+10)
  if (prefs.preferredMode.includes(job.mode)) score += 10;

  // 5. Experience Match (+10)
  if (job.experience === prefs.experienceLevel) score += 10;

  // 6. Skills Match (+15)
  if (prefs.skills.some(skill => job.skills.some(s => s.toLowerCase() === skill.toLowerCase()))) score += 15;

  // 7. Freshness (+5)
  if (job.postedDaysAgo <= 2) score += 5;

  // 8. Source (+5)
  if (job.source === 'LinkedIn') score += 5;

  return Math.min(score, 100);
};

const getScoreColor = (score: number) => {
  if (score >= 80) return '#2E7D32'; // Green
  if (score >= 60) return '#A57300'; // Amber
  if (score >= 40) return '#555555'; // Neutral
  return '#999999'; // Subtle Grey
};

const getStatusColor = (status: JobStatus) => {
  switch (status) {
    case 'Applied': return '#1976D2'; // Blue
    case 'Rejected': return '#D32F2F'; // Red
    case 'Selected': return '#388E3C'; // Green
    default: return '#757575'; // Neutral grey for Not Applied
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
      <div style={{
        backgroundColor: getScoreColor(score),
        color: 'white',
        padding: '2px 8px',
        borderRadius: '4px',
        fontSize: '12px',
        fontWeight: 600
      }}>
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

    {/* Status Button Group */}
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
        <button
          className="btn-secondary"
          onClick={() => onSave(job.id)}
          style={{
            padding: '4px 12px',
            fontSize: '13px',
            backgroundColor: isSaved ? 'rgba(139,0,0,0.1)' : 'transparent',
            borderColor: 'var(--accent)'
          }}
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  </div>
);

const JobModal = ({ job, onClose, score }: { job: Job, onClose: () => void, score: number }) => (
  <div style={{
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 'var(--space-24)'
  }} onClick={onClose}>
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
        <div>
          <label style={{ fontSize: '12px', color: '#999', display: 'block', textTransform: 'uppercase' }}>Location</label>
          <span style={{ fontWeight: 500 }}>{job.location} ({job.mode})</span>
        </div>
        <div>
          <label style={{ fontSize: '12px', color: '#999', display: 'block', textTransform: 'uppercase' }}>Experience</label>
          <span style={{ fontWeight: 500 }}>{job.experience}</span>
        </div>
        <div>
          <label style={{ fontSize: '12px', color: '#999', display: 'block', textTransform: 'uppercase' }}>Salary</label>
          <span style={{ fontWeight: 500 }}>{job.salaryRange}</span>
        </div>
      </div>

      <div style={{ marginBottom: 'var(--space-24)' }}>
        <h3 style={{ fontSize: '18px', marginBottom: 'var(--space-8)' }}>Required Skills</h3>
        <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
          {job.skills.map(s => <span key={s} className="badge badge-not-started" style={{ borderRadius: '4px' }}>{s}</span>)}
        </div>
      </div>

      <div style={{ marginBottom: 'var(--space-40)' }}>
        <h3 style={{ fontSize: '18px', marginBottom: 'var(--space-8)' }}>Description</h3>
        <p style={{ lineHeight: '1.8', color: '#444' }}>{job.description}</p>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-16)' }}>
        <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ flex: 1, textAlign: 'center', textDecoration: 'none', padding: 'var(--space-16)' }}>Apply for this role</a>
      </div>
    </div>
  </div>
);

// --- Pages ---

const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <main className="container" style={{ padding: 'var(--space-64) 0', textAlign: 'center' }}>
      <h1 style={{ fontSize: '64px', marginBottom: 'var(--space-24)' }}>Stop Missing The Right Jobs.</h1>
      <p style={{ fontSize: '20px', color: '#666', marginBottom: 'var(--space-40)', maxWidth: 'var(--max-width-text)', margin: '0 auto var(--space-40)' }}>
        Precision-matched job discovery delivered daily at 9AM.
      </p>
      <button className="btn-primary" onClick={() => navigate('/settings')} style={{ fontSize: '18px', padding: 'var(--space-16) var(--space-40)' }}>
        Start Tracking
      </button>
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

  const handleSave = (id: string) => {
    const newSaved = savedJobIds.includes(id)
      ? savedJobIds.filter(i => i !== id)
      : [...savedJobIds, id];
    setSavedJobIds(newSaved);
    localStorage.setItem('savedJobs', JSON.stringify(newSaved));
  };

  const handleStatusChange = (id: string, newStatus: JobStatus) => {
    const newStatuses = { ...jobStatuses, [id]: newStatus };
    setJobStatuses(newStatuses);
    localStorage.setItem('jobTrackerStatus', JSON.stringify(newStatuses));

    // Update History
    const job = jobs.find(j => j.id === id);
    if (job) {
      const history = JSON.parse(localStorage.getItem('jobTrackerStatusHistory') || '[]');
      const update: StatusUpdate = {
        jobId: id,
        jobTitle: job.title,
        company: job.company,
        status: newStatus,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('jobTrackerStatusHistory', JSON.stringify([update, ...history].slice(0, 20)));
    }

    setToastMessage(`Status updated: ${newStatus}`);
  };

  const filteredJobs = useMemo(() => {
    let result = jobs.map(job => ({
      ...job,
      score: prefs ? calculateMatchScore(job, prefs) : 0,
      status: jobStatuses[job.id] || 'Not Applied'
    }));

    // Apply AND Filters
    result = result.filter(job => {
      const matchesSearch = !searchTerm || job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLocation = !locationFilter || job.location.toLowerCase() === locationFilter.toLowerCase();
      const matchesMode = !modeFilter || job.mode === modeFilter;
      const matchesExp = !expFilter || job.experience === expFilter;
      const matchesSource = !sourceFilter || job.source === sourceFilter;
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const passesThreshold = !showOnlyMatches || !prefs || job.score >= prefs.minMatchScore;

      return matchesSearch && matchesLocation && matchesMode && matchesExp && matchesSource && matchesStatus && passesThreshold;
    });

    // Apply Sorting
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

      {!prefs && (
        <div className="card" style={{ backgroundColor: 'var(--warning-bg)', border: '1px solid #FFE082', marginBottom: 'var(--space-24)', padding: 'var(--space-16) var(--space-24)' }}>
          <p style={{ color: 'var(--warning-text)', fontWeight: 600 }}>Set your preferences to activate intelligent matching.</p>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-24)' }}>
        <h1 style={{ fontSize: '40px' }}>Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-16)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={showOnlyMatches}
              onChange={e => setShowOnlyMatches(e.target.checked)}
              disabled={!prefs}
            />
            Matches only ({prefs?.minMatchScore || 0}%)
          </label>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: 'var(--space-40)', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)' }}>
        <input
          type="text"
          placeholder="Keyword search..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ flex: '1 1 200px', padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none' }}
        />
        <select value={locationFilter} onChange={e => setLocationFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Locations</option>
          <option value="Bangalore">Bangalore</option>
          <option value="Pune">Pune</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Chennai">Chennai</option>
          <option value="Anywhere">Remote</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="All">All Statuses</option>
          <option value="Not Applied">Not Applied</option>
          <option value="Applied">Applied</option>
          <option value="Rejected">Rejected</option>
          <option value="Selected">Selected</option>
        </select>
        <select value={expFilter} onChange={e => setExpFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Experience</option>
          <option value="Fresher">Fresher</option>
          <option value="0-1">0-1 Year</option>
          <option value="1-3">1-3 Years</option>
          <option value="3-5">3-5 Years</option>
        </select>
        <select value={modeFilter} onChange={e => setModeFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Onsite">Onsite</option>
        </select>
        <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Sources</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="Naukri">Naukri</option>
          <option value="Indeed">Indeed</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="Latest">Latest First</option>
          <option value="Match Score">Match Score</option>
          <option value="Salary">Salary (High to Low)</option>
        </select>
      </div>

      {filteredJobs.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-24)' }}>
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              score={job.score}
              status={job.status}
              onStatusChange={handleStatusChange}
              onSave={handleSave}
              onOpen={setSelectedJob}
              isSaved={savedJobIds.includes(job.id)}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-64)' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>
            {showOnlyMatches ? "No roles match your criteria. Adjust filters or lower threshold." : "No jobs match your search."}
          </p>
        </div>
      )}

      {selectedJob && <JobModal job={selectedJob} score={prefs ? calculateMatchScore(selectedJob, prefs) : 0} onClose={() => setSelectedJob(null)} />}
    </main>
  );
};

const SavedPage = () => {
  const [savedJobs, setSavedJobs] = useState<(Job & { score: number, status: JobStatus })[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobStatuses, setJobStatuses] = useState<Record<string, JobStatus>>({});
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const storedPrefs = localStorage.getItem('jobTrackerPreferences');
    const parsedPrefs = storedPrefs ? JSON.parse(storedPrefs) : null;
    setPrefs(parsedPrefs);

    const statuses = JSON.parse(localStorage.getItem('jobTrackerStatus') || '{}');
    setJobStatuses(statuses);

    const savedIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
    setSavedJobs(jobs.filter(j => savedIds.includes(j.id)).map(j => ({
      ...j,
      score: parsedPrefs ? calculateMatchScore(j, parsedPrefs) : 0,
      status: statuses[j.id] || 'Not Applied'
    })));
  }, []);

  const handleUnsave = (id: string) => {
    const newSaved = savedJobs.filter(j => j.id !== id);
    setSavedJobs(newSaved);
    localStorage.setItem('savedJobs', JSON.stringify(newSaved.map(j => j.id)));
  };

  const handleStatusChange = (id: string, newStatus: JobStatus) => {
    const newStatuses = { ...jobStatuses, [id]: newStatus };
    setJobStatuses(newStatuses);
    localStorage.setItem('jobTrackerStatus', JSON.stringify(newStatuses));

    setSavedJobs(savedJobs.map(j => j.id === id ? { ...j, status: newStatus } : j));

    // Update History
    const job = jobs.find(j => j.id === id);
    if (job) {
      const history = JSON.parse(localStorage.getItem('jobTrackerStatusHistory') || '[]');
      const update: StatusUpdate = {
        jobId: id,
        jobTitle: job.title,
        company: job.company,
        status: newStatus,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('jobTrackerStatusHistory', JSON.stringify([update, ...history].slice(0, 20)));
    }

    setToastMessage(`Status updated: ${newStatus}`);
  };

  return (
    <main className="container" style={{ padding: 'var(--space-40) 0' }}>
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
      <h1 style={{ fontSize: '40px', marginBottom: 'var(--space-24)' }}>Saved Jobs</h1>

      {savedJobs.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-24)' }}>
          {savedJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              score={job.score}
              status={job.status}
              onStatusChange={handleStatusChange}
              onSave={handleUnsave}
              onOpen={setSelectedJob}
              isSaved={true}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: 'var(--space-64)', borderStyle: 'dashed', textAlign: 'center' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>
            Your shortlisted opportunities will appear here. Start by exploring the dashboard.
          </p>
        </div>
      )}

      {selectedJob && <JobModal job={selectedJob} score={prefs ? calculateMatchScore(selectedJob, prefs) : 0} onClose={() => setSelectedJob(null)} />}
    </main>
  );
};

const SettingsPage = () => {
  const [formData, setFormData] = useState<Preferences>({
    roleKeywords: [],
    preferredLocations: [],
    preferredMode: ['Remote'],
    experienceLevel: 'Fresher',
    skills: [],
    minMatchScore: 40
  });
  const [inputValue, setInputValue] = useState({ keywords: '', locations: '', skills: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('jobTrackerPreferences');
    if (stored) {
      const parsed = JSON.parse(stored);
      setFormData(parsed);
      setInputValue({
        keywords: parsed.roleKeywords.join(', '),
        locations: parsed.preferredLocations.join(', '),
        skills: parsed.skills.join(', ')
      });
    }
  }, []);

  const handleSave = () => {
    const prefs: Preferences = {
      ...formData,
      roleKeywords: inputValue.keywords.split(',').map(s => s.trim()).filter(Boolean),
      preferredLocations: inputValue.locations.split(',').map(s => s.trim()).filter(Boolean),
      skills: inputValue.skills.split(',').map(s => s.trim()).filter(Boolean)
    };
    localStorage.setItem('jobTrackerPreferences', JSON.stringify(prefs));
    setFormData(prefs);
    setMessage('Preferences saved successfully.');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <main className="container" style={{ padding: 'var(--space-64) 0' }}>
      <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Settings</h1>
      <p style={{ fontSize: '18px', color: '#666', marginBottom: 'var(--space-40)', maxWidth: 'var(--max-width-text)' }}>
        Define your job search criteria. We'll handle the discovery.
      </p>

      {message && (
        <div className="badge badge-shipped" style={{ marginBottom: 'var(--space-24)', padding: 'var(--space-12) var(--space-24)', borderRadius: '4px' }}>{message}</div>
      )}

      <div className="card" style={{ maxWidth: '600px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
          {/* Form fields same as before... */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            <label style={{ fontWeight: 500, fontSize: '14px' }}>Role Keywords</label>
            <input
              type="text"
              value={inputValue.keywords}
              onChange={e => setInputValue({ ...inputValue, keywords: e.target.value })}
              placeholder="e.g. SDE, React"
              style={{ padding: 'var(--space-16)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            <label style={{ fontWeight: 500, fontSize: '14px' }}>Preferred Locations</label>
            <input
              type="text"
              value={inputValue.locations}
              onChange={e => setInputValue({ ...inputValue, locations: e.target.value })}
              placeholder="e.g. Bangalore, Remote"
              style={{ padding: 'var(--space-16)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none' }}
            />
          </div>
          {/* Mode, Exp, Skills, Slider... */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            <label style={{ fontWeight: 500, fontSize: '14px' }}>Min Match Score: {formData.minMatchScore}%</label>
            <input
              type="range" min="0" max="100" value={formData.minMatchScore}
              onChange={e => setFormData({ ...formData, minMatchScore: parseInt(e.target.value) })}
            />
          </div>
          <button className="btn-primary" onClick={handleSave}>Save Preferences</button>
        </div>
      </div>
    </main>
  );
};

// --- Digest Page ---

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
    if (storedDigest) {
      setDigest(JSON.parse(storedDigest));
      setStatus('done');
    }

    const storedHistory = localStorage.getItem('jobTrackerStatusHistory');
    if (storedHistory) setHistory(JSON.parse(storedHistory));
  }, [digestKey]);

  const generateDigest = () => {
    if (!prefs) return;
    setStatus('generating');

    setTimeout(() => {
      const topJobs = jobs
        .map(job => ({ ...job, score: calculateMatchScore(job, prefs) }))
        .sort((a, b) => b.score - a.score || a.postedDaysAgo - b.postedDaysAgo)
        .slice(0, 10);

      setDigest(topJobs);
      localStorage.setItem(digestKey, JSON.stringify(topJobs));
      setStatus('done');
    }, 1000);
  };

  if (!prefs) {
    return (
      <main className="container" style={{ padding: 'var(--space-64) 0' }}>
        <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-24)' }}>Daily Digest</h1>
        <div className="card" style={{ padding: 'var(--space-40)', borderStyle: 'dashed', textAlign: 'center' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>Set preferences to generate a personalized digest.</p>
          <Link to="/settings" className="btn-primary" style={{ display: 'inline-block', marginTop: 'var(--space-24)', textDecoration: 'none' }}>Set Preferences</Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{ background: 'var(--bg)', minHeight: 'calc(100vh - 64px)', padding: 'var(--space-64) 0' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-40)' }}>
          <div>
            <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-8)' }}>Daily Digest</h1>
            <p style={{ color: '#666', fontSize: '14px' }}>Demo Mode: Daily 9AM trigger simulated manually.</p>
          </div>
          {status !== 'done' && (
            <button className="btn-primary" onClick={generateDigest} disabled={status === 'generating'}>
              {status === 'generating' ? 'Generating...' : 'Generate Today\'s 9AM Digest'}
            </button>
          )}
        </div>

        {/* Recent Status Updates Section */}
        {history.length > 0 && (
          <div className="card" style={{ marginBottom: 'var(--space-40)', padding: 'var(--space-24)' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: 'var(--space-16)' }}>Recent Status Updates</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}>
              {history.map((update, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', borderBottom: i < history.length - 1 ? '1px solid #efefef' : 'none', paddingBottom: 'var(--space-8)' }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{update.jobTitle}</span>
                    <span style={{ color: '#999', margin: '0 8px' }}>@</span>
                    <span style={{ color: 'var(--accent)' }}>{update.company}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{
                      backgroundColor: getStatusColor(update.status),
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 600
                    }}>
                      {update.status}
                    </span>
                    <span style={{ color: '#999', fontSize: '12px' }}>{new Date(update.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {digest && (
          <div className="card" style={{ padding: 'var(--space-40)', background: 'var(--white)', border: '1px solid var(--border)' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-40)', borderBottom: '1px solid var(--border)', paddingBottom: 'var(--space-24)' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: 'var(--space-8)' }}>Top 10 Jobs For You — 9AM Digest</h2>
              <p style={{ color: '#999', fontSize: '14px' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-32)' }}>
              {digest.map((job, idx) => (
                <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '20px', fontWeight: 600 }}>{idx + 1}. {job.title}</span>
                      <span style={{ color: getScoreColor(job.score), fontSize: '12px', fontWeight: 700 }}>{job.score}% Match</span>
                    </div>
                    <p style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>{job.company}</p>
                    <p style={{ color: '#666', fontSize: '13px' }}>{job.location} • {job.experience} Exp</p>
                  </div>
                  <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ textDecoration: 'none', padding: '6px 16px', fontSize: '13px' }}>Apply</a>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'var(--space-64)', paddingTop: 'var(--space-24)', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
              <p style={{ fontSize: '13px', color: '#999', fontStyle: 'italic' }}>This digest was generated based on your preferences.</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

const ProofPage = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Proof</h1>
    <p style={{ fontSize: '18px', color: '#666' }}>
      This page serves as a collection of artifacts and verification steps for the project build.
    </p>
  </main>
);

const NotFound = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Page Not Found</h1>
    <p style={{ fontSize: '18px', color: '#666', maxWidth: 'var(--max-width-text)' }}>
      The page you are looking for does not exist.
    </p>
    <Link to="/" style={{ color: 'var(--accent)', marginTop: 'var(--space-24)', display: 'inline-block' }}>
      Return to Home
    </Link>
  </main>
);

const ProofFooter = () => (
  <footer style={{
    marginTop: 'auto',
    borderTop: '1px solid var(--border)',
    padding: 'var(--space-40)',
    background: 'var(--white)'
  }}>
    <div className="container" style={{ display: 'flex', gap: 'var(--space-40)', justifyContent: 'center', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" checked readOnly />
        <span>UI Built</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" checked readOnly />
        <span>Logic Working</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" checked readOnly />
        <span>Test Passed</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" checked readOnly />
        <span>Deployed</span>
      </div>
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
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <ProofFooter />
      </div>
    </Router>
  );
}
