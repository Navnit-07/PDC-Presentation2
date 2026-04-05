import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, Monitor, Info, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const CORE_COLORS = ['#00d4ff', '#00ff88', '#7c3aed', '#ff6b35', '#ffd700', '#ff4444', '#00bcd4', '#e91e63'];

function CoreMiniChart({ coreId, data, color }) {
  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: '10px',
      padding: '12px',
      transition: 'border-color 0.3s ease',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = color + '66'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', fontWeight: 600 }}>
          CORE {coreId}
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color }}>
          {data[data.length - 1]?.v ?? 0}%
        </span>
      </div>
      <ResponsiveContainer width="100%" height={50}>
        <LineChart data={data}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="progress-bar-track" style={{ height: '4px', marginTop: '6px' }}>
        <div className="progress-bar-fill" style={{ width: `${data[data.length - 1]?.v ?? 0}%`, background: color }} />
      </div>
    </div>
  );
}

const PROCESS_DATA = [
  { name: 'chrome.exe', pid: 4821, threads: 28, cpu: 12.4, mem: '854 MB', status: 'Running' },
  { name: 'node.exe', pid: 7234, threads: 12, cpu: 8.1, mem: '256 MB', status: 'Running' },
  { name: 'vite.exe', pid: 9102, threads: 6, cpu: 4.2, mem: '128 MB', status: 'Running' },
  { name: 'python.exe', pid: 3344, threads: 4, cpu: 22.7, mem: '512 MB', status: 'Running' },
  { name: 'docker.exe', pid: 1122, threads: 18, cpu: 3.5, mem: '320 MB', status: 'Running' },
  { name: 'system', pid: 4, threads: 152, cpu: 0.8, mem: '12 MB', status: 'System' },
];

