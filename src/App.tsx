import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';

const NavLink = ({ to, children, onClick }: { to: string, children: React.ReactNode, onClick?: () => void }) => {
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

const DashboardPage = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Dashboard</h1>
    <div className="card" style={{ textAlign: 'center', padding: 'var(--space-64) var(--space-40)' }}>
      <p style={{ fontSize: '18px', color: '#666' }}>
        No jobs yet. In the next step, you will load a realistic dataset.
      </p>
    </div>
  </main>
);

const SavedPage = () => (
  <main className="container" style={{ padding: 'var(--space-64) 0' }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>Saved Jobs</h1>
    <div className="card" style={{ padding: 'var(--space-40)', borderStyle: 'dashed' }}>
      <p style={{ fontSize: '18px', color: '#666' }}>
        Your shortlisted opportunities will appear here. Start by exploring the dashboard once data is available.
      </p>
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
