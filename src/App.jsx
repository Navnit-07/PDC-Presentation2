import NavBar from './components/NavBar';
import HeroDashboard from './components/HeroDashboard';
import ParallelDemo from './components/ParallelDemo';
import DistributedDemo from './components/DistributedDemo';
import SystemMonitor from './components/SystemMonitor';
import ComparisonTable from './components/ComparisonTable';
import RealWorldApps from './components/RealWorldApps';
import ExperimentRunner from './components/ExperimentRunner';

function Footer() {
  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border)',
      padding: '32px 24px',
      textAlign: 'center',
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: '12px',
          color: 'var(--text-dim)', lineHeight: 2,
        }}>
          <div style={{ color: 'var(--cyan)', fontWeight: 700, fontSize: '14px', marginBottom: '8px' }}>
            CSE3009 — Parallel & Distributed Computing
          </div>
          <div>Built with React · Recharts · Framer Motion · Web Workers API</div>
          <div style={{ marginTop: '4px', color: 'var(--text-dim)' }}>
            All simulations run entirely in-browser · No external backend required
          </div>
          <div style={{ marginTop: '12px', display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              'Amdahl\'s Law',
              'Flynn\'s Taxonomy',
              'CAP Theorem',
              'MapReduce',
              'MPI',
              'OpenMP',
              'Web Workers',
              'Consensus Algorithms',
            ].map(tag => (
              <span key={tag} style={{
                fontFamily: 'var(--font-mono)', fontSize: '10px',
                padding: '3px 8px', borderRadius: '20px',
                background: 'rgba(0,212,255,0.06)',
                border: '1px solid rgba(0,212,255,0.15)',
                color: 'var(--cyan)',
              }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <NavBar />
      <main>
        <HeroDashboard />
        <div className="section-divider" />
        <ParallelDemo />
        <div className="section-divider" />
        <DistributedDemo />
        <div className="section-divider" />
        <SystemMonitor />
        <div className="section-divider" />
        <ComparisonTable />
        <div className="section-divider" />
        <RealWorldApps />
        <div className="section-divider" />
        <ExperimentRunner />
      </main>
      <Footer />
    </div>
  );
}
