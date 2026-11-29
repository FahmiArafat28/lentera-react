import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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

/* ── Tab definitions ── */
const TABS = [
  { id: 'siswa', label: 'Siswa', icon: 'school' },
  { id: 'guru', label: 'Guru', icon: 'person' },
];

/* ── Subtitles per role ── */
const SUBTITLES = {
  siswa: 'Siap bereksperimen hari ini?',
  guru: 'Pantau perkembangan belajar siswa',
};

/* ── Bubble data for flask animation ── */
const BUBBLES = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  size: Math.random() * 5 + 3,
  x: 20 + Math.random() * 32,
  delay: Math.random() * 3,
  duration: 2 + Math.random() * 2,
}));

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

/* ── Flask Logo with bubbles ── */
function FlaskLogo({ tab }) {
  const isSiswa = tab === 'siswa';
  const accent = isSiswa ? '#4361ee' : '#f59e0b';
  const accentRgba = isSiswa ? 'rgba(67,97,238,' : 'rgba(245,158,11,';

  return (
    <motion.div
      className="lg-logo-wrap"
      style={{
        background: `${accentRgba}0.2)`,
        borderColor: `${accentRgba}0.3)`,
      }}
      initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
      whileHover={{ rotate: [0, -6, 6, -3, 0], transition: { duration: 0.6 } }}
    >
      {/* Bubbles inside flask */}
      <div className="lg-flask-bubbles" aria-hidden="true">
        {BUBBLES.map(b => (
          <div
            key={b.id}
            className="lg-bubble"
            style={{
              width: b.size, height: b.size,
              left: `${b.x}%`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
              background: accent,
            }}
          />
        ))}
      </div>
      <span className="material-symbols-outlined lg-logo-icon" style={{ color: '#fff' }}>science</span>
    </motion.div>
  );
}

/* ── Shake animation variants ── */
const shakeVariants = {
  shake: {
    x: [0, -8, 8, -6, 6, -3, 3, 0],
    transition: { duration: 0.5 },
  },
  still: { x: 0 },
};

