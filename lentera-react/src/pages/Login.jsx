import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../assets/css/login.css';

/* ── Atom data for floating background ── */
const ATOMS = [
  { x: 15, y: 20, size: 6, color: '#4361ee', delay: 0 },
  { x: 75, y: 15, size: 4, color: '#42a5f5', delay: 0.5 },
  { x: 85, y: 70, size: 5, color: '#7c4dff', delay: 1 },
  { x: 25, y: 80, size: 3, color: '#fea619', delay: 1.5 },
  { x: 50, y: 45, size: 4, color: '#ef5350', delay: 2 },
  { x: 10, y: 55, size: 3, color: '#26c6da', delay: 0.8 },
  { x: 90, y: 40, size: 5, color: '#ab47bc', delay: 1.2 },
  { x: 40, y: 10, size: 3, color: '#66bb6a', delay: 1.8 },
  { x: 60, y: 85, size: 4, color: '#ff7043', delay: 0.3 },
  { x: 35, y: 60, size: 3, color: '#5c6bc0', delay: 2.2 },
];

/* ── Orbiting electron component ── */
function ElectronOrbit({ radius, duration, color, delay }) {
  return (
    <div className="lg-orbit" style={{
      width: radius * 2, height: radius * 2,
      animationDuration: `${duration}s`,
      animationDelay: `${delay}s`,
    }}>
      <div className="lg-electron" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { sesi, masukSiswa, masukGuru } = useAuth();
  const [tab, setTab] = useState('siswa');
  const [nama, setNama] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [switching, setSwitching] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (sesi) navigate('/beranda', { replace: true });
  }, [sesi, navigate]);

  // Entrance animation trigger
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Particle network canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    const pts = [];
    let mouse = { x: -999, y: -999 };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 80; i++) {
      pts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.5 + 0.8,
        dx: (Math.random() - 0.5) * 0.5,
        dy: (Math.random() - 0.5) * 0.5,
        o: Math.random() * 0.4 + 0.15,
        baseX: 0, baseY: 0,
      });
      pts[i].baseX = pts[i].x;
      pts[i].baseY = pts[i].y;
    }

    function handleMove(e) {
      mouse = { x: e.clientX, y: e.clientY };
    }
    window.addEventListener('mousemove', handleMove);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const CONNECT_DIST = 150;
      const MOUSE_RADIUS = 180;
      const MOUSE_FORCE = 4;

      // draw connections between particles
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECT_DIST) {
            const alpha = 0.08 * (1 - dist / CONNECT_DIST);
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(67,97,238,${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // draw connections from mouse to nearby particles
      for (const p of pts) {
        const mx = p.x - mouse.x;
        const my = p.y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < MOUSE_RADIUS) {
          const alpha = 0.15 * (1 - md / MOUSE_RADIUS);
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(67,97,238,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      for (const p of pts) {
        // mouse repulsion
        const mx = p.x - mouse.x;
        const my = p.y - mouse.y;
        const md = Math.sqrt(mx * mx + my * my);
        if (md < MOUSE_RADIUS && md > 0) {
          const force = (1 - md / MOUSE_RADIUS) * MOUSE_FORCE;
          p.x += (mx / md) * force;
          p.y += (my / md) * force;
        }

        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(67,97,238,${p.o})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
    };
  }, []);

  const switchTab = useCallback((t) => {
    if (t === tab) return;
    setSwitching(true);
    setTimeout(() => {
      setTab(t);
      setError('');
      setSwitching(false);
    }, 200);
  }, [tab]);

  async function handleSiswa(e) {
    e.preventDefault();
    if (nama.trim().length < 3) { setError('Nama minimal 3 huruf'); return; }
    setLoading(true);
    await masukSiswa(nama.trim());
    navigate('/beranda', { replace: true });
  }

  async function handleGuru(e) {
    e.preventDefault();
    setLoading(true);
    const s = await masukGuru(password);
    if (!s) { setError('Password salah'); setLoading(false); return; }
    navigate('/beranda', { replace: true });
  }

  return (
    <div className={`lg-wrap${mounted ? ' lg-entered' : ''}`}>
      <canvas ref={canvasRef} className="lg-partikel" aria-hidden="true" />

      {/* Floating atoms */}
      <div className="lg-atoms" aria-hidden="true">
        {ATOMS.map((a, i) => (
          <div key={i} className="lg-atom" style={{
            left: `${a.x}%`, top: `${a.y}%`,
            width: a.size * 2, height: a.size * 2,
            background: a.color,
            boxShadow: `0 0 ${a.size * 3}px ${a.color}60`,
            animationDelay: `${a.delay}s`,
          }} />
        ))}
      </div>

      {/* Gradient orbs */}
      <div className="lg-orb lg-orb-1" aria-hidden="true" />
      <div className="lg-orb lg-orb-2" aria-hidden="true" />
      <div className="lg-orb lg-orb-3" aria-hidden="true" />

      <div className="lg-card">
        {/* Nucleus header */}
        <div className="lg-nucleus">
          <div className="lg-nucleus-glow" aria-hidden="true" />
          <div className="lg-orbits" aria-hidden="true">
            <ElectronOrbit radius={58} duration={4} color="#4361ee" delay={0} />
            <ElectronOrbit radius={78} duration={6} color="#42a5f5" delay={1} />
            <ElectronOrbit radius={96} duration={8} color="#7c4dff" delay={2} />
          </div>
          <div className="lg-logo-wrap">
            <span className="material-symbols-outlined lg-logo-icon">science</span>
          </div>
          <h1 className="lg-judul">LentERA</h1>
          <p className="lg-subjudul">Media Pembelajaran Interaktif</p>
        </div>

        {/* Form body */}
        <div className="lg-body">
          <div className="lg-tabs">
            <button
              className={`lg-tab${tab === 'siswa' ? ' aktif' : ''}`}
              onClick={() => switchTab('siswa')}
            >
              <span className="material-symbols-outlined">school</span> Siswa
            </button>
            <button
              className={`lg-tab${tab === 'guru' ? ' aktif' : ''}`}
              onClick={() => switchTab('guru')}
            >
              <span className="material-symbols-outlined">person</span> Guru
            </button>
            <div className="lg-tab-slider" style={{
              transform: tab === 'guru' ? 'translateX(100%)' : 'translateX(0)',
            }} />
          </div>

          <div className={`lg-form-wrap${switching ? ' lg-switching' : ''}`}>
            {tab === 'siswa' ? (
              <form onSubmit={handleSiswa} className="lg-form" key="siswa">
                <div className="lg-field">
                  <span className="material-symbols-outlined lg-field-icon">badge</span>
                  <input
                    type="text" className="lg-input" id="nama" value={nama}
                    onChange={e => { setNama(e.target.value); setError(''); }}
                    placeholder=" " autoComplete="off" maxLength={50}
                  />
                  <label htmlFor="nama" className="lg-label">Nama Lengkap</label>
                  <div className="lg-focus-line" />
                </div>
                {error && <p className="lg-error"><span className="material-symbols-outlined">error</span> {error}</p>}
                <button type="submit" className="lg-btn lg-btn-primary" disabled={loading}>
                  <span>{loading ? 'Memproses...' : 'Masuk sebagai Siswa'}</span>
                  <span className="material-symbols-outlined lg-btn-arrow">arrow_forward</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleGuru} className="lg-form" key="guru">
                <div className="lg-field">
                  <span className="material-symbols-outlined lg-field-icon">lock</span>
                  <input
                    type={showPw ? 'text' : 'password'} className="lg-input" id="pw" value={password}
                    onChange={e => { setPassword(e.target.value); setError(''); }}
                    placeholder=" " autoComplete="off"
                  />
                  <label htmlFor="pw" className="lg-label">Password Guru</label>
                  <div className="lg-focus-line" />
                  <button type="button" className="lg-lihat-pw" onClick={() => setShowPw(!showPw)} aria-label="Lihat password">
                    <span className="material-symbols-outlined">{showPw ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {error && <p className="lg-error"><span className="material-symbols-outlined">error</span> {error}</p>}
                <button type="submit" className="lg-btn lg-btn-amber" disabled={loading}>
                  <span>{loading ? 'Memproses...' : 'Masuk sebagai Guru'}</span>
                  <span className="material-symbols-outlined lg-btn-arrow">arrow_forward</span>
                </button>
              </form>
            )}
          </div>

          <button className="lg-kembali" onClick={() => navigate('/')}>
            <span className="material-symbols-outlined">arrow_back</span> Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}