export default function SystemMonitor() {
  const cores = Math.min(navigator.hardwareConcurrency || 4, 8);
  const [coreData, setCoreData] = useState(
    Array.from({ length: cores }, () => Array.from({ length: 20 }, () => ({ v: Math.floor(10 + Math.random() * 30) })))
  );
  const [processes, setProcesses] = useState(PROCESS_DATA);
  const tickRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current++;
      setCoreData(prev =>
        prev.map((coreHistory, ci) => {
          const last = coreHistory[coreHistory.length - 1].v;
          const delta = (Math.random() - 0.45) * 15;
          const next = Math.max(2, Math.min(98, last + delta));
          const newData = [...coreHistory.slice(-19), { v: Math.round(next) }];
          return newData;
        })
      );
      if (tickRef.current % 3 === 0) {
        setProcesses(prev => prev.map(p => ({
          ...p,
          cpu: Math.max(0.1, Math.min(95, p.cpu + (Math.random() - 0.5) * 4)).toFixed(1),
          threads: Math.max(1, p.threads + (Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0)),
        })));
      }
    }, 800);
    return () => clearInterval(interval);
  }, [cores]);

  const totalCpu = (coreData.reduce((sum, hist) => sum + (hist[hist.length - 1]?.v ?? 0), 0) / cores).toFixed(1);

  return (
    <section id="monitor" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-tag">
            <Monitor size={12} />
            Section 04 · System Monitor
          </div>
          <h2 className="section-title">Real-Time CPU Core Monitor</h2>
          <p className="section-subtitle">
            This is what your Task Manager's Performance tab shows — each core running independently, handling threads from multiple processes.
          </p>
        </div>

        {/* CPU overview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Physical Cores', value: cores, color: 'var(--cyan)', sub: 'hardware threads' },
            { label: 'Logical Threads', value: cores * 2, color: 'var(--green)', sub: 'hyperthreading' },
            { label: 'Avg CPU Usage', value: `${totalCpu}%`, color: 'var(--orange)', sub: 'all cores combined' },
            { label: 'Active Processes', value: Math.floor(180 + Math.random() * 20), color: 'var(--purple)', sub: 'system-wide' },
          ].map(({ label, value, color, sub }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="card"
              style={{ textAlign: 'center' }}
            >
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 700, color }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-dim)', marginTop: '4px' }}>{sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Core charts grid */}
        <div className="card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>
              CPU CORE UTILIZATION — LIVE
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge badge-green">
                <span className="pulse-dot" style={{ background: 'var(--green)', boxShadow: '0 0 4px var(--green)' }} />
                STREAMING
              </span>
              <span className="badge badge-cyan">{cores} CORES DETECTED</span>
            </div>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.min(cores, 4)}, 1fr)`,
            gap: '12px',
          }}>
            {coreData.map((hist, ci) => (
              <CoreMiniChart key={ci} coreId={ci} data={hist} color={CORE_COLORS[ci % CORE_COLORS.length]} />
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
          {/* Process table */}
          <div className="card">
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '12px' }}>
              PROCESS LIST (simulated)
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Process', 'PID', 'Threads', 'CPU%', 'Memory'].map(h => (
                      <th key={h} style={{ padding: '6px 8px', textAlign: 'left', color: 'var(--text-dim)', fontWeight: 600, fontSize: '10px', letterSpacing: '0.05em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {processes.map((p, i) => (
                    <tr key={p.pid} style={{
                      borderBottom: '1px solid rgba(30,64,128,0.3)',
                      background: i % 2 === 0 ? 'rgba(0,212,255,0.02)' : 'transparent',
                    }}>
                      <td style={{ padding: '7px 8px', color: 'var(--text-primary)' }}>{p.name}</td>
                      <td style={{ padding: '7px 8px', color: 'var(--text-dim)' }}>{p.pid}</td>
                      <td style={{ padding: '7px 8px', color: 'var(--cyan)' }}>{p.threads}</td>
                      <td style={{ padding: '7px 8px', color: +p.cpu > 15 ? 'var(--orange)' : 'var(--green)' }}>{p.cpu}%</td>
                      <td style={{ padding: '7px 8px', color: 'var(--text-secondary)' }}>{p.mem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Process vs Thread explanation */}
          <div className="card">
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 600, marginBottom: '16px' }}>
              PROCESS vs THREAD
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              {[
                {
                  title: 'Process', icon: '🖥️', color: 'var(--cyan)',
                  points: ['Own memory space', 'Isolated execution', 'Higher overhead', 'Created by OS'],
                },
                {
                  title: 'Thread', icon: '⚡', color: 'var(--green)',
                  points: ['Shared memory', 'Lightweight', 'Lower overhead', 'Part of process'],
                },
              ].map(({ title, icon, color, points }) => (
                <div key={title} style={{
                  background: 'var(--bg-secondary)', borderRadius: '8px',
                  padding: '12px', border: `1px solid ${color}33`,
                }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color, marginBottom: '8px' }}>
                    {icon} {title}
                  </div>
                  {points.map(p => (
                    <div key={p} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: color, flexShrink: 0 }} />
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{p}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Task Manager tip */}
            <div style={{
              background: 'rgba(0,212,255,0.05)',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: '10px',
              padding: '14px',
            }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <Info size={14} color="var(--cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cyan)', fontWeight: 700, marginBottom: '6px' }}>
                    TRY IT ON YOUR MACHINE
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <ArrowRight size={11} color="var(--cyan)" />
                      <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>Windows:</strong>&nbsp;Task Manager → Performance → CPU
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <ArrowRight size={11} color="var(--cyan)" />
                      <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>Linux:</strong>&nbsp;<code style={{ background: 'var(--bg-primary)', padding: '1px 5px', borderRadius: '3px', fontSize: '11px' }}>htop</code>&nbsp;or&nbsp;<code style={{ background: 'var(--bg-primary)', padding: '1px 5px', borderRadius: '3px', fontSize: '11px' }}>top</code>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ArrowRight size={11} color="var(--cyan)" />
                      <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>macOS:</strong>&nbsp;Activity Monitor → CPU tab
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Memory hierarchy diagram */}
        <div className="card">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 600, marginBottom: '16px' }}>
            MEMORY HIERARCHY — PARALLEL vs DISTRIBUTED
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {[
              {
                title: '⚡ Parallel (Shared Memory)',
                levels: [
                  { label: 'L1 Cache', size: '32 KB', speed: '< 1ns', color: 'var(--cyan)' },
                  { label: 'L2 Cache', size: '256 KB', speed: '~4ns', color: 'var(--green)' },
                  { label: 'L3 Cache (Shared)', size: '8 MB', speed: '~30ns', color: 'var(--yellow)' },
                  { label: 'RAM (Shared)', size: '16–64 GB', speed: '~100ns', color: 'var(--orange)' },
                ],
              },
              {
                title: '🌐 Distributed (Message Passing)',
                levels: [
                  { label: 'Local RAM', size: '16–64 GB', speed: '~100ns', color: 'var(--cyan)' },
                  { label: 'Local SSD', size: '1–4 TB', speed: '~100µs', color: 'var(--green)' },
                  { label: 'LAN Network', size: 'unlimited', speed: '~1ms', color: 'var(--yellow)' },
                  { label: 'WAN / Internet', size: 'unlimited', speed: '10-100ms', color: 'var(--orange)' },
                ],
              },
            ].map(({ title, levels }) => (
              <div key={title}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: 600 }}>
                  {title}
                </div>
                {levels.map(({ label, size, speed, color }, i) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <div style={{ width: `${(i + 1) * 25}%`, height: '24px', background: `${color}18`, border: `1px solid ${color}44`, borderRadius: '4px', display: 'flex', alignItems: 'center', paddingLeft: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color, fontWeight: 600 }}>{label}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)' }}>{size} · {speed}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
