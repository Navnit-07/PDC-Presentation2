import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Cpu, Play, RotateCcw, Info } from 'lucide-react';

const CORE_OPTIONS = [1, 2, 4, 8];
const TASK_COUNT = 16;
const BASE_TIME = 4000;

const TASK_COLORS = [
  '#00d4ff', '#00ff88', '#7c3aed', '#ff6b35',
  '#ffd700', '#ff4444', '#00bcd4', '#e91e63',
];

function CoreBox({ coreId, tasks, progress, isActive }) {
  const color = isActive ? 'var(--cyan)' : 'var(--border)';

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: `1px solid ${isActive ? 'rgba(0,212,255,0.4)' : 'var(--border)'}`,
      borderRadius: '10px',
      padding: '12px',
      transition: 'all 0.3s ease',
      boxShadow: isActive ? '0 0 15px rgba(0,212,255,0.1)' : 'none',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Cpu size={12} color={color} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            CORE {coreId}
          </span>
        </div>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: '10px',
          color: isActive ? 'var(--green)' : 'var(--text-dim)',
        }}>
          {isActive ? `${Math.round(progress)}%` : 'IDLE'}
        </span>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-track" style={{ marginBottom: '8px' }}>
        <motion.div
          className="progress-bar-fill"
          style={{ background: 'linear-gradient(90deg, var(--cyan), var(--green))' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Task chips */}
      <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', minHeight: '20px' }}>
        <AnimatePresence>
          {tasks.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: t.done ? 0.4 : 1 }}
              exit={{ scale: 0, opacity: 0 }}
              style={{
                width: '14px', height: '14px',
                borderRadius: '3px',
                background: TASK_COLORS[t.id % TASK_COLORS.length],
                border: t.done ? '1px solid transparent' : '1px solid rgba(255,255,255,0.3)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {isActive && !t.done && (
                <motion.div
                  style={{
                    position: 'absolute', top: 0, left: '-100%',
                    width: '100%', height: '100%',
                    background: 'rgba(255,255,255,0.3)',
                  }}
                  animate={{ left: ['−100%', '100%'] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear', delay: i * 0.1 }}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
        borderRadius: '8px', padding: '10px 14px',
        fontFamily: 'var(--font-mono)', fontSize: '12px',
      }}>
        <div style={{ color: 'var(--cyan)', marginBottom: '4px' }}>{label} Core{label > 1 ? 's' : ''}</div>
        <div style={{ color: 'var(--green)' }}>Time: {payload[0].value}ms</div>
        <div style={{ color: 'var(--text-dim)', fontSize: '10px', marginTop: '2px' }}>
          Speedup: {(BASE_TIME / payload[0].value).toFixed(2)}x
        </div>
      </div>
    );
  }
  return null;
};

