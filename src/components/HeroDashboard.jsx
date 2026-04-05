import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, HardDrive, Zap, Activity, ChevronDown, Terminal } from 'lucide-react';

function AnimatedCanvas() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const NODES = 40;
    const nodes = Array.from({ length: NODES }, (_, i) => ({
      id: i,
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 3 + 1.5,
      type: i % 5 === 0 ? 'hub' : 'node',
    }));

    const packets = [];
    let tick = 0;

    const spawnPacket = () => {
      const src = nodes[Math.floor(Math.random() * NODES)];
      const dst = nodes[Math.floor(Math.random() * NODES)];
      if (src.id === dst.id) return;
      packets.push({ src, dst, t: 0, speed: 0.008 + Math.random() * 0.006, color: Math.random() > 0.5 ? '#00d4ff' : '#00ff88' });
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tick++;

      // Move nodes
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });

      // Draw connections
      for (let i = 0; i < NODES; i++) {
        for (let j = i + 1; j < NODES; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.25;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        const isHub = n.type === 'hub';
        ctx.beginPath();
        ctx.arc(n.x, n.y, isHub ? n.r * 1.8 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = isHub ? 'rgba(124, 58, 237, 0.9)' : 'rgba(0, 212, 255, 0.8)';
        ctx.fill();
        if (isHub) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 3, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(124, 58, 237, 0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // Spawn & draw packets
      if (tick % 30 === 0) spawnPacket();

      packets.forEach((p, i) => {
        p.t += p.speed;
        if (p.t >= 1) { packets.splice(i, 1); return; }
        const x = p.src.x + (p.dst.x - p.src.x) * p.t;
        const y = p.src.y + (p.dst.y - p.src.y) * p.t;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace(')', ', 0.3)').replace('rgb', 'rgba');
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.6 }}
    />
  );
}

function StatCard({ icon: Icon, label, value, unit, color, subtext }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'rgba(13, 20, 40, 0.85)',
        border: `1px solid ${color}33`,
        borderRadius: '12px',
        padding: '16px 20px',
        backdropFilter: 'blur(12px)',
        minWidth: '160px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <Icon size={14} color={color} />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          {label}
        </span>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 700, color, lineHeight: 1 }}>
        {value}
        <span style={{ fontSize: '13px', fontWeight: 400, marginLeft: '4px', color: 'var(--text-secondary)' }}>{unit}</span>
      </div>
      {subtext && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', marginTop: '4px' }}>
          {subtext}
        </div>
      )}
    </motion.div>
  );
}

export default function HeroDashboard() {
  const [cpuUsage, setCpuUsage] = useState(0);
  const [memUsage, setMemUsage] = useState(0);
  const [processCount, setProcessCount] = useState(0);
  const [started, setStarted] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  const cores = navigator.hardwareConcurrency || 4;

  useEffect(() => {
    // Simulate live metrics
    const simulate = () => {
      setCpuUsage(Math.floor(20 + Math.random() * 45));
      setMemUsage(Math.floor(45 + Math.random() * 30));
      setProcessCount(Math.floor(180 + Math.random() * 60));
    };
    simulate();
    const interval = setInterval(simulate, 2000);

    const clockInterval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);

    return () => { clearInterval(interval); clearInterval(clockInterval); };
  }, []);

  const scrollToParallel = () => {
    setStarted(true);
    document.getElementById('parallel')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,100,200,0.15) 0%, transparent 70%)',
        paddingTop: '80px',
      }}
    >
      <AnimatedCanvas />

      {/* Scan line effect */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,212,255,0.015) 2px, rgba(0,212,255,0.015) 4px)',
        pointerEvents: 'none',
      }} />

      {/* Top status bar */}
      <div style={{
        position: 'absolute', top: '80px', left: 0, right: 0,
        padding: '8px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid rgba(30,64,128,0.3)',
        background: 'rgba(5,8,16,0.5)',
        backdropFilter: 'blur(10px)',
      }}>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)' }}>
            SYS/MONITOR/V2
          </span>
          <span className="badge badge-green">
            <span className="pulse-dot" style={{ background: 'var(--green)', boxShadow: '0 0 4px var(--green)' }} />
            ALL SYSTEMS OPERATIONAL
          </span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)' }}>
          {currentTime} UTC+05:30
        </div>
      </div>

      {/* Main content */}
      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 24px', maxWidth: '900px' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: '20px' }}
        >
          <span className="badge badge-cyan">
            <Terminal size={11} />
            CSE3009 · Parallel & Distributed Computing
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          style={{
            fontSize: 'clamp(32px, 5.5vw, 72px)',
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: '20px',
            background: 'linear-gradient(135deg, #ffffff 30%, #00d4ff 70%, #7c3aed 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Parallel vs Distributed
          <br />
          <span style={{
            background: 'linear-gradient(135deg, #00d4ff, #00ff88)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Systems — Live Demo
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{ color: 'var(--text-secondary)', fontSize: '18px', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}
        >
          An interactive engineering dashboard demonstrating real-world concepts
          of computation, concurrency, and distributed data processing.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <button className="btn btn-primary" onClick={scrollToParallel} style={{ fontSize: '15px', padding: '14px 32px' }}>
            <Zap size={17} />
            Start Simulation
          </button>
          <button className="btn btn-secondary" onClick={() => document.getElementById('experiment')?.scrollIntoView({ behavior: 'smooth' })}>
            <Activity size={15} />
            Run Experiment
          </button>
        </motion.div>
      </div>

      {/* Live stats */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 0.6 }}
        style={{
          position: 'relative', zIndex: 2,
          display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center',
          marginTop: '60px',
        }}
      >
        <StatCard
          icon={Cpu} label="CPU Cores" value={cores} unit="cores"
          color="var(--cyan)" subtext={`hardware concurrency`}
        />
        <StatCard
          icon={Activity} label="CPU Load" value={cpuUsage} unit="%"
          color="var(--green)" subtext="simulated · browser est."
        />
        <StatCard
          icon={HardDrive} label="Mem Usage" value={memUsage} unit="%"
          color="var(--purple)" subtext="simulated"
        />
        <StatCard
          icon={Zap} label="Processes" value={processCount} unit=""
          color="var(--orange)" subtext="active system processes"
        />
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{
          position: 'absolute', bottom: '32px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
          color: 'var(--text-dim)', cursor: 'pointer',
        }}
        onClick={scrollToParallel}
      >
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' }}>Scroll to explore</span>
        <ChevronDown size={18} />
      </motion.div>
    </section>
  );
}
