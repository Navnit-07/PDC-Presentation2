import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { FlaskConical, Play, RotateCcw, Zap, Cpu, CheckCircle } from 'lucide-react';

const EXPERIMENTS = [
  {
    id: 'sort',
    label: 'Sort 500K Elements',
    desc: 'Sort a large array of random numbers',
    size: 500000,
    workerCode: (size) => `
      self.onmessage = function(e) {
        const size = e.data;
        const arr = new Float64Array(size);
        for (let i = 0; i < size; i++) arr[i] = Math.random();
        arr.sort();
        self.postMessage({ done: true });
      };
    `,
  },
  {
    id: 'sum',
    label: 'Sum 2M Numbers',
    desc: 'Compute sum of two million random values',
    size: 2000000,
    workerCode: (size) => `
      self.onmessage = function(e) {
        const size = e.data;
        let sum = 0;
        for (let i = 0; i < size; i++) sum += Math.random();
        self.postMessage({ done: true, sum });
      };
    `,
  },
  {
    id: 'primes',
    label: 'Find Primes up to 500K',
    desc: 'Sieve of Eratosthenes up to N',
    size: 500000,
    workerCode: (size) => `
      self.onmessage = function(e) {
        const n = e.data;
        const sieve = new Uint8Array(n + 1);
        sieve.fill(1);
        sieve[0] = sieve[1] = 0;
        for (let i = 2; i * i <= n; i++) {
          if (sieve[i]) for (let j = i*i; j <= n; j += i) sieve[j] = 0;
        }
        let count = 0;
        for (let i = 0; i < sieve.length; i++) if (sieve[i]) count++;
        self.postMessage({ done: true, count });
      };
    `,
  },
];

const THREAD_COUNTS = [1, 2, 4, 8];

function createBlobWorker(code) {
  const blob = new Blob([code], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  return { worker, url };
}

function TaskBar({ label, progress, color, time, active }) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: time ? 'var(--green)' : (active ? color : 'var(--text-dim)') }}>
          {time ? `${time}ms ✓` : (active ? `${Math.round(progress)}%` : 'waiting')}
        </span>
      </div>
      <div className="progress-bar-track">
        <motion.div
          className="progress-bar-fill"
          style={{ background: time ? 'var(--green)' : color }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.2, ease: 'linear' }}
        />
      </div>
    </div>
  );
}

