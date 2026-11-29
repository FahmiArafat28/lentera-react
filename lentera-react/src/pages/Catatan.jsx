import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import Topbar from '../components/Topbar';
import { muatProgres } from '../utils/storage';
import { GAME_DATA } from '../data/game-data';
import { tandaiSelesai } from '../utils/progress';
import '../assets/css/catatan.css';

/* ═══════════ Constants ═══════════ */
const NAMA_WUJUD = { padat: 'Padat', cair: 'Cair', gas: 'Gas' };

const PERUBAHAN = [
  { id: 'mencair', dari: 'padat', ke: 'cair', kalor: 'serap', contoh: 'Es batu yang mencair dalam gelas saat cuaca panas.', emoji: '🧊', label: 'Mencair' },
  { id: 'membeku', dari: 'cair', ke: 'padat', kalor: 'lepas', contoh: 'Air yang dimasukkan ke freezer berubah menjadi es batu.', emoji: '❄️', label: 'Membeku' },
  { id: 'menguap', dari: 'cair', ke: 'gas', kalor: 'serap', contoh: 'Air mendidih di panci berubah menjadi uap.', emoji: '♨️', label: 'Menguap' },
  { id: 'mengembun', dari: 'gas', ke: 'cair', kalor: 'lepas', contoh: 'Embun pagi yang menempel di dedaunan.', emoji: '💧', label: 'Mengembun' },
  { id: 'menyublim', dari: 'padat', ke: 'gas', kalor: 'serap', contoh: 'Kapur barus yang lama-kelamaan mengecil dan habis.', emoji: '💨', label: 'Menyublim' },
  { id: 'mengkristal', dari: 'gas', ke: 'padat', kalor: 'lepas', contoh: 'Salju terbentuk dari uap air di atmosfer yang membeku.', emoji: '✨', label: 'Mengkristal' },
];

const FAKTA = {
  mencair: 'Titik lebur es murni 0°C. Partikel padat mulai bergerak lebih bebas saat menyerap kalor.',
  membeku: 'Titik beku air murni 0°C. Partikel cair melambat dan tersusun rapi saat melepas kalor.',
  menguap: 'Titik didih air 100°C (1 atm). Partikel cair mendapat energi cukup untuk terlepas ke udara.',
  mengembun: 'Embun terbentuk saat suhu permukaan di bawah titik embun udara sekitarnya.',
  menyublim: 'Kapur barus (naftalena) menyublim pada suhu kamar karena tekanan uapnya tinggi.',
  mengkristal: 'Kristal es terbentuk ketika uap air langsung membeku di permukaan sangat dingin.',
};

const FILTER_TABS = [
  { key: 'semua', label: 'Semua', count: 6 },
  { key: 'serap', label: 'Menyerap Kalor', count: 3 },
  { key: 'lepas', label: 'Melepas Kalor', count: 3 },
];

/* ═══════════ Particle data per process ═══════════ */
const PARTIKEL_CFG = {
  mencair: {
    sebelum: { count: 12, spread: 0.2, speed: 0.3, color: '#93c5fd', label: 'Padat' },
    sesudah: { count: 12, spread: 0.7, speed: 1.2, color: '#38bdf8', label: 'Cair' },
  },
  membeku: {
    sebelum: { count: 12, spread: 0.7, speed: 1.2, color: '#38bdf8', label: 'Cair' },
    sesudah: { count: 12, spread: 0.2, speed: 0.3, color: '#93c5fd', label: 'Padat' },
  },
  menguap: {
    sebelum: { count: 10, spread: 0.5, speed: 0.8, color: '#38bdf8', label: 'Cair' },
    sesudah: { count: 8, spread: 1.0, speed: 2.0, color: '#a78bfa', label: 'Gas' },
  },
  mengembun: {
    sebelum: { count: 8, spread: 1.0, speed: 2.0, color: '#a78bfa', label: 'Gas' },
    sesudah: { count: 10, spread: 0.5, speed: 0.8, color: '#38bdf8', label: 'Cair' },
  },
  menyublim: {
    sebelum: { count: 12, spread: 0.2, speed: 0.3, color: '#93c5fd', label: 'Padat' },
    sesudah: { count: 8, spread: 1.0, speed: 2.0, color: '#a78bfa', label: 'Gas' },
  },
  mengkristal: {
    sebelum: { count: 8, spread: 1.0, speed: 2.0, color: '#a78bfa', label: 'Gas' },
    sesudah: { count: 12, spread: 0.2, speed: 0.3, color: '#93c5fd', label: 'Padat' },
  },
};

