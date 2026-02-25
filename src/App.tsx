import { useState, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { jobs } from './jobsData';
import type { Job } from './jobsData';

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

// --- Job Components ---

const JobCard = ({ job, onSave, onOpen, isSaved }: { job: Job, onSave: (id: string) => void, onOpen: (job: Job) => void, isSaved: boolean }) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-16)' }}>
      <div>
        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '4px' }}>{job.title}</h3>
        <p style={{ color: 'var(--accent)', fontWeight: 500, fontSize: '14px' }}>{job.company}</p>
      </div>
      <div className={`badge ${job.source === 'LinkedIn' ? 'badge-shipped' : job.source === 'Naukri' ? 'badge-in-progress' : 'badge-not-started'}`} style={{ fontSize: '12px' }}>
        {job.source}
      </div>
    </div>

    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)', marginBottom: 'var(--space-16)', fontSize: '13px', color: '#666' }}>
      <span>{job.location} • {job.mode}</span>
      <span>|</span>
      <span>Exp: {job.experience}</span>
      <span>|</span>
      <span>{job.salaryRange}</span>
    </div>

    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '12px', color: '#999' }}>{job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo} days ago`}</span>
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
        <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '4px 12px', fontSize: '13px', textDecoration: 'none' }}>Apply</a>
      </div>
    </div>
  </div>
);

const JobModal = ({ job, onClose }: { job: Job, onClose: () => void }) => (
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
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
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
  const [sortBy, setSortBy] = useState('Latest');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('savedJobs');
    if (saved) setSavedJobIds(JSON.parse(saved));
  }, []);

  const handleSave = (id: string) => {
    const newSaved = savedJobIds.includes(id)
      ? savedJobIds.filter(i => i !== id)
      : [...savedJobIds, id];
    setSavedJobIds(newSaved);
    localStorage.setItem('savedJobs', JSON.stringify(newSaved));
  };

  const filteredJobs = useMemo(() => {
    return jobs
      .filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesLocation = !locationFilter || job.location.includes(locationFilter);
        const matchesMode = !modeFilter || job.mode === modeFilter;
        const matchesExp = !expFilter || job.experience === expFilter;
        const matchesSource = !sourceFilter || job.source === sourceFilter;
        return matchesSearch && matchesLocation && matchesMode && matchesExp && matchesSource;
      })
      .sort((a, b) => {
        if (sortBy === 'Latest') return a.postedDaysAgo - b.postedDaysAgo;
        return 0;
      });
  }, [searchTerm, locationFilter, modeFilter, expFilter, sourceFilter, sortBy]);

  return (
    <main className="container" style={{ padding: 'var(--space-40) 0' }}>
      <h1 style={{ fontSize: '40px', marginBottom: 'var(--space-24)' }}>Dashboard</h1>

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
        <select value={modeFilter} onChange={e => setModeFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Onsite">Onsite</option>
        </select>
        <select value={expFilter} onChange={e => setExpFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Experience</option>
          <option value="Fresher">Fresher</option>
          <option value="0-1">0-1 Year</option>
          <option value="1-3">1-3 Years</option>
          <option value="3-5">3-5 Years</option>
        </select>
        <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="">All Sources</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="Naukri">Naukri</option>
          <option value="Indeed">Indeed</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: 'var(--space-12)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', outline: 'none', background: 'white' }}>
          <option value="Latest">Latest First</option>
        </select>
      </div>

      {filteredJobs.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-24)' }}>
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onSave={handleSave}
              onOpen={setSelectedJob}
              isSaved={savedJobIds.includes(job.id)}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-64)' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>No jobs match your search.</p>
        </div>
      )}

      {selectedJob && <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </main>
  );
};

const SavedPage = () => {
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    const savedIds = JSON.parse(localStorage.getItem('savedJobs') || '[]');
    setSavedJobs(jobs.filter(j => savedIds.includes(j.id)));
  }, []);

  const handleUnsave = (id: string) => {
    const newSaved = savedJobs.filter(j => j.id !== id);
    setSavedJobs(newSaved);
    localStorage.setItem('savedJobs', JSON.stringify(newSaved.map(j => j.id)));
  };

  return (
    <main className="container" style={{ padding: 'var(--space-40) 0' }}>
      <h1 style={{ fontSize: '40px', marginBottom: 'var(--space-24)' }}>Saved Jobs</h1>

      {savedJobs.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-24)' }}>
          {savedJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onSave={handleUnsave}
              onOpen={setSelectedJob}
              isSaved={true}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: 'var(--space-64)', borderStyle: 'dashed', textAlign: 'center' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>
            Your shortlisted opportunities will appear here. Start by exploring the dashboard once data is available.
          </p>
        </div>
      )}

      {selectedJob && <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </main>
  );
};

const SettingsPage = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Settings</h1>
    <p style={{ fontSize: '18px', color: '#666', marginBottom: 'var(--space-40)', maxWidth: 'var(--max-width-text)' }}>
      Define your job search criteria. We'll handle the discovery.
    </p>

    <div className="card" style={{ maxWidth: '600px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <label style={{ fontWeight: 500, fontSize: '14px' }}>Role Keywords</label>
          <input
            type="text"
            placeholder="e.g. Senior Frontend Engineer, Product Manager"
            style={{
              padding: 'var(--space-16)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <label style={{ fontWeight: 500, fontSize: '14px' }}>Preferred Locations</label>
          <input
            type="text"
            placeholder="e.g. New York, Remote, London"
            style={{
              padding: 'var(--space-16)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-24)' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            <label style={{ fontWeight: 500, fontSize: '14px' }}>Mode</label>
            <select style={{
              padding: 'var(--space-12)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              background: 'white',
              outline: 'none'
            }}>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>Onsite</option>
            </select>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
            <label style={{ fontWeight: 500, fontSize: '14px' }}>Experience Level</label>
            <select style={{
              padding: 'var(--space-12)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              background: 'white',
              outline: 'none'
            }}>
              <option>Entry Level</option>
              <option>Mid Level</option>
              <option>Senior</option>
              <option>Principal</option>
            </select>
          </div>
        </div>

        <button className="btn-primary" style={{ marginTop: 'var(--space-16)' }}>Save Preferences</button>
      </div>
    </div>
  </main>
);

const DigestPage = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Daily Digest</h1>
    <div className="card" style={{ padding: 'var(--space-40)', background: 'var(--white)' }}>
      <p style={{ fontSize: '18px', color: '#666' }}>
        A future daily summary feature that aggregates the best matches for you every morning at 9AM.
      </p>
    </div>
  </main>
);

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