/* ── Form variants for AnimatePresence ── */
const formVariants = {
  initial: { opacity: 0, x: 30, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, x: -30, scale: 0.98, transition: { duration: 0.2 } },
};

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
  const [shaking, setShaking] = useState(false);
  const canvasRef = useRef(null);

  const isSiswa = tab === 'siswa';
  const accent = isSiswa ? '#4361ee' : '#f59e0b';
  const accentRgba = isSiswa ? 'rgba(67,97,238,' : 'rgba(245,158,11,';

  useEffect(() => {
    if (sesi) navigate('/beranda', { replace: true });
  }, [sesi, navigate]);

  // Entrance animation trigger
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  /* ── Particle network canvas ── */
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

  /* ── Tab switch handler ── */
  const switchTab = useCallback((t) => {
    if (t === tab || loading) return;
    setTab(t);
    setError('');
    setShaking(false);
  }, [tab, loading]);

  /* ── Trigger shake ── */
  const triggerShake = useCallback(() => {
    setShaking(true);
    setTimeout(() => setShaking(false), 600);
  }, []);

  /* ── Siswa submit ── */
  async function handleSiswa(e) {
    e.preventDefault();
    if (nama.trim().length < 3) {
      setError('Nama minimal 3 huruf');
      triggerShake();
      return;
    }
    setLoading(true);
    await masukSiswa(nama.trim());
    navigate('/beranda', { replace: true });
  }

  /* ── Guru submit ── */
  async function handleGuru(e) {
    e.preventDefault();
    if (!password) {
      setError('Password tidak boleh kosong');
      triggerShake();
      return;
    }
    setLoading(true);
    const s = await masukGuru(password);
    if (!s) {
      setError('Password salah');
      setLoading(false);
      triggerShake();
      return;
    }
    navigate('/beranda', { replace: true });
  }

  /* ── Greeting text for siswa ── */
  const greetingText = useMemo(() => {
    const trimmed = nama.trim();
    if (trimmed.length >= 3) return `Halo, ${trimmed}! Klik tombol di bawah untuk mulai.`;
    return null;
  }, [nama]);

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

      {/* Ambient glow behind card */}
      <motion.div
        className="lg-ambient-glow"
        aria-hidden="true"
        animate={{
          background: isSiswa
            ? 'radial-gradient(ellipse 600px 400px at center, rgba(67,97,238,0.15) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 600px 400px at center, rgba(245,158,11,0.12) 0%, transparent 70%)',
        }}
        transition={{ duration: 0.8 }}
      />

      {/* Card */}
      <motion.div
        className="lg-card"
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      >
        {/* Nucleus header */}
        <div className="lg-nucleus">
          <div className="lg-nucleus-glow" aria-hidden="true" />
          <div className="lg-orbits" aria-hidden="true">
            <ElectronOrbit radius={58} duration={4} color={accent} delay={0} />
            <ElectronOrbit radius={78} duration={6} color={isSiswa ? '#42a5f5' : '#fbbf24'} delay={1} />
            <ElectronOrbit radius={96} duration={8} color={isSiswa ? '#7c4dff' : '#d97706'} delay={2} />
          </div>

          <FlaskLogo tab={tab} />

          <motion.h1
            className="lg-judul"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            LentERA
          </motion.h1>

          {/* Dynamic subtitle with fade transition */}
          <AnimatePresence mode="wait">
            <motion.p
              key={tab}
              className="lg-subjudul"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
            >
              {SUBTITLES[tab]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Form body */}
        <motion.div
          className="lg-body"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          {/* Tab selector with layoutId sliding pill */}
          <div className="lg-tabs">
            {TABS.map(t => (
              <button
                key={t.id}
                className={`lg-tab${tab === t.id ? ' aktif' : ''}`}
                onClick={() => switchTab(t.id)}
              >
                {tab === t.id && (
                  <motion.div
                    className="lg-tab-pill"
                    layoutId="loginTabPill"
                    style={{
                      background: isSiswa
                        ? 'rgba(67,97,238,0.2)'
                        : 'rgba(245,158,11,0.2)',
                      borderColor: isSiswa
                        ? 'rgba(67,97,238,0.3)'
                        : 'rgba(245,158,11,0.3)',
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <motion.span
                  className="material-symbols-outlined"
                  animate={tab === t.id ? { scale: [1, 1.25, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  {t.icon}
                </motion.span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Forms with AnimatePresence */}
          <AnimatePresence mode="wait">
            {tab === 'siswa' ? (
              <motion.form
                key="siswa-form"
                onSubmit={handleSiswa}
                className="lg-form"
                variants={formVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <motion.div
                  className="lg-field"
                  variants={shakeVariants}
                  animate={shaking ? 'shake' : 'still'}
                >
                  <span className="material-symbols-outlined lg-field-icon">badge</span>
                  <input
                    type="text"
                    className="lg-input"
                    id="nama"
                    value={nama}
                    onChange={e => { setNama(e.target.value); setError(''); }}
                    placeholder=" "
                    autoComplete="off"
                    maxLength={50}
                    style={error ? { borderColor: 'rgba(239,83,80,0.5)', boxShadow: '0 0 0 4px rgba(239,83,80,0.08)' } : undefined}
                  />
                  <label htmlFor="nama" className="lg-label">Nama Lengkap</label>
                  <div className="lg-focus-line" style={{
                    background: `linear-gradient(90deg, ${accent}, ${isSiswa ? '#7c4dff' : '#fbbf24'})`,
                  }} />
                </motion.div>

                {/* Mini greeting */}
                <AnimatePresence>
                  {greetingText && (
                    <motion.p
                      className="lg-greeting"
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 4 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="material-symbols-outlined">waving_hand</span>
                      {greetingText}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.p
                      className="lg-error"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <span className="material-symbols-outlined">error</span> {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  className="lg-btn lg-btn-primary"
                  disabled={loading}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <span className="lg-spinner" />
                  ) : (
                    <>
                      <span>Masuk sebagai Siswa</span>
                      <span className="material-symbols-outlined lg-btn-arrow">arrow_forward</span>
                    </>
                  )}
                </motion.button>
              </motion.form>
            ) : (
              <motion.form
                key="guru-form"
                onSubmit={handleGuru}
                className="lg-form"
                variants={formVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <motion.div
                  className="lg-field"
                  variants={shakeVariants}
                  animate={shaking ? 'shake' : 'still'}
                >
                  <span className="material-symbols-outlined lg-field-icon">lock</span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="lg-input lg-input-guru"
                    id="pw"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(''); }}
                    placeholder=" "
                    autoComplete="off"
                    style={error ? { borderColor: 'rgba(239,83,80,0.5)', boxShadow: '0 0 0 4px rgba(239,83,80,0.08)' } : undefined}
                  />
                  <label htmlFor="pw" className="lg-label">Password Guru</label>
                  <div className="lg-focus-line" style={{
                    background: `linear-gradient(90deg, ${accent}, ${isSiswa ? '#7c4dff' : '#fbbf24'})`,
                  }} />
                  <button
                    type="button"
                    className="lg-lihat-pw"
                    onClick={() => setShowPw(!showPw)}
                    aria-label="Lihat password"
                  >
                    <motion.span
                      className="material-symbols-outlined"
                      key={showPw ? 'off' : 'on'}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      {showPw ? 'visibility_off' : 'visibility'}
                    </motion.span>
                  </button>
                </motion.div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.p
                      className="lg-error"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <span className="material-symbols-outlined">error</span> {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  className="lg-btn lg-btn-amber"
                  disabled={loading}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <span className="lg-spinner" />
                  ) : (
                    <>
                      <span>Masuk sebagai Guru</span>
                      <span className="material-symbols-outlined lg-btn-arrow">arrow_forward</span>
                    </>
                  )}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Back link */}
          <motion.button
            className="lg-kembali"
            onClick={() => navigate('/')}
            whileHover="hover"
            initial="rest"
            animate="rest"
          >
            <motion.span
              className="material-symbols-outlined"
              variants={{
                rest: { x: 0 },
                hover: { x: -4 },
              }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              arrow_back
            </motion.span>
            Kembali ke Beranda
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
