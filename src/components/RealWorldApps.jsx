import { motion } from 'framer-motion';
import { Globe, Cpu, ExternalLink } from 'lucide-react';

const PARALLEL_APPS = [
  {
    title: 'GPU AI Training',
    company: 'NVIDIA / OpenAI',
    icon: '🤖',
    color: '#00d4ff',
    desc: 'Training GPT-4 used ~25,000 NVIDIA A100 GPUs in parallel, running billions of matrix multiplications simultaneously.',
    tech: ['CUDA', 'PyTorch', 'NVLink', 'Tensor Cores'],
    stat: '25,000 GPUs',
    statLabel: 'for GPT-4 training',
  },
  {
    title: 'Image Processing',
    company: 'Adobe / Instagram',
    icon: '🖼️',
    color: '#7c3aed',
    desc: 'Applying filters to a 48MP photo — each pixel can be processed independently. GPUs process millions of pixels in parallel.',
    tech: ['SIMD', 'OpenCL', 'Metal', 'DirectX'],
    stat: '48M pixels',
    statLabel: 'processed in parallel',
  },
  {
    title: 'Weather Simulation',
    company: 'ECMWF / NOAA',
    icon: '🌪️',
    color: '#00ff88',
    desc: 'Weather models divide Earth\'s atmosphere into millions of 3D grid cells. Each cell is simulated in parallel across supercomputer nodes.',
    tech: ['Fortran/MPI', 'Cray XC40', 'OpenMP', 'HPC clusters'],
    stat: '1M+ grid cells',
    statLabel: 'computed in parallel',
  },
  {
    title: 'Video Encoding',
    company: 'YouTube / Netflix',
    icon: '🎬',
    color: '#ff6b35',
    desc: 'A single 4K video is split into hundreds of segments, each encoded at different bitrates in parallel across CPU cores.',
    tech: ['FFmpeg', 'H.265', 'AV1', 'x264'],
    stat: '1080p in 2min',
    statLabel: 'vs 40min single-core',
  },
];

const DISTRIBUTED_APPS = [
  {
    title: 'Google Search',
    company: 'Google LLC',
    icon: '🔍',
    color: '#4285f4',
    desc: 'A single search query hits hundreds of servers simultaneously — index servers, ranking servers, and snippet servers all respond in ~20ms.',
    tech: ['Bigtable', 'Spanner', 'MapReduce', 'Colossus'],
    stat: '8.5B searches/day',
    statLabel: 'across 1M+ servers',
  },
  {
    title: 'Netflix Streaming',
    company: 'Netflix Inc.',
    icon: '📺',
    color: '#e50914',
    desc: 'Content is stored across 233 edge locations (Open Connect CDN). Your stream comes from the nearest server, load-balanced in real-time.',
    tech: ['AWS', 'Kafka', 'Cassandra', 'Zuul'],
    stat: '233M subscribers',
    statLabel: '15% of global traffic',
  },
  {
    title: 'Bitcoin Blockchain',
    company: 'Decentralized',
    icon: '⛓️',
    color: '#f7931a',
    desc: 'A fully decentralized distributed system. Every node holds the complete ledger. No single point of failure — consensus via Proof of Work.',
    tech: ['P2P Network', 'SHA-256', 'UTXO model', 'Gossip protocol'],
    stat: '15,000+ nodes',
    statLabel: 'globally distributed',
  },
  {
    title: 'Amazon AWS',
    company: 'Amazon Web Services',
    icon: '☁️',
    color: '#ff9900',
    desc: 'AWS runs across 32 geographic regions and 102 availability zones. Your EC2 instance can fail, and auto-scaling replaces it in seconds.',
    tech: ['EC2', 'S3', 'DynamoDB', 'Lambda'],
    stat: '32 regions',
    statLabel: '102 availability zones',
  },
];

function AppCard({ app, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="card"
      style={{
        borderColor: `${app.color}22`,
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top accent */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg, transparent, ${app.color}, transparent)` }} />

      <div style={{ display: 'flex', gap: '14px', marginBottom: '14px' }}>
        <div style={{
          width: '44px', height: '44px', borderRadius: '10px', flexShrink: 0,
          background: `${app.color}18`, border: `1px solid ${app.color}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '22px',
        }}>
          {app.icon}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', marginBottom: '2px' }}>
            {app.title}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: app.color, fontWeight: 600 }}>
            {app.company}
          </div>
        </div>
      </div>

      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '14px' }}>
        {app.desc}
      </p>

      {/* Stat */}
      <div style={{
        background: `${app.color}10`, border: `1px solid ${app.color}22`,
        borderRadius: '8px', padding: '10px 14px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '14px',
      }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: app.color }}>
          {app.stat}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', textAlign: 'right' }}>
          {app.statLabel}
        </div>
      </div>

      {/* Tech tags */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {app.tech.map(t => (
          <span key={t} style={{
            fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 600,
            padding: '3px 8px', borderRadius: '20px',
            background: `${app.color}12`, color: app.color,
            border: `1px solid ${app.color}28`,
          }}>
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export default function RealWorldApps() {
  return (
    <section id="realworld" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-tag">
            <Globe size={12} />
            Section 06 · Real-World Applications
          </div>
          <h2 className="section-title">Where These Systems Power the World</h2>
          <p className="section-subtitle">
            Every app you use every day runs on parallel or distributed systems — often both simultaneously.
          </p>
        </div>

        {/* Parallel section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          style={{ marginBottom: '48px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '36px', height: '36px',
              background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)',
              borderRadius: '8px',
            }}>
              <Cpu size={18} color="var(--cyan)" />
            </div>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--cyan)' }}>⚡ Parallel Computing Applications</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                Single machine · Shared memory · Multiple cores
              </p>
            </div>
          </div>
          <div className="grid-4">
            {PARALLEL_APPS.map((app, i) => (
              <AppCard key={app.title} app={app} delay={i * 0.08} />
            ))}
          </div>
        </motion.div>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '48px' }}>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, var(--border-bright))' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-dim)', padding: '0 8px', whiteSpace: 'nowrap' }}>
            — meets —
          </span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, var(--border-bright), transparent)' }} />
        </div>

        {/* Distributed section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '36px', height: '36px',
              background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.3)',
              borderRadius: '8px',
            }}>
              <Globe size={18} color="var(--green)" />
            </div>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--green)' }}>🌐 Distributed Systems Applications</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                Multiple machines · Message passing · Geographic scale
              </p>
            </div>
          </div>
          <div className="grid-4">
            {DISTRIBUTED_APPS.map((app, i) => (
              <AppCard key={app.title} app={app} delay={i * 0.08} />
            ))}
          </div>
        </motion.div>

        {/* Fun fact bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            marginTop: '48px',
            background: 'linear-gradient(135deg, rgba(0,212,255,0.05), rgba(124,58,237,0.05))',
            border: '1px solid var(--border-bright)',
            borderRadius: '16px',
            padding: '24px 32px',
            display: 'flex', gap: '40px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center',
          }}
        >
          {[
            { value: '~4,500', label: 'Google searches per second', icon: '🔍' },
            { value: '700,000+', label: 'YouTube hours uploaded daily', icon: '📹' },
            { value: '3.5B', label: 'Instagram photos stored on AWS', icon: '📸' },
            { value: '99.9999%', label: 'AWS S3 availability SLA', icon: '☁️' },
          ].map(({ value, label, icon }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>{icon}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', fontWeight: 800, color: 'var(--cyan)', lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '130px' }}>{label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
