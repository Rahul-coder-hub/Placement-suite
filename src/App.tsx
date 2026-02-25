
const TopBar = ({ step, totalSteps, status }: { step: number, totalSteps: number, status: string }) => (
  <div style={{
    height: '64px',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 var(--space-40)',
    background: 'var(--white)'
  }}>
    <div style={{ fontWeight: 600, fontSize: '18px' }}>Job Notification App</div>
    <div style={{ fontSize: '14px', color: '#666' }}>Step {step} / {totalSteps}</div>
    <div className={`badge ${status === 'Not Started' ? 'badge-not-started' :
        status === 'In Progress' ? 'badge-in-progress' :
          'badge-shipped'
      }`}>{status}</div>
  </div>
);

const ContextHeader = ({ title, subtitle }: { title: string, subtitle: string }) => (
  <header style={{
    padding: 'var(--space-64) var(--space-40) var(--space-40)',
    maxWidth: '1280px',
    margin: '0 auto'
  }}>
    <h1 style={{ fontSize: '48px', marginBottom: 'var(--space-16)' }}>{title}</h1>
    <p style={{ fontSize: '18px', color: '#666', maxWidth: 'var(--max-width-text)' }}>{subtitle}</p>
  </header>
);

const ProofFooter = () => (
  <footer style={{
    marginTop: 'auto',
    borderTop: '1px solid var(--border)',
    padding: 'var(--space-40)',
    background: 'var(--white)'
  }}>
    <div className="container" style={{ display: 'flex', gap: 'var(--space-40)', justifyContent: 'center' }}>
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
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <TopBar step={1} totalSteps={4} status="In Progress" />

      <ContextHeader
        title="Design System Foundation"
        subtitle="This is the starting point for our Job Notification App. Every pixel is intentional, every space is planned."
      />

      <main style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '70% 30%',
        gap: 'var(--space-40)',
        padding: '0 var(--space-40) var(--space-64)',
        maxWidth: '1280px',
        margin: '0 auto',
        width: '100%'
      }}>
        {/* Primary Workspace */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
          <div className="card">
            <h2 style={{ fontSize: '24px', marginBottom: 'var(--space-16)' }}>System Overview</h2>
            <p className="text-block">
              The Job Notification App design system is built on a foundation of calm and intentionality.
              We avoid the noise of modern web design to focus on clarity and confidence.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '20px', marginBottom: 'var(--space-16)' }}>Interactive Elements</h3>
            <div style={{ display: 'flex', gap: 'var(--space-16)' }}>
              <button className="btn-primary">Primary Action</button>
              <button className="btn-secondary">Secondary Action</button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '20px', marginBottom: 'var(--space-16)' }}>Form Inputs</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)', maxWidth: '400px' }}>
              <input
                type="text"
                placeholder="Enter job title..."
                style={{
                  padding: 'var(--space-8) var(--space-16)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  outline: 'none'
                }}
              />
              <input
                type="email"
                placeholder="Email address"
                style={{
                  padding: 'var(--space-8) var(--space-16)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </section>

        {/* Secondary Panel */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
          <div className="card" style={{ background: 'var(--white)', position: 'sticky', top: 'var(--space-24)' }}>
            <h3 style={{ fontSize: '18px', marginBottom: 'var(--space-16)' }}>Step Explanation</h3>
            <p style={{ fontSize: '16px', color: '#666', marginBottom: 'var(--space-24)' }}>
              Currently establishing the core tokens. This includes colors, typography, and spacing scales.
            </p>

            <div style={{
              background: '#F0F0F0',
              padding: 'var(--space-16)',
              borderRadius: 'var(--radius)',
              fontSize: '14px',
              fontFamily: 'monospace',
              marginBottom: 'var(--space-24)'
            }}>
              --accent: #8B0000;<br />
              --bg: #F7F6F3;
            </div>

            <button className="btn-primary" style={{ width: '100%' }}>Copy Token Value</button>
          </div>
        </aside>
      </main>

      <ProofFooter />
    </div>
  );
}