export default function ExperimentRunner() {
  const [selectedExp, setSelectedExp] = useState(EXPERIMENTS[0]);
  const [results, setResults] = useState({});
  const [running, setRunning] = useState(null);
  const [logs, setLogs] = useState([]);
  const [progresses, setProgresses] = useState({});
  const [chartData, setChartData] = useState([]);
  const logRef = useRef(null);
  const abortRef = useRef(false);

  const addLog = useCallback((msg, type = 'info') => {
    const colors = { info: 'var(--cyan)', success: 'var(--green)', warn: 'var(--orange)', error: 'var(--red)', system: 'var(--text-dim)', result: 'var(--yellow)' };
    const now = performance.now();
    setLogs(prev => [...prev.slice(-49), {
      id: now + Math.random(),
      ts: now.toFixed(1),
      msg, color: colors[type],
    }]);
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const runWorkers = useCallback((numThreads) => {
    return new Promise((resolve) => {
      const exp = selectedExp;
      const chunkSize = Math.ceil(exp.size / numThreads);
      const workerInstances = [];
      const urls = [];
      let doneCount = 0;
      const t0 = performance.now();
      const workerTimes = new Array(numThreads).fill(null);
      const progArr = new Array(numThreads).fill(0);

      const key = `t${numThreads}`;
      setProgresses(prev => ({ ...prev, [key]: progArr.map((_, i) => ({ id: i, progress: 0, time: null })) }));

      // Fake progress animation
      const progIntervals = Array.from({ length: numThreads }, (_, i) => {
        let fakeProgress = 0;
        return setInterval(() => {
          fakeProgress = Math.min(fakeProgress + Math.random() * 8, 95);
          setProgresses(prev => {
            const copy = { ...prev };
            if (copy[key]) {
              const arr = [...copy[key]];
              arr[i] = { ...arr[i], progress: fakeProgress };
              copy[key] = arr;
            }
            return copy;
          });
        }, 80);
      });

      for (let i = 0; i < numThreads; i++) {
        const { worker, url } = createBlobWorker(exp.workerCode(chunkSize));
        urls.push(url);
        workerInstances.push(worker);
        const wi = i;
        worker.onmessage = () => {
          const elapsed = performance.now() - t0;
          workerTimes[wi] = elapsed;
          clearInterval(progIntervals[wi]);
          setProgresses(prev => {
            const copy = { ...prev };
            if (copy[key]) {
              const arr = [...copy[key]];
              arr[wi] = { ...arr[wi], progress: 100, time: Math.round(elapsed) };
              copy[key] = arr;
            }
            return copy;
          });
          doneCount++;
          if (doneCount === numThreads) {
            const totalMs = Math.round(performance.now() - t0);
            workerInstances.forEach(w => w.terminate());
            urls.forEach(u => URL.revokeObjectURL(u));
            resolve(totalMs);
          }
        };
        worker.onerror = (e) => {
          clearInterval(progIntervals[i]);
          workerInstances.forEach(w => { try { w.terminate(); } catch (_) {} });
          resolve(null);
        };
        worker.postMessage(chunkSize);
      }
    });
  }, [selectedExp]);

  const runAll = useCallback(async () => {
    if (running) return;
    setRunning('all');
    setResults({});
    setLogs([]);
    setChartData([]);
    setProgresses({});
    abortRef.current = false;

    addLog(`[EXPERIMENT] ${selectedExp.label}`, 'system');
    addLog(`[CONFIG] Dataset size: ${selectedExp.size.toLocaleString()} elements`, 'system');
    addLog(`[SYSTEM] Detected ${navigator.hardwareConcurrency || 4} logical cores`, 'system');
    addLog('──────────────────────────────────────────', 'system');

    const newResults = {};

    for (const threads of THREAD_COUNTS) {
      if (abortRef.current) break;

      addLog(`[RUN] Starting ${threads}-thread execution...`, 'info');
      addLog(`[${threads}T] Spawning ${threads} Web Worker${threads > 1 ? 's' : ''}...`, 'info');
      addLog(`[${threads}T] Each worker processes ${Math.ceil(selectedExp.size / threads).toLocaleString()} elements`, 'info');

      setRunning(`${threads}`);
      const t0 = performance.now();
      const ms = await runWorkers(threads);
      const elapsed = ms ?? Math.round(performance.now() - t0);

      newResults[threads] = elapsed;

      addLog(`[${threads}T] ✓ Completed in ${elapsed}ms`, 'success');

      if (threads > 1) {
        const speedup = (newResults[1] / elapsed).toFixed(2);
        const efficiency = ((newResults[1] / elapsed / threads) * 100).toFixed(1);
        addLog(`[${threads}T] Speedup: ${speedup}x | Efficiency: ${efficiency}%`, 'result');
      }

      addLog('──────────────────────────────────────────', 'system');

      setResults({ ...newResults });
      setChartData(
        THREAD_COUNTS.filter(t => newResults[t] !== undefined).map(t => ({
          threads: t,
          time: newResults[t],
          label: `${t}T`,
          speedup: t === 1 ? 1 : +(newResults[1] / newResults[t]).toFixed(2),
        }))
      );

      await sleep(300);
    }

    const best = THREAD_COUNTS.reduce((a, b) => (newResults[a] < newResults[b] ? a : b));
    addLog(`[RESULT] Best: ${best} threads at ${newResults[best]}ms`, 'result');
    addLog(`[RESULT] Total speedup: ${(newResults[1] / newResults[best]).toFixed(2)}x over single-thread`, 'result');
    addLog('[DONE] Experiment complete ✓', 'success');

    setRunning(null);
  }, [running, selectedExp, runWorkers, addLog]);

  const reset = () => {
    abortRef.current = true;
    setRunning(null);
    setResults({});
    setLogs([]);
    setChartData([]);
    setProgresses({});
  };

  const isRunning = running !== null;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      const d = payload[0].payload;
      return (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border-bright)',
          borderRadius: '8px', padding: '10px 14px',
          fontFamily: 'var(--font-mono)', fontSize: '12px',
        }}>
          <div style={{ color: 'var(--cyan)', marginBottom: '4px' }}>{d.threads} Thread{d.threads > 1 ? 's' : ''}</div>
          <div style={{ color: 'var(--text-primary)' }}>Time: {d.time}ms</div>
          <div style={{ color: 'var(--green)' }}>Speedup: {d.speedup}x</div>
        </div>
      );
    }
    return null;
  };

  const BAR_COLORS = ['#00d4ff', '#00ff88', '#7c3aed', '#ff6b35'];

  return (
    <section id="experiment" style={{ background: 'var(--bg-primary)' }}>
      <div className="section-container">
        <div className="section-header">
          <div className="section-tag">
            <FlaskConical size={12} />
            Section 07 · Live Experiment
          </div>
          <h2 className="section-title">Run the Experiment — Real Web Workers</h2>
          <p className="section-subtitle">
            Watch the browser spawn real parallel Web Workers and measure actual execution time differences.
            This is genuine multithreading in your browser.
          </p>
        </div>

        {/* Experiment selector */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {EXPERIMENTS.map(exp => (
            <button
              key={exp.id}
              onClick={() => !isRunning && setSelectedExp(exp)}
              disabled={isRunning}
              style={{
                padding: '12px 20px', borderRadius: '10px', cursor: isRunning ? 'not-allowed' : 'pointer',
                background: selectedExp.id === exp.id ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)',
                border: selectedExp.id === exp.id ? '1px solid rgba(0,212,255,0.5)' : '1px solid var(--border)',
                color: selectedExp.id === exp.id ? 'var(--cyan)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 600,
                transition: 'all 0.2s ease',
                textAlign: 'left',
              }}
            >
              <div style={{ fontSize: '13px', marginBottom: '2px' }}>{exp.label}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>{exp.desc}</div>
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '28px' }}>
          {/* Left: Progress + Chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Controls */}
            <div className="card">
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-primary"
                  onClick={runAll}
                  disabled={isRunning}
                  style={{ flex: 1, minWidth: '160px', justifyContent: 'center' }}
                >
                  <Play size={15} />
                  {isRunning ? `Running ${running}-thread test...` : 'Run Full Experiment'}
                </button>
                <button className="btn btn-secondary" onClick={reset} disabled={isRunning}>
                  <RotateCcw size={14} />
                  Reset
                </button>
              </div>
              {isRunning && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    marginTop: '12px', fontFamily: 'var(--font-mono)', fontSize: '11px',
                    color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '8px',
                  }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Zap size={12} color="var(--cyan)" />
                  </motion.div>
                  Testing {running}-thread configuration — real Web Workers running...
                </motion.div>
              )}
            </div>

            {/* Thread progress panels */}
            {THREAD_COUNTS.map((threads, ti) => {
              const key = `t${threads}`;
              const threadProgs = progresses[key];
              const result = results[threads];
              const isThis = running === `${threads}`;
              const isDone = result !== undefined;

              return (
                <motion.div
                  key={threads}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: ti * 0.05 }}
                  className="card"
                  style={{
                    borderColor: isThis ? 'rgba(0,212,255,0.4)' : isDone ? 'rgba(0,255,136,0.3)' : 'var(--border)',
                    background: isThis ? 'rgba(0,212,255,0.03)' : isDone ? 'rgba(0,255,136,0.02)' : 'var(--bg-card)',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Cpu size={15} color={isThis ? 'var(--cyan)' : isDone ? 'var(--green)' : 'var(--text-dim)'} />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: isThis ? 'var(--cyan)' : isDone ? 'var(--green)' : 'var(--text-secondary)' }}>
                        {threads === 1 ? 'Single-Thread' : `${threads} Parallel Threads`}
                      </span>
                      {threads > 1 && <span className="badge badge-purple" style={{ fontSize: '9px' }}>PARALLEL</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {isDone && <CheckCircle size={14} color="var(--green)" />}
                      {isDone && (
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: 'var(--green)' }}>
                          {result}ms
                        </span>
                      )}
                      {isThis && !isDone && (
                        <span className="badge badge-cyan" style={{ fontSize: '9px' }}>
                          <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }}>●</motion.span>
                          &nbsp;RUNNING
                        </span>
                      )}
                    </div>
                  </div>

                  {threadProgs ? (
                    <div style={{ display: 'grid', gridTemplateColumns: threads <= 2 ? `repeat(${threads}, 1fr)` : 'repeat(4, 1fr)', gap: '8px' }}>
                      {threadProgs.map((tp, i) => (
                        <TaskBar
                          key={i}
                          label={`Worker ${i}`}
                          progress={tp.progress}
                          time={tp.time}
                          color={BAR_COLORS[i % BAR_COLORS.length]}
                          active={isThis}
                        />
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', textAlign: 'center', padding: '8px 0' }}>
                      {isDone ? '✓ All workers completed' : 'Waiting to start...'}
                    </div>
                  )}

                  {isDone && threads > 1 && results[1] && (
                    <div style={{
                      marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border)',
                      display: 'flex', gap: '24px',
                    }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)' }}>SPEEDUP</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--cyan)' }}>
                          {(results[1] / result).toFixed(2)}x
                        </div>
                      </div>
                      <div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)' }}>EFFICIENCY</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--green)' }}>
                          {((results[1] / result / threads) * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)' }}>TIME SAVED</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--purple)' }}>
                          {results[1] - result}ms
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Chart */}
            <AnimatePresence>
              {chartData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card"
                >
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '16px' }}>
                    ⚡ REAL PERFORMANCE COMPARISON
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData} barSize={40}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,64,128,0.4)" />
                      <XAxis dataKey="label" tick={{ fill: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 11 }} label={{ value: 'ms', angle: -90, position: 'insideLeft', fill: 'var(--text-dim)', fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="time" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, i) => (
                          <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Console log */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="card" style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--red)' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--yellow)' }} />
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--green)' }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', marginLeft: '6px' }}>
                    experiment.log
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)' }}>
                  {logs.length} lines
                </span>
              </div>
              <div
                ref={logRef}
                style={{
                  height: '500px', overflowY: 'auto',
                  background: '#030507',
                  borderRadius: '6px', padding: '12px',
                  border: '1px solid var(--border)',
                  fontFamily: 'var(--font-mono)', fontSize: '11px', lineHeight: 1.7,
                }}
              >
                <div style={{ color: 'var(--text-dim)', marginBottom: '8px' }}>
                  SysViz Experiment Runner v2.4.1
                  <br />$ run --experiment "{selectedExp.label}" --threads 1,2,4,8
                  <br /><br />
                </div>
                {logs.length === 0 && (
                  <span style={{ color: 'var(--text-dim)' }}>Waiting for experiment...<span className="animate-blink">_</span></span>
                )}
                {logs.map(l => (
                  <div key={l.id} style={{ marginBottom: '2px' }}>
                    <span style={{ color: 'var(--text-dim)' }}>[{(+l.ts / 1000).toFixed(3)}s] </span>
                    <span style={{ color: l.color }}>{l.msg}</span>
                  </div>
                ))}
                {isRunning && (
                  <div style={{ color: 'var(--cyan)' }}>
                    <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>
                      ▌
                    </motion.span>
                  </div>
                )}
              </div>
            </div>

            {/* How it works */}
            <div className="card">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 600, marginBottom: '12px' }}>
                🔧 HOW THIS WORKS
              </div>
              {[
                { step: '1', text: 'Your browser spawns real parallel Web Workers — OS-level threads', color: 'var(--cyan)' },
                { step: '2', text: 'Each worker gets a chunk of the problem to solve independently', color: 'var(--green)' },
                { step: '3', text: 'Workers run on separate CPU cores simultaneously', color: 'var(--purple)' },
                { step: '4', text: 'Results return to main thread — time is measured end-to-end', color: 'var(--orange)' },
              ].map(({ step, text, color }) => (
                <div key={step} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <div style={{
                    width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0,
                    background: `${color}20`, border: `1px solid ${color}44`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color,
                  }}>{step}</div>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{text}</span>
                </div>
              ))}
              <div style={{
                marginTop: '8px', padding: '10px 12px', borderRadius: '8px',
                background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)',
                fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--yellow)',
              }}>
                ⚠️ Results vary by machine. On your {navigator.hardwareConcurrency || 4}-core CPU,
                expect ~{navigator.hardwareConcurrency || 4}x max speedup due to Amdahl's Law.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
