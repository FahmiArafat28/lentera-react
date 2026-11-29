import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

/* ══════════════════════════════════════
   PARTICLE FIELD — glowing bg particles
   with cursor repulsion (fixed layer)
   ══════════════════════════════════════ */

const PARTICLE_COLORS = ['#38bdf8', '#818cf8', '#fb923c'];

function ParticleField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const mouse = { px: -9999, py: -9999 };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouse = (e) => {
      mouse.px = e.clientX;
      mouse.py = e.clientY;
    };
    const handleLeave = () => { mouse.px = -9999; mouse.py = -9999; };
    window.addEventListener('mousemove', handleMouse);
    window.addEventListener('mouseleave', handleLeave);

    const COUNT = 45;
    const REPULSE_R = 120;
    const REPULSE_F = 3;

    const dots = Array.from({ length: COUNT }, () => {
      const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        baseR: 2 + Math.random() * 3,
        r: 2 + Math.random() * 3,
        color,
        baseAlpha: 0.25 + Math.random() * 0.35,
        alpha: 0.25 + Math.random() * 0.35,
      };
    });

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const d of dots) {
        const ddx = d.x - mouse.px;
        const ddy = d.y - mouse.py;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);

        if (dist < REPULSE_R && dist > 0.1) {
          const strength = (1 - dist / REPULSE_R) * REPULSE_F;
          d.dx += (ddx / dist) * strength;
          d.dy += (ddy / dist) * strength;
          // glow up near cursor
          d.r = d.baseR + (1 - dist / REPULSE_R) * 3;
          d.alpha = Math.min(1, d.baseAlpha + (1 - dist / REPULSE_R) * 0.5);
        } else {
          d.r += (d.baseR - d.r) * 0.05;
          d.alpha += (d.baseAlpha - d.alpha) * 0.05;
        }

        d.dx *= 0.97;
        d.dy *= 0.97;
        const speed = Math.sqrt(d.dx * d.dx + d.dy * d.dy);
        if (speed < 0.2) {
          d.dx += (Math.random() - 0.5) * 0.06;
          d.dy += (Math.random() - 0.5) * 0.06;
        }

        d.x += d.dx;
        d.y += d.dy;
        if (d.x < -20) d.x = canvas.width + 20;
        if (d.x > canvas.width + 20) d.x = -20;
        if (d.y < -20) d.y = canvas.height + 20;
        if (d.y > canvas.height + 20) d.y = -20;

        // glow halo
        ctx.beginPath();
        const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3);
        grad.addColorStop(0, d.color.replace(')', `,${d.alpha * 0.6})`).replace('rgb', 'rgba'));
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.arc(d.x, d.y, d.r * 3, 0, Math.PI * 2);
        ctx.fill();

        // core dot
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = d.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return <canvas ref={ref} className="lp-particle-field" aria-hidden="true" />;
}

/* ══════════════════════════════════════
   MOLECULE CANVAS — floating molecules bg
   (PRESERVED — tidak diubah)
   ══════════════════════════════════════ */

function MoleculeCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const mouse = {
      x: 0, y: 0,
      smooth: { x: 0, y: 0 },
      px: -9999, py: -9999,
    };

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    const handleMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      mouse.px = e.clientX - rect.left;
      mouse.py = e.clientY - rect.top;
    };
    const handleLeave = () => { mouse.px = -9999; mouse.py = -9999; };
    window.addEventListener('mousemove', handleMouse);
    const heroEl = canvas.closest('.lp-hero');
    if (heroEl) heroEl.addEventListener('mouseleave', handleLeave);

    const templates = [
      { atoms: [[0,-9],[-8,5],[8,5]], r: 4.5, color: 'rgba(66,165,245,C)', bonds: [[0,1],[0,2]] },
      { atoms: [[-11,0],[0,0],[11,0]], r: 4, color: 'rgba(239,83,80,C)', bonds: [[0,1],[1,2]] },
      { atoms: [[0,0]], r: 6, color: 'rgba(67,97,238,C)', bonds: [] },
      { atoms: [[-7,0],[7,0]], r: 4, color: 'rgba(102,187,106,C)', bonds: [[0,1]] },
      { atoms: [[0,-7],[7,4],[-7,4],[0,7]], r: 3.5, color: 'rgba(254,166,25,C)', bonds: [[0,1],[1,2],[2,0],[0,3]] },
    ];

    const count = Math.min(22, Math.floor(canvas.width / 50));
    const mols = Array.from({ length: count }, () => {
      const t = templates[Math.floor(Math.random() * templates.length)];
      const opacity = (Math.random() * 0.18 + 0.06).toFixed(2);
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        dx: (Math.random() - 0.5) * 0.22,
        dy: (Math.random() - 0.5) * 0.22,
        rot: Math.random() * Math.PI * 2,
        dr: (Math.random() - 0.5) * 0.003,
        s: Math.random() * 0.5 + 0.7,
        depth: Math.random() * 0.6 + 0.4,
        atoms: t.atoms, r: t.r, bonds: t.bonds,
        color: t.color.replace('C', opacity),
      };
    });

    const PARALLAX = 30;
    const REPULSE_RADIUS = 120;
    const REPULSE_FORCE = 2.5;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      mouse.smooth.x += (mouse.x - mouse.smooth.x) * 0.06;
      mouse.smooth.y += (mouse.y - mouse.smooth.y) * 0.06;

      for (const m of mols) {
        const ddx = m.x - mouse.px;
        const ddy = m.y - mouse.py;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dist < REPULSE_RADIUS && dist > 0.1) {
          const strength = (1 - dist / REPULSE_RADIUS) * REPULSE_FORCE;
          m.dx += (ddx / dist) * strength;
          m.dy += (ddy / dist) * strength;
        }
        m.dx *= 0.98;
        m.dy *= 0.98;
        const speed = Math.sqrt(m.dx * m.dx + m.dy * m.dy);
        if (speed < 0.15) {
          m.dx += (Math.random() - 0.5) * 0.04;
          m.dy += (Math.random() - 0.5) * 0.04;
        }
        m.x += m.dx; m.y += m.dy; m.rot += m.dr;
        if (m.x < -30 || m.x > canvas.width + 30) m.dx *= -1;
        if (m.y < -30 || m.y > canvas.height + 30) m.dy *= -1;

        const px = mouse.smooth.x * PARALLAX * m.depth;
        const py = mouse.smooth.y * PARALLAX * m.depth;

        ctx.save();
        ctx.translate(m.x + px, m.y + py);
        ctx.rotate(m.rot);
        ctx.scale(m.s, m.s);
        for (const [a, b] of m.bonds) {
          ctx.beginPath();
          ctx.moveTo(m.atoms[a][0], m.atoms[a][1]);
          ctx.lineTo(m.atoms[b][0], m.atoms[b][1]);
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        for (const [ax, ay] of m.atoms) {
          ctx.beginPath();
          ctx.arc(ax, ay, m.r, 0, Math.PI * 2);
          ctx.fillStyle = m.color;
          ctx.fill();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      const hero = canvas.closest('.lp-hero');
      if (hero) hero.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return <canvas ref={ref} className="lp-mol-canvas" aria-hidden="true" />;
}

/* ══════════════════════════════════════
   INTERACTIVE BEAKER SVG
   ══════════════════════════════════════ */

const BEAKER_COLORS = ['#3b82f6', '#06b6d4', '#f97316', '#8b5cf6', '#10b981'];
const REACTION_TEXTS = ['Reaksi kimia! ⚗️', 'Zat berubah wujud! 🔬', 'Eksotermik! 🔥', 'Kristalisasi! ❄️'];

function InteractiveBeaker() {
  const [hovered, setHovered] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [particles, setParticles] = useState([]);
  const [bubbles] = useState(() =>
    Array.from({ length: 6 }, (_, i) => ({
      id: i,
      x: 20 + Math.random() * 60,
      delay: Math.random() * 3,
      size: 3 + Math.random() * 4,
      dur: 2 + Math.random() * 2,
    }))
  );

  const triggerReaction = useCallback(() => {
    if (reacting) return;
    setReacting(true);
    setColorIdx(prev => (prev + 1) % BEAKER_COLORS.length);
    setStatusText(REACTION_TEXTS[Math.floor(Math.random() * REACTION_TEXTS.length)]);

    // particle burst from beaker mouth
    const burst = Array.from({ length: 12 }, (_, i) => ({
      id: Date.now() + i,
      angle: (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4,
      speed: 40 + Math.random() * 30,
      size: 3 + Math.random() * 4,
      color: BEAKER_COLORS[(colorIdx + Math.floor(Math.random() * 3)) % BEAKER_COLORS.length],
    }));
    setParticles(burst);

    setTimeout(() => {
      setReacting(false);
      setStatusText('');
      setParticles([]);
    }, 1800);
  }, [reacting, colorIdx]);

  const liquidColor = BEAKER_COLORS[colorIdx];
  const nextColor = BEAKER_COLORS[(colorIdx + 1) % BEAKER_COLORS.length];

  return (
    <div className="lp-beaker-wrap">
      <motion.div
        className="lp-beaker-container"
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        onClick={triggerReaction}
        animate={reacting ? {
          rotate: [0, -3, 3, -2, 2, 0],
          transition: { duration: 0.5, ease: 'easeInOut' }
        } : {}}
        whileHover={{ rotateZ: 3, scale: 1.05 }}
        style={{ cursor: 'pointer' }}
      >
        <svg viewBox="0 0 100 120" className="lp-beaker-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="beakerGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
            </linearGradient>
            <linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={liquidColor} stopOpacity="0.7">
                <animate attributeName="stop-color" values={reacting ? `${liquidColor};${nextColor};${liquidColor}` : liquidColor} dur={reacting ? '0.6s' : '4s'} repeatCount={reacting ? '3' : 'indefinite'} />
              </stop>
              <stop offset="100%" stopColor={liquidColor} stopOpacity="0.95">
                <animate attributeName="stop-color" values={reacting ? `${liquidColor};${nextColor};${liquidColor}` : liquidColor} dur={reacting ? '0.6s' : '4s'} repeatCount={reacting ? '3' : 'indefinite'} />
              </stop>
            </linearGradient>
            <filter id="beakerGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="beakerClip">
              <path d="M25,30 L25,90 Q25,105 40,105 L60,105 Q75,105 75,90 L75,30 Z" />
            </clipPath>
          </defs>

          {/* Beaker body — glass */}
          <path d="M25,30 L25,90 Q25,105 40,105 L60,105 Q75,105 75,90 L75,30"
            fill="url(#beakerGlass)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />

          {/* Beaker rim */}
          <path d="M20,30 L80,30" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
          <path d="M20,30 L25,30" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M75,30 L80,30" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round" />

          {/* Liquid */}
          <g clipPath="url(#beakerClip)">
            <rect x="25" y="52" width="50" height="53" fill="url(#liquidGrad)" filter="url(#beakerGlow)">
              <animate attributeName="y" values="52;50;52" dur="3s" repeatCount="indefinite" />
            </rect>
            {/* Liquid surface wave */}
            <path d="M25,52 Q37,48 50,52 Q63,56 75,52" fill="none" stroke={liquidColor} strokeWidth="1" opacity="0.6">
              <animate attributeName="d" values="M25,52 Q37,48 50,52 Q63,56 75,52;M25,52 Q37,56 50,52 Q63,48 75,52;M25,52 Q37,48 50,52 Q63,56 75,52" dur="3s" repeatCount="indefinite" />
            </path>
          </g>

          {/* Measurement lines */}
          {[40, 55, 70, 85].map((y, i) => (
            <g key={i}>
              <line x1="27" y1={y} x2="34" y2={y} stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
              <text x="36" y={y + 1.5} fill="rgba(255,255,255,0.15)" fontSize="4" fontFamily="monospace">{(4 - i) * 25}ml</text>
            </g>
          ))}

          {/* Bubbles */}
          {bubbles.map(b => (
            <circle key={b.id} cx={b.x} cy="95" r={b.size} fill="rgba(255,255,255,0.3)" opacity={hovered || reacting ? 0.6 : 0.3}>
              <animate attributeName="cy" from="95" to="50" dur={`${hovered ? b.dur * 0.6 : b.dur}s`} begin={`${b.delay}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values={`${hovered || reacting ? 0.6 : 0.3};0`} dur={`${hovered ? b.dur * 0.6 : b.dur}s`} begin={`${b.delay}s`} repeatCount="indefinite" />
              <animate attributeName="r" from={b.size} to={b.size * 0.3} dur={`${hovered ? b.dur * 0.6 : b.dur}s`} begin={`${b.delay}s`} repeatCount="indefinite" />
            </circle>
          ))}

          {/* Glow at bottom */}
          <ellipse cx="50" cy="100" rx="20" ry="4" fill={liquidColor} opacity="0.25">
            <animate attributeName="opacity" values="0.15;0.35;0.15" dur="2s" repeatCount="indefinite" />
          </ellipse>
        </svg>
      </motion.div>

      {/* Particle burst */}
      <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            className="lp-beaker-particle"
            style={{ background: p.color, width: p.size, height: p.size }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(p.angle) * p.speed,
              y: Math.sin(p.angle) * p.speed - 20,
              opacity: 0,
              scale: 0.3,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      {/* Status text */}
      <AnimatePresence>
        {statusText && (
          <motion.div
            className="lp-beaker-status"
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {statusText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ══════════════════════════════════════
   FLOATING SCIENCE BADGES — interactive
   ══════════════════════════════════════ */

const BADGE_DATA = [
  { icon: 'thermostat', fact: 'Suhu titik didih air murni: 100°C!', color: '#ef5350' },
  { icon: 'water_drop', fact: 'Air membeku pada suhu 0°C!', color: '#42a5f5' },
  { icon: 'ac_unit', fact: 'Salju terbentuk dari kristalisasi uap air!', color: '#80deea' },
  { icon: 'whatshot', fact: 'Api mengubah es menjadi uap lewat panas!', color: '#ff7043' },
  { icon: 'cloud', fact: 'Awan terbentuk dari pengembunan uap air!', color: '#90a4ae' },
  { icon: 'science', fact: 'Sublimasi: padat langsung jadi gas!', color: '#7e57c2' },
];

function FloatingBadge({ icon, fact, color, index, heroMouse }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [hovered, setHovered] = useState(false);
  const tooltipTimer = useRef(null);

  const handleClick = () => {
    setShowTooltip(true);
    clearTimeout(tooltipTimer.current);
    tooltipTimer.current = setTimeout(() => setShowTooltip(false), 2800);
  };

  useEffect(() => () => clearTimeout(tooltipTimer.current), []);

  return (
    <motion.span
      className={`lp-badge lp-b${index + 1}`}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={handleClick}
      animate={{
        scale: hovered ? 1.3 : 1,
        boxShadow: hovered
          ? `0 0 20px ${color}80, 0 0 40px ${color}40`
          : '0 0 0 transparent',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      style={{ cursor: 'pointer', pointerEvents: 'auto' }}
    >
      <span className="material-symbols-outlined" style={{ color: hovered ? color : undefined }}>
        {icon}
      </span>

      <AnimatePresence>
        {showTooltip && (
          <motion.div
            className="lp-badge-tooltip"
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <span className="lp-tooltip-icon material-symbols-outlined" style={{ color }}>info</span>
            {fact}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.span>
  );
}

/* ══════════════════════════════════════
   PREVIEW CARDS DATA
   ══════════════════════════════════════ */

const PREVIEW_CARDS = [
  {
    icon: 'visibility',
    title: 'Stimulasi Visual',
    desc: 'Animasi partikel & perubahan wujud yang interaktif',
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
  },
  {
    icon: 'experiment',
    title: 'Praktik Eksperimen',
    desc: 'Simulasi lab virtual dengan drag & drop',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #34d399)',
  },
  {
    icon: 'quiz',
    title: 'Evaluasi & Kuis',
    desc: 'Uji pemahamanmu dengan kuis interaktif',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
  },
];

/* ══════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════ */

export default function Landing() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const [scrollProg, setScrollProg] = useState(0);
  const [heroMouse, setHeroMouse] = useState({ x: 0, y: 0 });
  const [cardsVisible, setCardsVisible] = useState(false);
  const cardsRef = useRef(null);

  useEffect(() => {
    if (sesi) { navigate('/beranda', { replace: true }); return; }

    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProg(total > 0 ? window.scrollY / total : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    /* IntersectionObserver — reveal animations */
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('lp-vis');
        obs.unobserve(e.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    requestAnimationFrame(() => {
      document.querySelectorAll('.lp-anim').forEach(el => obs.observe(el));
    });

    /* Preview cards observer */
    const cardsObs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setCardsVisible(true);
        cardsObs.unobserve(entry.target);
      }
    }, { threshold: 0.2 });

    if (cardsRef.current) cardsObs.observe(cardsRef.current);

    /* Hero mouse parallax */
    const heroEl = document.querySelector('.lp-hero');
    const onHeroMove = (e) => {
      if (!heroEl) return;
      const rect = heroEl.getBoundingClientRect();
      setHeroMouse({
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
      });
    };
    if (heroEl) heroEl.addEventListener('mousemove', onHeroMove);

    return () => {
      window.removeEventListener('scroll', onScroll);
      obs.disconnect();
      cardsObs.disconnect();
      if (heroEl) heroEl.removeEventListener('mousemove', onHeroMove);
    };
  }, [sesi, navigate]);

  /* Stagger animation variants — start visible, animate from offset */
  const titleLetters = 'LentERA'.split('');
  const letterVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: (i) => ({
      opacity: 1, y: 0,
      transition: { delay: 0.5 + i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <div className="lp-page">
      {/* ═══ SCROLL PROGRESS ═══ */}
      <div className="lp-progbar" style={{ transform: `scaleX(${scrollProg})` }} />

      {/* ═══ PARTICLE FIELD — fixed background ═══ */}
      <ParticleField />

      {/* ═══ HERO ═══ */}
      <section className="lp-hero">
        <MoleculeCanvas />
        <div className="lp-hero-grid" aria-hidden="true" style={{
          transform: `translate(${heroMouse.x * -8}px, ${heroMouse.y * -8}px)`,
          transition: 'transform 0.3s ease-out',
        }} />

        <div className="lp-hero-content">
          {/* Interactive Beaker Logo */}
          <InteractiveBeaker />

          {/* Staggered Title */}
          <h1 className="lp-judul">
            {titleLetters.map((char, i) => (
              <motion.span
                key={i}
                className="lp-judul-char"
                custom={i}
                initial="hidden"
                animate="visible"
                variants={letterVariants}
                style={{ display: 'inline-block' }}
              >
                {char}
              </motion.span>
            ))}
          </h1>

          {/* Subtitle */}
          <motion.p
            className="lp-sub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.6 }}
          >
            Lensa Transformasi Energi dan Reaksi Alam
          </motion.p>

          {/* Glassmorphism pill badge */}
          <motion.div
            className="lp-pill-badge"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6, duration: 0.5, type: 'spring', stiffness: 200 }}
          >
            <span className="material-symbols-outlined lp-pill-icon">school</span>
            Media Pembelajaran IPAS &bull; Kelas IV SD/MI
          </motion.div>

          {/* CTA Button */}
          <motion.div
            className="lp-hero-btns"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 0.5 }}
          >
            <button className="lp-btn-utama" onClick={() => navigate('/materi')}>
              <span className="material-symbols-outlined">menu_book</span>
              Jelajahi Materi
              <span className="lp-btn-shine" aria-hidden="true" />
              <span className="lp-btn-glow" aria-hidden="true" />
            </button>
          </motion.div>
        </div>

        {/* Floating science badges — interactive */}
        <div className="lp-badges" aria-hidden="true" style={{
          transform: `translate(${heroMouse.x * 15}px, ${heroMouse.y * 15}px)`,
          transition: 'transform 0.4s ease-out',
        }}>
          {BADGE_DATA.map((b, i) => (
            <FloatingBadge key={i} {...b} index={i} heroMouse={heroMouse} />
          ))}
        </div>

        {/* Preview Cards Section — replaces scroll arrow */}
        <div className="lp-preview-section" ref={cardsRef}>
          <motion.p
            className="lp-preview-label"
            initial={{ opacity: 0 }}
            animate={cardsVisible ? { opacity: 1 } : {}}
            transition={{ duration: 0.5 }}
          >
            Apa yang akan kamu pelajari?
          </motion.p>
          <div className="lp-preview-cards">
            {PREVIEW_CARDS.map((card, i) => (
              <motion.button
                key={i}
                className="lp-preview-card"
                onClick={() => navigate('/materi')}
                initial={{ opacity: 0, y: 30 }}
                animate={cardsVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 + i * 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <div className="lp-preview-icon" style={{ background: card.gradient }}>
                  <span className="material-symbols-outlined">{card.icon}</span>
                </div>
                <h3 className="lp-preview-title">{card.title}</h3>
                <p className="lp-preview-desc">{card.desc}</p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="lp-kaki">
        Media Pembelajaran IPAS &bull; Discovery Learning &bull; SD/MI Kelas IV
      </footer>
    </div>
  );
}