export default function ParallelDemo() {
  const [numCores, setNumCores] = useState(4);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [coreStates, setCoreStates] = useState([]);
  const [elapsed, setElapsed] = useState(null);
  const [chartData, setChartData] = useState([
    { cores: 1, time: BASE_TIME },
    { cores: 2, time: BASE_TIME / 1.8 },
    { cores: 4, time: BASE_TIME / 3.5 },
    { cores: 8, time: BASE_TIME / 6.2 },
  ]);
  const timerRef = useRef(null);
  const startRef = useRef(null);

  const reset = useCallback(() => {
    setRunning(false);
    setDone(false);
    setElapsed(null);
    setCoreStates([]);
    clearInterval(timerRef.current);
  }, []);

  useEffect(() => { reset(); }, [numCores, reset]);

  const runSimulation = () => {
    if (running) return;
    reset();

    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => ({ id: i, done: false }));
    const tasksPerCore = Math.ceil(TASK_COUNT / numCores);

    const initialCores = Array.from({ length: numCores }, (_, ci) => ({
      id: ci,
      tasks: tasks.slice(ci * tasksPerCore, (ci + 1) * tasksPerCore),
      progress: 0,
    }));

    setCoreStates(initialCores);
    setRunning(true);
    setDone(false);

    const simTime = BASE_TIME / (numCores * 0.85);
    startRef.current = performance.now();

    let prog = 0;
    timerRef.current = setInterval(() => {
      prog += 100 / (simTime / 50);
      if (prog >= 100) prog = 100;

      setCoreStates(prev =>
        prev.map(c => ({
          ...c,
          progress: prog,
          tasks: c.tasks.map(t => ({ ...t, done: prog > (((t.id % tasksPerCore) + 1) / tasksPerCore) * 100 })),
        }))
      );

      if (prog >= 100) {
        clearInterval(timerRef.current);
        const ms = Math.round(performance.now() - startRef.current);
        setElapsed(ms);
        setRunning(false);
        setDone(true);
        setChartData(prev => {
          const copy = [...prev];
          const idx = copy.findIndex(d => d.cores === numCores);
          if (idx !== -1) copy[idx] = { ...copy[idx], time: ms };
          return copy;
        });
      }
    }, 50);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const sliderValue = CORE_OPTIONS.indexOf(numCores);

  return (
    <section id="parallel" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-tag">
            <Cpu size={12} />
            Section 02 · Parallel Computing
          </div>
          <h2 className="section-title">Multi-Core Parallel Processing</h2>
          <p className="section-subtitle">
            Watch how a single machine splits work across multiple CPU cores simultaneously to reduce execution time.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' }}>
          {/* Left: Core visualization */}
          <div>
            {/* Controls */}
            <div className="card" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      CPU Cores: <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>{numCores}</span>
                    </span>
                    <div className="tooltip-wrapper">
                      <Info size={14} color="var(--text-dim)" />
                      <div className="tooltip-text">
                        More cores = tasks split into more parallel workers. Real CPUs work the same way — each core runs independently.
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)' }}>1</span>
                    <input
                      type="range" min="0" max="3" step="1"
                      value={sliderValue}
                      onChange={e => setNumCores(CORE_OPTIONS[+e.target.value])}
                      style={{ flex: 1 }}
                      disabled={running}
                    />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)' }}>8</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                    {CORE_OPTIONS.map(c => (
                      <button
                        key={c}
                        onClick={() => !running && setNumCores(c)}
                        disabled={running}
                        style={{
                          fontFamily: 'var(--font-mono)', fontSize: '11px',
                          padding: '4px 10px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                          background: numCores === c ? 'var(--cyan-glow)' : 'transparent',
                          color: numCores === c ? 'var(--cyan)' : 'var(--text-dim)',
                          border: numCores === c ? '1px solid rgba(0,212,255,0.4)' : '1px solid transparent',
                        }}
                      >{c}</button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-primary" onClick={runSimulation} disabled={running}>
                    <Play size={14} />
                    {running ? 'Running...' : 'Run Task'}
                  </button>
                  <button className="btn btn-secondary" onClick={reset} disabled={running}>
                    <RotateCcw size={14} />
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Task queue */}
            <div className="card" style={{ marginBottom: '20px' }}>
              <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  TASK QUEUE ({TASK_COUNT} tasks · Array Sum Chunks)
                </span>
              </div>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {Array.from({ length: TASK_COUNT }, (_, i) => {
                  const coreIdx = Math.floor(i / Math.ceil(TASK_COUNT / numCores));
                  const assigned = coreStates.length > 0;
                  const taskInCore = coreStates[coreIdx]?.tasks?.find(t => t.id === i);
                  const isDone = taskInCore?.done;
                  return (
                    <motion.div
                      key={i}
                      animate={{
                        scale: running && !isDone ? [1, 1.05, 1] : 1,
                        opacity: isDone ? 0.35 : 1,
                      }}
                      transition={{ duration: 0.5, repeat: running && !isDone ? Infinity : 0, delay: i * 0.05 }}
                      style={{
                        width: '36px', height: '28px',
                        borderRadius: '5px',
                        background: TASK_COLORS[i % TASK_COLORS.length],
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, color: 'rgba(0,0,0,0.7)',
                        border: isDone ? 'none' : '1px solid rgba(255,255,255,0.2)',
                        cursor: 'default',
                      }}
                      title={`Task T${i} → Core ${coreIdx}`}
                    >
                      T{i}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* CPU Cores grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: numCores <= 2 ? `repeat(${numCores}, 1fr)` : 'repeat(4, 1fr)',
              gap: '12px',
            }}>
              <AnimatePresence>
                {coreStates.length > 0
                  ? coreStates.map(c => (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: c.id * 0.05 }}
                    >
                      <CoreBox
                        coreId={c.id}
                        tasks={c.tasks}
                        progress={c.progress}
                        isActive={running || done}
                      />
                    </motion.div>
                  ))
                  : Array.from({ length: numCores }, (_, i) => (
                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                      <CoreBox coreId={i} tasks={[]} progress={0} isActive={false} />
                    </motion.div>
                  ))
                }
              </AnimatePresence>
            </div>

            {/* Result */}
            <AnimatePresence>
              {done && elapsed && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="card"
                  style={{
                    marginTop: '20px',
                    borderColor: 'rgba(0,255,136,0.3)',
                    background: 'rgba(0,255,136,0.05)',
                    display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', marginBottom: '4px' }}>SIMULATION COMPLETE</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 700, color: 'var(--green)' }}>
                      {elapsed} <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>ms</span>
                    </div>
                  </div>
                  <div style={{ height: '40px', width: '1px', background: 'var(--border)' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', marginBottom: '4px' }}>SPEEDUP vs 1 CORE</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 700, color: 'var(--cyan)' }}>
                      {numCores === 1 ? '1.00' : (BASE_TIME / elapsed).toFixed(2)}
                      <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>x</span>
                    </div>
                  </div>
                  <div style={{ height: '40px', width: '1px', background: 'var(--border)' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', marginBottom: '4px' }}>CORES USED</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 700, color: 'var(--purple)' }}>
                      {numCores} <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>cores</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Chart + explanation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Performance chart */}
            <div className="card">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px' }}>
                ⚡ PERFORMANCE vs CORE COUNT
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,64,128,0.4)" />
                  <XAxis
                    dataKey="cores"
                    tick={{ fill: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 11 }}
                    label={{ value: 'Cores', position: 'insideBottom', offset: -2, fill: 'var(--text-dim)', fontSize: 11 }}
                  />
                  <YAxis
                    tick={{ fill: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 11 }}
                    label={{ value: 'ms', angle: -90, position: 'insideLeft', fill: 'var(--text-dim)', fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="time" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00d4ff" />
                      <stop offset="100%" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', textAlign: 'center', marginTop: '8px' }}>
                Lower = Faster · Run each config to update bars
              </div>
            </div>

            {/* Amdahl's Law */}
            <div className="card">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 600, marginBottom: '12px' }}>
                📐 AMDAHL'S LAW
              </div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontSize: '16px',
                color: 'var(--text-primary)', textAlign: 'center',
                padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px',
                marginBottom: '12px', border: '1px solid var(--border)',
              }}>
                S(n) = 1 / (1 - P + P/n)
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <div>• <strong style={{ color: 'var(--text-primary)' }}>P</strong> = parallelizable fraction of the program</div>
                <div>• <strong style={{ color: 'var(--text-primary)' }}>n</strong> = number of processors</div>
                <div>• Even with ∞ cores, speedup is limited by the serial portion</div>
              </div>
            </div>

            {/* Key concepts */}
            <div className="card">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 600, marginBottom: '12px' }}>
                🧠 KEY CONCEPTS
              </div>
              {[
                { label: 'Thread', desc: 'Lightweight execution unit within a process', color: 'var(--cyan)' },
                { label: 'Shared Memory', desc: 'All cores access the same RAM directly', color: 'var(--green)' },
                { label: 'Data Parallelism', desc: 'Same operation on different data chunks', color: 'var(--purple)' },
                { label: 'Race Condition', desc: 'Bug when threads access shared data unsafely', color: 'var(--red)' },
              ].map(({ label, desc, color }) => (
                <div key={label} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' }}>
                  <div style={{ width: '3px', minWidth: '3px', height: '36px', background: color, borderRadius: '2px', marginTop: '2px' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color }}>{label}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
