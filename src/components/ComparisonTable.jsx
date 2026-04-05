import { motion } from 'framer-motion';
import { BarChart2, CheckCircle, XCircle, MinusCircle } from 'lucide-react';

const ROWS = [
  {
    category: 'Architecture',
    parallel: 'Single machine, multiple cores/CPUs',
    distributed: 'Multiple machines connected via network',
    winner: 'distributed',
  },
  {
    category: 'Memory Model',
    parallel: 'Shared memory — all cores access same RAM',
    distributed: 'Distributed memory — each node has private RAM',
    winner: 'parallel',
  },
  {
    category: 'Communication',
    parallel: 'Shared variables, mutexes, semaphores',
    distributed: 'Message Passing (MPI, RPC, REST, gRPC)',
    winner: 'tie',
  },
  {
    category: 'Fault Tolerance',
    parallel: 'Low — one machine fails = total failure',
    distributed: 'High — nodes can fail independently',
    winner: 'distributed',
  },
  {
    category: 'Scalability',
    parallel: 'Limited by physical core count (vertical)',
    distributed: 'Near-unlimited (horizontal scaling)',
    winner: 'distributed',
  },
  {
    category: 'Latency',
    parallel: 'Very low — in-CPU cache & RAM access',
    distributed: 'Higher — network adds 1–100ms overhead',
    winner: 'parallel',
  },
  {
    category: 'Throughput',
    parallel: 'High within one machine',
    distributed: 'Massive — thousands of machines',
    winner: 'distributed',
  },
  {
    category: 'Programming Model',
    parallel: 'OpenMP, CUDA, pthreads, Java threads',
    distributed: 'Hadoop, Spark, Kafka, Kubernetes',
    winner: 'tie',
  },
  {
    category: 'Cost',
    parallel: 'Lower — single server / workstation',
    distributed: 'Higher — datacenter infrastructure',
    winner: 'parallel',
  },
  {
    category: 'Data Consistency',
    parallel: 'Easy — shared state, mutex locks',
    distributed: 'Complex — CAP theorem, eventual consistency',
    winner: 'parallel',
  },
  {
    category: 'Use Case',
    parallel: 'GPU rendering, AI training, simulations',
    distributed: 'Web search, streaming, cloud storage',
    winner: 'tie',
  },
  {
    category: 'Real-World Example',
    parallel: 'NVIDIA GPU with 10,000 CUDA cores',
    distributed: "Google's 1M+ servers worldwide",
    winner: 'tie',
  },
];

const StatusIcon = ({ winner, side }) => {
  if (winner === 'tie') return <MinusCircle size={14} color="var(--yellow)" />;
  if (winner === side) return <CheckCircle size={14} color="var(--green)" />;
  return <XCircle size={14} color="var(--red)" opacity={0.5} />;
};

