import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, Play, AlertTriangle, RefreshCw } from 'lucide-react';

const NODES = [
  { id: 0, label: 'Master', x: 50, y: 50, type: 'master', color: '#00d4ff' },
  { id: 1, label: 'Node-A', x: 15, y: 20, type: 'worker', color: '#00ff88' },
  { id: 2, label: 'Node-B', x: 85, y: 20, type: 'worker', color: '#00ff88' },
  { id: 3, label: 'Node-C', x: 15, y: 80, type: 'worker', color: '#00ff88' },
  { id: 4, label: 'Node-D', x: 85, y: 80, type: 'worker', color: '#00ff88' },
  { id: 5, label: 'Node-E', x: 50, y: 88, type: 'worker', color: '#00ff88' },
];

const EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [3, 5], [4, 5], [2, 4],
];

function svgX(pct) { return pct * 5.6; }
function svgY(pct) { return pct * 3.4; }

export default function DistributedDemo() {
  const [nodeStatus, setNodeStatus] = useState(NODES.map(n => ({ ...n, load: 0, status: 'idle', tasks: 0 })));
  const [packets, setPackets] = useState([]);
  const [logs, setLogs] = useState([]);
  const [running, setRunning] = useState(false);
  const [failedNode, setFailedNode] = useState(null);
  const [phase, setPhase] = useState('idle');
  const pkRef = useRef(0);
  const logRef = useRef(null);

  const addLog = useCallback((msg, type = 'info') => {
    const colors = { info: 'var(--cyan)', success: 'var(--green)', warn: 'var(--orange)', error: 'var(--red)', system: 'var(--text-dim)' };
    setLogs(prev => [...prev.slice(-29), {
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      msg, color: colors[type],
    }]);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const spawnPacket = useCallback((srcId, dstId, color = '#00d4ff', delay = 0) => {
    const id = pkRef.current++;
    setTimeout(() => {
      setPackets(prev => [...prev, { id, srcId, dstId, t: 0, color }]);
      setTimeout(() => setPackets(prev => prev.filter(p => p.id !== id)), 1500);
    }, delay);
  }, []);

  const runDistribution = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setPhase('distributing');
    setFailedNode(null);

    const workers = [1, 2, 3, 4, 5];
    const taskCounts = [18, 22, 15, 20, 25];

    addLog('[MASTER] Initiating distributed file processing task', 'system');
    addLog('[MASTER] Splitting dataset into 5 chunks...', 'info');

    await sleep(400);
    workers.forEach((wId, i) => {
      spawnPacket(0, wId, '#00d4ff', i * 200);
      setTimeout(() => {
        addLog(`[MASTER → ${NODES[wId].label}] Sending chunk-${i} (${taskCounts[i]} records)`, 'info');
        setNodeStatus(prev => prev.map(n => n.id === wId
          ? { ...n, status: 'processing', load: Math.floor(60 + Math.random() * 35), tasks: taskCounts[i] }
          : n
        ));
      }, i * 200);
    });

    await sleep(1400);
    addLog('[ALL NODES] Processing started — map phase', 'success');
    setPhase('processing');

    await sleep(2000);
    addLog('[ALL NODES] Map phase complete — sending results to master', 'success');
    setPhase('reducing');

    workers.forEach((wId, i) => {
      spawnPacket(wId, 0, '#00ff88', i * 180);
      setTimeout(() => {
        addLog(`[${NODES[wId].label} → MASTER] Partial result returned (${Math.floor(taskCounts[i] * 0.6)} bytes)`, 'success');
        setNodeStatus(prev => prev.map(n => n.id === wId ? { ...n, status: 'done', load: 0, tasks: 0 } : n));
      }, i * 180 + 800);
    });

    await sleep(2200);
    addLog('[MASTER] Reduce phase complete ✓', 'success');
    addLog('[MASTER] Final result aggregated in 4.7s total', 'success');
    setPhase('done');
    setRunning(false);
  }, [running, addLog, spawnPacket]);

  const simulateFailure = useCallback(() => {
    if (running) return;
    const target = Math.floor(1 + Math.random() * 4);
    setFailedNode(target);
    setNodeStatus(prev => prev.map(n => n.id === target ? { ...n, status: 'failed', load: 0 } : n));
    addLog(`[ALERT] Node ${NODES[target].label} has become unresponsive!`, 'error');
    addLog(`[MASTER] Detecting node failure via heartbeat timeout...`, 'warn');
    setTimeout(() => {
      addLog(`[MASTER] Redistributing ${NODES[target].label}'s workload to remaining nodes`, 'warn');
      const others = [1, 2, 3, 4, 5].filter(id => id !== target);
      others.forEach((id, i) => {
        spawnPacket(0, id, '#ff6b35', i * 200);
        setTimeout(() => {
          addLog(`[MASTER → ${NODES[id].label}] Assigned extra tasks from failed node`, 'info');
          setNodeStatus(prev => prev.map(n => n.id === id ? { ...n, load: Math.min(n.load + 20, 95) } : n));
        }, i * 200 + 300);
      });
      setTimeout(() => addLog('[MASTER] Recovery complete — system operating at reduced capacity', 'success'), 2000);
    }, 1500);
  }, [running, addLog, spawnPacket]);

  const recoverNode = useCallback(() => {
    if (failedNode === null) return;
    addLog(`[MASTER] Reconnecting ${NODES[failedNode].label}...`, 'info');
    setTimeout(() => {
      setNodeStatus(prev => prev.map(n => n.id === failedNode ? { ...n, status: 'idle', load: 0 } : n));
      setFailedNode(null);
      addLog(`[${NODES[failedNode].label}] Rejoin successful — sync complete`, 'success');
    }, 1200);
  }, [failedNode, addLog]);

  const resetAll = useCallback(() => {
    setNodeStatus(NODES.map(n => ({ ...n, load: 0, status: 'idle', tasks: 0 })));
    setPackets([]);
    setLogs([]);
    setRunning(false);
    setFailedNode(null);
    setPhase('idle');
  }, []);

  // Animate packet positions
  useEffect(() => {
    if (packets.length === 0) return;
    const interval = setInterval(() => {
      setPackets(prev =>
        prev.map(p => ({ ...p, t: Math.min(p.t + 0.025, 1) })).filter(p => p.t < 1)
      );
    }, 30);
    return () => clearInterval(interval);
  }, [packets.length]);

  const getNodeColor = (n) => {
    if (n.id === failedNode) return 'var(--red)';
    if (n.status === 'processing') return 'var(--orange)';
    if (n.status === 'done') return 'var(--green)';
    return n.type === 'master' ? 'var(--cyan)' : '#00ff88';
  };

  const W = 560, H = 340;

  return (
    <section id="distributed" style={{ background: 'var(--bg-primary)' }}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-tag">
            <Network size={12} />
            Section 03 · Distributed Systems
          </div>
          <h2 className="section-title">Distributed Network Processing</h2>
          <p className="section-subtitle">
            Multiple independent machines collaborate over a network, each processing its own portion of data. No shared memory — only message passing.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '32px' }}>
          {/* SVG Network */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="card" style={{ padding: '20px' }}>
              {/* Phase indicator */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                {['idle', 'distributing', 'processing', 'reducing', 'done'].map(p => (
                  <div key={p} style={{
                    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 600,
                    padding: '4px 10px', borderRadius: '20px',
                    background: phase === p ? 'var(--cyan-glow)' : 'transparent',
                    border: phase === p ? '1px solid rgba(0,212,255,0.4)' : '1px solid var(--border)',
                    color: phase === p ? 'var(--cyan)' : 'var(--text-dim)',
                    textTransform: 'uppercase', letterSpacing: '0.08em',
                    transition: 'all 0.3s ease',
                  }}>
                    {p}
                  </div>
                ))}
                <div style={{ marginLeft: 'auto' }}>
                  {phase === 'processing' && (
                    <span className="badge badge-orange">
                      <span className="pulse-dot" style={{ background: 'var(--orange)', boxShadow: '0 0 4px var(--orange)' }} />
                      MAP PHASE
                    </span>
                  )}
                  {phase === 'reducing' && (
                    <span className="badge badge-green">
                      <span className="pulse-dot" style={{ background: 'var(--green)', boxShadow: '0 0 4px var(--green)' }} />
                      REDUCE PHASE
                    </span>
                  )}
                </div>
              </div>

              <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                <defs>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                  <radialGradient id="nodeBg">
                    <stop offset="0%" stopColor="rgba(0,212,255,0.2)" />
                    <stop offset="100%" stopColor="rgba(0,212,255,0)" />
                  </radialGradient>
                </defs>

                {/* Edges */}
                {EDGES.map(([a, b], i) => {
                  const na = NODES[a], nb = NODES[b];
                  const ax = svgX(na.x), ay = svgY(na.y), bx = svgX(nb.x), by = svgY(nb.y);
                  return (
                    <line key={i} x1={ax} y1={ay} x2={bx} y2={by}
                      stroke="rgba(30,64,128,0.7)" strokeWidth="1" strokeDasharray="4 4"
                    />
                  );
                })}

                {/* Packets */}
                {packets.map(p => {
                  const src = NODES[p.srcId], dst = NODES[p.dstId];
                  const x = svgX(src.x) + (svgX(dst.x) - svgX(src.x)) * p.t;
                  const y = svgY(src.y) + (svgY(dst.y) - svgY(src.y)) * p.t;
                  return (
                    <g key={p.id}>
                      <circle cx={x} cy={y} r={5} fill={p.color} filter="url(#glow)" />
                      <circle cx={x} cy={y} r={9} fill={p.color} opacity={0.2} />
                    </g>
                  );
                })}

                {/* Nodes */}
                {nodeStatus.map(n => {
                  const cx = svgX(n.x), cy = svgY(n.y);
                  const col = getNodeColor(n);
                  const isFailed = n.id === failedNode;
                  const isProcessing = n.status === 'processing';

                  return (
                    <g key={n.id}>
                      {/* Glow ring */}
                      <circle cx={cx} cy={cy} r={n.type === 'master' ? 28 : 22}
                        fill={`${col}15`} stroke={`${col}30`} strokeWidth="1"
                      />
                      {/* Pulse ring for processing */}
                      {isProcessing && (
                        <circle cx={cx} cy={cy} r={20} fill="none"
                          stroke={col} strokeWidth="1" opacity="0.5"
                        >
                          <animate attributeName="r" values="20;32;20" dur="1.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.5;0;0.5" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                      )}
                      {/* Main circle */}
                      <circle cx={cx} cy={cy} r={n.type === 'master' ? 20 : 15}
                        fill={isFailed ? 'rgba(255,68,68,0.15)' : `${col}18`}
                        stroke={col} strokeWidth={n.type === 'master' ? 2 : 1.5}
                        filter="url(#glow)"
                      />
                      {/* Label */}
                      <text x={cx} y={cy - 1} textAnchor="middle" dominantBaseline="middle"
                        fill={col} fontFamily="JetBrains Mono" fontSize={n.type === 'master' ? 9 : 8} fontWeight={700}
                      >
                        {n.label.length > 6 ? n.label.slice(0, 6) : n.label}
                      </text>
                      {/* Load bar */}
                      {n.load > 0 && (
                        <g>
                          <rect x={cx - 14} y={cy + 18} width={28} height={4} rx={2}
                            fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.1)" strokeWidth={0.5}
                          />
                          <rect x={cx - 14} y={cy + 18} width={28 * n.load / 100} height={4} rx={2}
                            fill={n.load > 80 ? 'var(--red)' : n.load > 60 ? 'var(--orange)' : 'var(--green)'}
                          />
                        </g>
                      )}
                      {/* Status badge */}
                      <text x={cx} y={cy + 27} textAnchor="middle"
                        fill={isFailed ? 'var(--red)' : 'var(--text-dim)'}
                        fontFamily="JetBrains Mono" fontSize={7}
                      >
                        {isFailed ? 'FAILED' : n.tasks > 0 ? `${n.tasks} tasks` : n.status.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={runDistribution} disabled={running}>
                <Play size={14} />
                Distribute Tasks
              </button>
              <button className="btn btn-danger" onClick={simulateFailure} disabled={running}>
                <AlertTriangle size={14} />
                Fail Node
              </button>
              {failedNode !== null && (
                <button className="btn btn-success" onClick={recoverNode}>
                  <RefreshCw size={14} />
                  Recover Node
                </button>
              )}
              <button className="btn btn-secondary" onClick={resetAll} disabled={running}>
                <RefreshCw size={14} />
                Reset
              </button>
            </div>
          </div>

          {/* Right: Logs + concepts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Node status */}
            <div className="card">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '12px' }}>
                NODE STATUS
              </div>
              {nodeStatus.map(n => {
                const col = getNodeColor(n);
                const isFailed = n.id === failedNode;
                return (
                  <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: col, flexShrink: 0, boxShadow: `0 0 6px ${col}` }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-primary)', minWidth: '60px' }}>
                      {n.label}
                    </span>
                    <div className="progress-bar-track" style={{ flex: 1, height: '6px' }}>
                      <div className="progress-bar-fill" style={{
                        width: `${n.load}%`,
                        background: isFailed ? 'var(--red)' : n.load > 80 ? 'var(--orange)' : 'linear-gradient(90deg, var(--cyan), var(--green))',
                      }} />
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: col, minWidth: '30px', textAlign: 'right' }}>
                      {isFailed ? 'X' : `${n.load}%`}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* System log */}
            <div className="card" style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                <span>SYSTEM LOG</span>
                <span style={{ color: 'var(--text-dim)', fontSize: '10px' }}>{logs.length} entries</span>
              </div>
              <div
                ref={logRef}
                style={{
                  height: '220px', overflowY: 'auto',
                  fontFamily: 'var(--font-mono)', fontSize: '10px',
                  background: 'var(--bg-secondary)', borderRadius: '6px',
                  padding: '10px', border: '1px solid var(--border)',
                }}
              >
                {logs.length === 0 && (
                  <span style={{ color: 'var(--text-dim)' }}>$ Awaiting commands...<span className="animate-blink">_</span></span>
                )}
                {logs.map(l => (
                  <div key={l.id} style={{ marginBottom: '4px', lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--text-dim)' }}>[{l.time}] </span>
                    <span style={{ color: l.color }}>{l.msg}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* MapReduce concepts */}
            <div className="card">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 600, marginBottom: '12px' }}>
                🗺 MAPREDUCE PATTERN
              </div>
              {[
                { phase: 'Input', desc: 'Master splits dataset into chunks', color: 'var(--cyan)' },
                { phase: 'Map', desc: 'Each node processes its chunk independently', color: 'var(--yellow)' },
                { phase: 'Shuffle', desc: 'Intermediate results grouped by key', color: 'var(--orange)' },
                { phase: 'Reduce', desc: 'Results combined into final output', color: 'var(--green)' },
              ].map(({ phase, desc, color }) => (
                <div key={phase} style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700,
                    color, minWidth: '50px', paddingTop: '2px',
                  }}>{phase}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