/* ═══════════ Beaker Scene Data ═══════════ */
const BK = { left: 65, right: 215, top: 60, bot: 288, w: 150, h: 228 };
function toY(level) { return BK.bot - level * BK.h; }

const BEAKER_SCENE = {
  mencair:     { water: [0.15, 0.55], ice: [1, 0.12], bubbles: 4,  steam: 0 },
  membeku:     { water: [0.55, 0.15], ice: [0.12, 1], bubbles: 0,  steam: 0 },
  menguap:     { water: [0.55, 0.08], ice: null,       bubbles: 7,  steam: 10 },
  mengembun:   { water: [0.08, 0.55], ice: null,       bubbles: 0,  steam: 7 },
  menyublim:   { water: null,         ice: [1, 0.06],  bubbles: 0,  steam: 10 },
  mengkristal: { water: null,         ice: [0.06, 1],  bubbles: 0,  steam: 7 },
};

/* ═══════════ AnimatedNumber ═══════════ */
function AnimatedNumber({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(ease * target));
      if (t < 1) ref.current = requestAnimationFrame(tick);
    }
    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [target, duration]);
  return val;
}

/* ═══════════ Mini Particle Animation ═══════════ */
function ParticleAnimation({ processId }) {
  const cfg = PARTIKEL_CFG[processId];
  if (!cfg) return null;
  const isSerap = PERUBAHAN.find(p => p.id === processId)?.kalor === 'serap';

  const particles = useMemo(() => {
    const gen = (c, side) => {
      const cx = side === 'left' ? 55 : 185;
      const cy = 70;
      return Array.from({ length: c.count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / c.count;
        const r = 18 * c.spread + (i % 3) * 4;
        return {
          baseX: cx + Math.cos(angle) * r,
          baseY: cy + Math.sin(angle) * r,
          moveX: Math.cos(angle + i) * c.speed * 6,
          moveY: Math.sin(angle + i) * c.speed * 6,
          delay: i * 0.15,
          size: 5 + (i % 3) * 1.5,
        };
      });
    };
    return {
      before: gen(cfg.sebelum, 'left'),
      after: gen(cfg.sesudah, 'right'),
    };
  }, [processId]);

  return (
    <svg viewBox="0 0 240 140" className="ct2-particle-svg">
      <defs>
        <radialGradient id={`pg-b-${processId}`}><stop offset="0%" stopColor={cfg.sebelum.color} stopOpacity="0.9" /><stop offset="100%" stopColor={cfg.sebelum.color} stopOpacity="0.3" /></radialGradient>
        <radialGradient id={`pg-a-${processId}`}><stop offset="0%" stopColor={cfg.sesudah.color} stopOpacity="0.9" /><stop offset="100%" stopColor={cfg.sesudah.color} stopOpacity="0.3" /></radialGradient>
      </defs>

      {/* Labels */}
      <text x="55" y="16" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9" fontWeight="700">{cfg.sebelum.label}</text>
      <text x="185" y="16" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9" fontWeight="700">{cfg.sesudah.label}</text>

      {/* Before particles */}
      {particles.before.map((p, i) => (
        <motion.circle key={`b${i}`} r={p.size} fill={`url(#pg-b-${processId})`}
          animate={{ cx: [p.baseX, p.baseX + p.moveX, p.baseX], cy: [p.baseY, p.baseY + p.moveY, p.baseY] }}
          transition={{ duration: 2 + p.delay * 0.3, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
        />
      ))}

      {/* Arrow */}
      <motion.g animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
        <line x1="95" y1="70" x2="135" y2="70" stroke={isSerap ? '#f97316' : '#38bdf8'} strokeWidth="2" strokeDasharray="4 3" />
        <polygon points="133,65 143,70 133,75" fill={isSerap ? '#f97316' : '#38bdf8'} />
        <text x="120" y="90" textAnchor="middle" fill={isSerap ? '#f97316' : '#38bdf8'} fontSize="14">
          {isSerap ? '🔥' : '❄️'}
        </text>
        <text x="120" y="104" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="7" fontWeight="600">
          {isSerap ? 'SERAP' : 'LEPAS'} KALOR
        </text>
      </motion.g>

      {/* After particles */}
      {particles.after.map((p, i) => (
        <motion.circle key={`a${i}`} r={p.size} fill={`url(#pg-a-${processId})`}
          animate={{ cx: [p.baseX, p.baseX + p.moveX, p.baseX], cy: [p.baseY, p.baseY + p.moveY, p.baseY] }}
          transition={{ duration: 2 + p.delay * 0.3, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
        />
      ))}
    </svg>
  );
}

/* ═══════════ BeakerScene SVG ═══════════ */
function BeakerScene({ aktif, speed }) {
  const proses = PERUBAHAN.find(p => p.id === aktif);
  const scene = BEAKER_SCENE[aktif];
  const isSerap = proses?.kalor === 'serap';
  const kalorColor = isSerap ? '#ef4444' : '#38bdf8';
  const dur = speed === 2 ? 2 : 4;

  const wFrom = scene.water ? toY(scene.water[0]) : BK.bot;
  const wTo   = scene.water ? toY(scene.water[1]) : BK.bot;
  const hasWater = !!scene.water;
  const hasIce = !!scene.ice;

  const bubbles = useMemo(() =>
    Array.from({ length: scene.bubbles || 0 }, (_, i) => ({
      cx: 95 + ((i * 21) % 100), r: 2 + (i % 3) * 1.2,
      delay: i * 0.35, dur: (1.2 + (i % 3) * 0.4) / (speed === 2 ? 2 : 1),
    })), [aktif, speed]);

  const steams = useMemo(() =>
    Array.from({ length: scene.steam || 0 }, (_, i) => ({
      cx: 88 + ((i * 17) % 110), r: 3 + (i % 4),
      delay: i * 0.25, dur: (2 + (i % 3) * 0.5) / (speed === 2 ? 2 : 1),
    })), [aktif, speed]);

  const steamBaseY = hasWater ? Math.min(wFrom, wTo) : 180;

  return (
    <svg viewBox="0 0 280 340" className="ct2-beaker-svg" role="img" aria-label={`Simulasi ${aktif}`}>
      <defs>
        <clipPath id="bkClip2"><path d="M 67 60 L 67 270 Q 67 288 85 288 L 195 288 Q 213 288 213 270 L 213 60 Z" /></clipPath>
        <linearGradient id="waterG2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#2563eb" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="iceG2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="beakerStroke2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" /><stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <filter id="glow2"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      {/* Background glow */}
      <motion.ellipse cx="140" cy="190" rx="90" ry="115"
        fill={kalorColor} opacity={0.04}
        animate={{ opacity: [0.02, 0.07, 0.02] }}
        transition={{ duration: dur * 0.75, repeat: Infinity }}
      />

      {/* Beaker body */}
      <path d="M 65 58 L 65 270 Q 65 290 85 290 L 195 290 Q 215 290 215 270 L 215 58"
        fill="none" stroke="url(#beakerStroke2)" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="70" y1="80" x2="70" y2="260" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
      <line x1="210" y1="80" x2="210" y2="260" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
      <line x1="48" y1="58" x2="65" y2="58" stroke="url(#beakerStroke2)" strokeWidth="2.8" />
      <line x1="215" y1="58" x2="232" y2="58" stroke="url(#beakerStroke2)" strokeWidth="2.8" />
      <path d="M 48 58 Q 44 48 50 40" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />

      {/* Graduation */}
      {[0.25, 0.5, 0.75].map(lv => (
        <g key={lv}>
          <line x1="65" y1={toY(lv)} x2="80" y2={toY(lv)} stroke="#475569" strokeWidth="1" opacity="0.3" />
          <text x="84" y={toY(lv) + 3} fontSize="7" fill="#475569" opacity="0.3">{Math.round(lv * 100)}</text>
        </g>
      ))}

      {/* Contents */}
      <g clipPath="url(#bkClip2)">
        <AnimatePresence mode="wait">
          <motion.g key={aktif} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {/* Water */}
            {hasWater && (
              <>
                <motion.rect x="67" width="146" height="300" fill="url(#waterG2)"
                  animate={{ y: [wFrom, wTo] }}
                  transition={{ duration: dur, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }} />
                <motion.g animate={{ y: [wFrom - 4, wTo - 4] }}
                  transition={{ duration: dur, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
                  <motion.path d="M 60 4 Q 85 -6 115 4 Q 145 14 175 4 Q 200 -4 220 4 L 220 -20 L 60 -20 Z" fill="#0a1628"
                    animate={{ x: [-10, 10] }}
                    transition={{ duration: dur * 0.625, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }} />
                </motion.g>
                <motion.g animate={{ y: [wFrom - 1, wTo - 1] }}
                  transition={{ duration: dur, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
                  <motion.line x1="90" y1="0" x2="140" y2="0"
                    stroke="rgba(255,255,255,0.15)" strokeWidth="1"
                    animate={{ opacity: [0.1, 0.25, 0.1], x1: [85, 100], x2: [135, 155] }}
                    transition={{ duration: dur * 0.75, repeat: Infinity }} />
                </motion.g>
              </>
            )}

            {/* Ice cubes */}
            {hasIce && (
              <motion.g
                animate={{ opacity: [scene.ice[0] > 0.5 ? 1 : 0.1, scene.ice[1] > 0.5 ? 1 : 0.1], y: [0, scene.ice[1] < scene.ice[0] ? 14 : -14] }}
                transition={{ duration: dur, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
                <rect x="100" y="190" width="30" height="30" rx="5" fill="url(#iceG2)" stroke="#bfdbfe" strokeWidth="1.2" transform="rotate(-10 115 205)" />
                <rect x="145" y="205" width="26" height="26" rx="5" fill="url(#iceG2)" stroke="#bfdbfe" strokeWidth="1.2" transform="rotate(14 158 218)" />
                <rect x="112" y="230" width="32" height="32" rx="5" fill="url(#iceG2)" stroke="#bfdbfe" strokeWidth="1.2" transform="rotate(-6 128 246)" />
                <line x1="106" y1="196" x2="118" y2="196" stroke="#fff" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
                <line x1="150" y1="211" x2="160" y2="211" stroke="#fff" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
                <line x1="118" y1="236" x2="132" y2="236" stroke="#fff" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
              </motion.g>
            )}

            {/* Bubbles */}
            {bubbles.map((b, i) => (
              <motion.circle key={`b${i}`} cx={b.cx} r={b.r}
                fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"
                animate={{ cy: [BK.bot - 20, Math.min(wFrom, wTo) + 10], opacity: [0.6, 0] }}
                transition={{ duration: b.dur, repeat: Infinity, delay: b.delay, ease: 'easeOut' }} />
            ))}

            {/* Steam */}
            {steams.map((s, i) => (
              <motion.circle key={`s${i}`} cx={s.cx} fill="rgba(226,232,240,0.18)"
                animate={{ cy: [steamBaseY - 5, 10], r: [s.r, s.r * 2.5], opacity: [0.45, 0] }}
                transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeOut' }} />
            ))}
          </motion.g>
        </AnimatePresence>
      </g>

      {/* Heat arrows */}
      {[155, 200, 245].map((y, i) => (
        <motion.g key={`arr${i}`}
          animate={{ opacity: [0.2, 0.75, 0.2] }}
          transition={{ duration: dur * 0.45, repeat: Infinity, delay: i * 0.35, ease: 'easeInOut' }}
          filter="url(#glow2)">
          {isSerap ? (
            <><line x1="24" y1={y} x2="54" y2={y} stroke={kalorColor} strokeWidth="2" />
            <polygon points={`54,${y - 4} 63,${y} 54,${y + 4}`} fill={kalorColor} /></>
          ) : (
            <><line x1="54" y1={y} x2="24" y2={y} stroke={kalorColor} strokeWidth="2" />
            <polygon points={`24,${y - 4} 15,${y} 24,${y + 4}`} fill={kalorColor} /></>
          )}
        </motion.g>
      ))}

      {/* Kalor label */}
      <motion.text x="6" y="275" fill={kalorColor} fontSize="8" fontWeight="700"
        animate={{ opacity: [0.35, 0.85, 0.35] }}
        transition={{ duration: dur * 0.55, repeat: Infinity }}>
        {isSerap ? '🔥 Kalor' : '❄️ Kalor'}
      </motion.text>

      {/* Heat/cold source */}
      {isSerap ? (
        <motion.g animate={{ opacity: [0.35, 0.75, 0.35], y: [0, -2, 0] }}
          transition={{ duration: dur * 0.35, repeat: Infinity }}>
          <ellipse cx="140" cy="305" rx="50" ry="5" fill="#ef4444" opacity="0.18" />
          <text x="140" y="330" textAnchor="middle" fontSize="20">🔥</text>
        </motion.g>
      ) : (
        <motion.g animate={{ opacity: [0.35, 0.75, 0.35] }}
          transition={{ duration: dur * 0.4, repeat: Infinity }}>
          <ellipse cx="140" cy="305" rx="50" ry="5" fill="#38bdf8" opacity="0.15" />
          <text x="140" y="330" textAnchor="middle" fontSize="20">❄️</text>
        </motion.g>
      )}
    </svg>
  );
}

/* ═══════════ Particle View (Mode Partikel for Beaker) ═══════════ */
function BeakerParticleView({ aktif, speed }) {
  const proses = PERUBAHAN.find(p => p.id === aktif);
  const isSerap = proses?.kalor === 'serap';
  const cfg = PARTIKEL_CFG[aktif];
  const dur = speed === 2 ? 1.5 : 3;

  const partikelBefore = useMemo(() => {
    const c = cfg.sebelum;
    return Array.from({ length: c.count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / c.count;
      const r = 30 * c.spread + (i % 3) * 6;
      return { x: 140 + Math.cos(angle) * r, y: 140 + Math.sin(angle) * r,
        mx: Math.cos(angle + i) * c.speed * 8, my: Math.sin(angle + i) * c.speed * 8,
        d: i * 0.12, s: 6 + (i % 3) * 2 };
    });
  }, [aktif]);

  const partikelAfter = useMemo(() => {
    const c = cfg.sesudah;
    return Array.from({ length: c.count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / c.count;
      const r = 30 * c.spread + (i % 3) * 6;
      return { x: 140 + Math.cos(angle) * r, y: 140 + Math.sin(angle) * r,
        mx: Math.cos(angle + i) * c.speed * 8, my: Math.sin(angle + i) * c.speed * 8,
        d: i * 0.12, s: 6 + (i % 3) * 2 };
    });
  }, [aktif]);

  return (
    <svg viewBox="0 0 280 340" className="ct2-beaker-svg" role="img" aria-label={`Tampilan Partikel ${aktif}`}>
      <defs>
        <radialGradient id="pvb"><stop offset="0%" stopColor={cfg.sebelum.color} stopOpacity="0.9" /><stop offset="100%" stopColor={cfg.sebelum.color} stopOpacity="0.2" /></radialGradient>
        <radialGradient id="pva"><stop offset="0%" stopColor={cfg.sesudah.color} stopOpacity="0.9" /><stop offset="100%" stopColor={cfg.sesudah.color} stopOpacity="0.2" /></radialGradient>
      </defs>

      {/* Container outline */}
      <rect x="40" y="30" width="200" height="250" rx="20" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" strokeDasharray="6 4" />

      {/* Title */}
      <text x="140" y="22" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10" fontWeight="700">TAMPILAN PARTIKEL</text>

      {/* Before state */}
      <text x="140" y="55" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="8" fontWeight="600">SEBELUM — {cfg.sebelum.label}</text>
      <AnimatePresence mode="wait">
        <motion.g key={`pv-${aktif}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {partikelBefore.map((p, i) => (
            <motion.circle key={`pvb${i}`} r={p.s} fill="url(#pvb)"
              animate={{ cx: [p.x, p.x + p.mx, p.x], cy: [p.y - 80, p.y - 80 + p.my, p.y - 80] }}
              transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay: p.d }} />
          ))}

          {/* Arrow */}
          <motion.g animate={{ opacity: [0.3, 0.9, 0.3] }} transition={{ duration: dur * 0.6, repeat: Infinity }}>
            <line x1="110" y1="195" x2="160" y2="195" stroke={isSerap ? '#f97316' : '#38bdf8'} strokeWidth="2.5" strokeDasharray="5 3" />
            <polygon points="158,190 170,195 158,200" fill={isSerap ? '#f97316' : '#38bdf8'} />
            <text x="140" y="215" textAnchor="middle" fontSize="16">{isSerap ? '🔥' : '❄️'}</text>
            <text x="140" y="228" textAnchor="middle" fill={isSerap ? '#f97316' : '#38bdf8'} fontSize="7" fontWeight="700">
              {isSerap ? 'MENYERAP' : 'MELEPAS'} KALOR
            </text>
          </motion.g>

          {/* After state */}
          <text x="140" y="250" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="8" fontWeight="600">SESUDAH — {cfg.sesudah.label}</text>
          {partikelAfter.map((p, i) => (
            <motion.circle key={`pva${i}`} r={p.s} fill="url(#pva)"
              animate={{ cx: [p.x, p.x + p.mx, p.x], cy: [p.y + 120, p.y + 120 + p.my, p.y + 120] }}
              transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay: p.d }} />
          ))}
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}

/* ═══════════ Main Component ═══════════ */
export default function Catatan() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const beakerRef = useRef(null);

  const [progres, setProgres] = useState(null);
  const [openCards, setOpenCards] = useState(new Set());
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState('semua');

  /* Beaker controls */
  const [beakerAktif, setBeakerAktif] = useState('mencair');
  const [beakerPlaying, setBeakerPlaying] = useState(true);
  const [beakerSpeed, setBeakerSpeed] = useState(1);
  const [beakerMode, setBeakerMode] = useState('makro'); // makro | partikel

  useEffect(() => {
    (async () => {
      const p = await muatProgres(sesi.nama);
      setProgres(p);
    })();
    requestAnimationFrame(() => setMounted(true));
  }, [sesi.nama]);

  const scrollToBeaker = useCallback((processId) => {
    setBeakerAktif(processId);
    setBeakerPlaying(true);
    beakerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  if (!progres) return null;

  const gameStepIds = GAME_DATA.map(g => g.stepId);
  const selesaiGames = gameStepIds.filter(sid => progres.selesai?.includes(sid));
  const skorArr = gameStepIds.map(sid => progres.skor?.[sid] || 0);
  const rataGame = selesaiGames.length > 0
    ? Math.round(skorArr.reduce((a, b) => a + b, 0) / gameStepIds.length)
    : 0;

  const filteredPerubahan = filter === 'semua'
    ? PERUBAHAN
    : PERUBAHAN.filter(p => p.kalor === filter);

  function toggleCard(id) {
    setOpenCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleLanjut() {
    await tandaiSelesai(sesi.nama, 'catatan');
    navigate('/kuis');
  }

  return (
    <>
      <Topbar judul="Catatan Ilmiah" />
      <main className={`isi langkah-isi catatan-isi ${mounted ? 'ct2-mounted' : ''}`}>

        {/* ── Floating orbs ── */}
        <div className="ct2-orbs" aria-hidden="true">
          <span className="ct2-orb ct2-orb1" />
          <span className="ct2-orb ct2-orb2" />
          <span className="ct2-orb ct2-orb3" />
        </div>

        {/* ══════ SECTION 1: Header + Stats + Filter ══════ */}
        <motion.section className="ct2-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}>

          {/* Book icon with float animation */}
          <motion.div className="ct2-header-icon"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}>
            📓
          </motion.div>
          <h1 className="ct2-title">Catatan Ilmiah</h1>
          <p className="ct2-subtitle">Ringkasan materi perubahan wujud benda berdasarkan pengamatanmu.</p>
        </motion.section>

        {/* Stats */}
        <motion.div className="ct2-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}>

          <div className="ct2-stat-card ct2-stat-game">
            <div className="ct2-stat-shimmer" />
            <div className="ct2-stat-icon-wrap">
              <span className="material-symbols-outlined">sports_esports</span>
            </div>
            <div className="ct2-stat-value">
              <AnimatedNumber target={selesaiGames.length} />/{gameStepIds.length}
            </div>
            <div className="ct2-stat-label">Game Selesai</div>
            <div className="ct2-stat-bar">
              <motion.div className="ct2-stat-fill"
                initial={{ width: 0 }}
                animate={{ width: `${(selesaiGames.length / gameStepIds.length) * 100}%` }}
                transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>

          <div className="ct2-stat-card ct2-stat-skor">
            <div className="ct2-stat-shimmer" />
            <div className="ct2-stat-icon-wrap skor">
              <span className="material-symbols-outlined">emoji_events</span>
            </div>
            <div className="ct2-stat-value">
              <AnimatedNumber target={rataGame} />
            </div>
            <div className="ct2-stat-label">Rata-rata Skor</div>
            <div className="ct2-stat-ring">
              <svg viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke="#f97316" strokeWidth="3"
                  strokeLinecap="round" transform="rotate(-90 18 18)"
                  initial={{ strokeDasharray: '0 97.5' }}
                  animate={{ strokeDasharray: `${rataGame * 0.975} 97.5` }}
                  transition={{ duration: 1.5, delay: 0.5, ease: [0.22, 1, 0.36, 1] }} />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* ══════ DASHBOARD 2-COL GRID ══════ */}
        <div className="ct2-dashboard">

        {/* ── LEFT COLUMN: Filter + Cards ── */}
        <div className="ct2-panel-left">

        {/* Filter tabs */}
        <motion.div className="ct2-filter-row"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}>
          {FILTER_TABS.map(tab => (
            <button key={tab.key} className={`ct2-filter-btn ${filter === tab.key ? 'active' : ''}`}
              onClick={() => setFilter(tab.key)} type="button">
              {filter === tab.key && (
                <motion.div className="ct2-filter-bg" layoutId="filterBg"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
              <span className="ct2-filter-label">{tab.label}</span>
              <span className="ct2-filter-count">{tab.count}</span>
            </button>
          ))}
        </motion.div>

        {/* ══════ SECTION 2: Accordion Cards ══════ */}
        <div className="ct2-cards">
          <AnimatePresence mode="popLayout">
            {filteredPerubahan.map((p, i) => {
              const isOpen = openCards.has(p.id);
              const matchingGame = GAME_DATA.find(g => g.phaseType === p.id);
              const stepId = matchingGame?.stepId || p.id;
              const skorGame = progres.skor?.[stepId] || 0;
              const sudahMain = progres.selesai?.includes(stepId);
              const isSerap = p.kalor === 'serap';

              return (
                <motion.div key={p.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, delay: i * 0.06 }}
                  className={`ct2-card ${isOpen ? 'ct2-card-open' : ''}`}>

                  <button className="ct2-card-head" onClick={() => toggleCard(p.id)} type="button">
                    <span className="ct2-card-emoji">{p.emoji}</span>
                    <div className="ct2-card-title-wrap">
                      <h3>{p.label}</h3>
                      <span className="ct2-card-sub">{NAMA_WUJUD[p.dari]} → {NAMA_WUJUD[p.ke]}</span>
                    </div>
                    {sudahMain && <span className="ct2-card-skor">{skorGame}</span>}
                    <span className={`material-symbols-outlined ct2-chevron ${isOpen ? 'ct2-chevron-up' : ''}`}>expand_more</span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div className="ct2-card-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                        <div className="ct2-body-inner">
                          <div className="ct2-body-grid">
                            {/* LEFT: Particle Animation */}
                            <div className="ct2-body-left">
                              <div className="ct2-particle-box">
                                <ParticleAnimation processId={p.id} />
                              </div>
                            </div>

                            {/* RIGHT: Notes + Example */}
                            <div className="ct2-body-right">
                              {/* Kalor badge */}
                              <div className={`ct2-kalor ${isSerap ? 'serap' : 'lepas'}`}>
                                <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                                  {isSerap ? 'local_fire_department' : 'ac_unit'}
                                </span>
                                {isSerap ? 'Menyerap Kalor' : 'Melepas Kalor'}
                              </div>

                              {/* Fakta */}
                              <div className="ct2-fakta">
                                <span className="ct2-fakta-icon">🔬</span>
                                <p>{FAKTA[p.id]}</p>
                              </div>

                              {/* Contoh */}
                              <div className="ct2-contoh">
                                <span className="ct2-contoh-icon">💡</span>
                                <p>Contoh: {p.contoh}</p>
                              </div>

                              {/* Scroll to beaker button */}
                              <button className="ct2-beaker-btn" onClick={() => scrollToBeaker(p.id)} type="button">
                                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>science</span>
                                Uji di Simulasi Beaker ↓
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        </div>{/* end ct2-panel-left */}

        {/* ── RIGHT COLUMN: Sticky Beaker Simulator ── */}
        <div className="ct2-panel-right">

        {/* ══════ SECTION 3: Interactive Beaker Simulator ══════ */}
        <motion.section className="ct2-sim-section" ref={beakerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}>

          <div className="ct2-sim-header">
            <span className="material-symbols-outlined ct2-sim-icon">science</span>
            <h2 className="ct2-sim-title">Simulasi Perubahan Wujud</h2>
          </div>

          <div className="ct2-sim-wrap">
            {/* Process selector grid */}
            <div className="ct2-sim-btns">
              {PERUBAHAN.map(p => (
                <button key={p.id} className={`ct2-sim-btn ${beakerAktif === p.id ? 'active' : ''}`}
                  onClick={() => { setBeakerAktif(p.id); setBeakerPlaying(true); }}
                  type="button">
                  <span>{p.emoji}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Controls */}
            <div className="ct2-sim-controls">
              <button className="ct2-ctrl-btn" onClick={() => setBeakerPlaying(v => !v)} type="button">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  {beakerPlaying ? 'pause' : 'play_arrow'}
                </span>
                {beakerPlaying ? 'Pause' : 'Play'}
              </button>

              <button className="ct2-ctrl-btn" onClick={() => setBeakerSpeed(s => s === 1 ? 2 : 1)} type="button">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>speed</span>
                {beakerSpeed}x
              </button>

              <button className={`ct2-ctrl-btn ${beakerMode === 'partikel' ? 'active' : ''}`}
                onClick={() => setBeakerMode(m => m === 'makro' ? 'partikel' : 'makro')} type="button">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  {beakerMode === 'makro' ? 'visibility' : 'bubble_chart'}
                </span>
                {beakerMode === 'makro' ? 'Visual Makro' : 'Tampilan Partikel'}
              </button>
            </div>

            {/* Beaker / Particle display */}
            <div className="ct2-sim-layout">
              <div className="ct2-sim-beaker-wrap">
                {beakerPlaying ? (
                  <AnimatePresence mode="wait">
                    <motion.div key={`${beakerAktif}-${beakerMode}`}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}>
                      {beakerMode === 'makro'
                        ? <BeakerScene aktif={beakerAktif} speed={beakerSpeed} />
                        : <BeakerParticleView aktif={beakerAktif} speed={beakerSpeed} />}
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="ct2-sim-paused">
                    <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'rgba(255,255,255,0.15)' }}>pause_circle</span>
                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, marginTop: 8 }}>Animasi dijeda</span>
                  </div>
                )}
              </div>

              <div className="ct2-sim-info">
                <AnimatePresence mode="wait">
                  <motion.div key={beakerAktif}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}>
                    {(() => {
                      const p = PERUBAHAN.find(x => x.id === beakerAktif);
                      const isSerap = p?.kalor === 'serap';
                      return (
                        <>
                          <div className="ct2-sim-dir">
                            <span className="ct2-sim-chip">{NAMA_WUJUD[p.dari]}</span>
                            <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)' }}>arrow_forward</span>
                            <span className="ct2-sim-chip">{NAMA_WUJUD[p.ke]}</span>
                          </div>
                          <div className={`ct2-sim-kalor ${isSerap ? 'serap' : 'lepas'}`}>
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                              {isSerap ? 'local_fire_department' : 'ac_unit'}
                            </span>
                            {isSerap ? 'Menyerap Kalor' : 'Melepas Kalor'}
                          </div>
                          <div className="ct2-sim-desc">
                            <div className="ct2-sim-desc-label">📖 Definisi</div>
                            <p>{FAKTA[p.id]}</p>
                          </div>
                          <div className="ct2-sim-desc contoh">
                            <div className="ct2-sim-desc-label">💡 Contoh</div>
                            <p>{p.contoh}</p>
                          </div>
                        </>
                      );
                    })()}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.section>

        </div>{/* end ct2-panel-right */}
        </div>{/* end ct2-dashboard */}

        {/* ══════ Actions ══════ */}
        <motion.section className="langkah-aksi"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6 }}>
          <button className="btn btn-primary" onClick={handleLanjut}>
            Lanjut ke Kuis →
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/beranda')}>
            Kembali ke Beranda
          </button>
        </motion.section>
      </main>
    </>
  );
}