export default function ComparisonTable() {
  const parallelWins = ROWS.filter(r => r.winner === 'parallel').length;
  const distributedWins = ROWS.filter(r => r.winner === 'distributed').length;
  const ties = ROWS.filter(r => r.winner === 'tie').length;

  return (
    <section id="compare" style={{ background: 'var(--bg-primary)' }}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-tag">
            <BarChart2 size={12} />
            Section 05 · Comparison
          </div>
          <h2 className="section-title">Parallel vs Distributed — Head to Head</h2>
          <p className="section-subtitle">
            A comprehensive engineering comparison to help you choose the right architecture for each problem.
          </p>
        </div>

        {/* Score summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            display: 'grid', gridTemplateColumns: '1fr auto 1fr',
            gap: '24px', alignItems: 'center', marginBottom: '32px',
          }}
        >
          <div className="card" style={{ textAlign: 'center', borderColor: 'rgba(0,212,255,0.3)', background: 'rgba(0,212,255,0.04)' }}>
            <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>
              {parallelWins}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>⚡ PARALLEL WINS</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', marginTop: '4px' }}>
              Latency · Cost · Consistency
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', color: 'var(--yellow)', fontWeight: 700 }}>VS</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>{ties} ties</div>
          </div>
          <div className="card" style={{ textAlign: 'center', borderColor: 'rgba(0,255,136,0.3)', background: 'rgba(0,255,136,0.04)' }}>
            <div style={{ fontSize: '48px', fontWeight: 800, color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>
              {distributedWins}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>🌐 DISTRIBUTED WINS</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', marginTop: '4px' }}>
              Scale · Fault tolerance · Throughput
            </div>
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="card"
          style={{ overflow: 'hidden', padding: 0 }}
        >
          {/* Header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '180px 1fr 1fr',
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border)',
          }}>
            <div style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Category
            </div>
            <div style={{
              padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700,
              color: 'var(--cyan)', borderLeft: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <span>⚡</span> Parallel Systems
            </div>
            <div style={{
              padding: '14px 20px', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700,
              color: 'var(--green)', borderLeft: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: '8px',
            }}>
              <span>🌐</span> Distributed Systems
            </div>
          </div>

          {/* Rows */}
          {ROWS.map((row, i) => (
            <motion.div
              key={row.category}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              style={{
                display: 'grid', gridTemplateColumns: '180px 1fr 1fr',
                borderBottom: i < ROWS.length - 1 ? '1px solid rgba(30,64,128,0.3)' : 'none',
                background: i % 2 === 0 ? 'transparent' : 'rgba(0,212,255,0.015)',
                transition: 'background 0.2s ease',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(0,212,255,0.015)'}
            >
              <div style={{
                padding: '14px 20px',
                fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700,
                color: 'var(--text-secondary)',
                borderRight: '1px solid rgba(30,64,128,0.3)',
                display: 'flex', alignItems: 'center',
              }}>
                {row.category}
              </div>
              <div style={{
                padding: '14px 20px',
                fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.4,
                borderRight: '1px solid rgba(30,64,128,0.3)',
                display: 'flex', alignItems: 'flex-start', gap: '8px',
              }}>
                <span style={{ flexShrink: 0, marginTop: '2px' }}>
                  <StatusIcon winner={row.winner} side="parallel" />
                </span>
                <span>{row.parallel}</span>
              </div>
              <div style={{
                padding: '14px 20px',
                fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.4,
                display: 'flex', alignItems: 'flex-start', gap: '8px',
              }}>
                <span style={{ flexShrink: 0, marginTop: '2px' }}>
                  <StatusIcon winner={row.winner} side="distributed" />
                </span>
                <span>{row.distributed}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CAP Theorem callout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="card"
          style={{ marginTop: '24px', borderColor: 'rgba(255,215,0,0.3)', background: 'rgba(255,215,0,0.04)' }}
        >
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--yellow)', marginBottom: '12px' }}>
            ⚠️ CAP THEOREM — The Distributed Systems Trade-off
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {[
              { letter: 'C', name: 'Consistency', desc: 'Every read receives the most recent write or an error', color: 'var(--cyan)' },
              { letter: 'A', name: 'Availability', desc: 'Every request receives a (non-error) response, even if not the latest', color: 'var(--green)' },
              { letter: 'P', name: 'Partition Tolerance', desc: 'System continues operating despite network partition failures', color: 'var(--orange)' },
            ].map(({ letter, name, desc, color }) => (
              <div key={letter} style={{
                background: 'var(--bg-secondary)', borderRadius: '8px', padding: '14px',
                border: `1px solid ${color}33`,
              }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 900, color, lineHeight: 1, marginBottom: '6px' }}>{letter}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color, marginBottom: '6px' }}>{name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{desc}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--yellow)' }}>In practice:</strong> A distributed system can only guarantee 2 of these 3 properties simultaneously.
            MongoDB prioritizes C+P, Cassandra prioritizes A+P, and traditional RDBMS prioritizes C+A.
          </div>
        </motion.div>
      </div>
    </section>
  );
}
