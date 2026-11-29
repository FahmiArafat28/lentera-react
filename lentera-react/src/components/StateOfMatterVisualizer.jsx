// npm install framer-motion lucide-react

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Snowflake, ArrowRight } from 'lucide-react';

/* ═══════════ Data ═══════════ */

const PROSES = [
  {
    id: 'mencair', label: 'Mencair', emoji: '🧊',
    dari: 'Padat', ke: 'Cair', kalor: 'serap',
    definisi: 'Perubahan wujud dari padat menjadi cair akibat menyerap kalor (panas).',
    contoh: 'Es batu yang mencair dalam gelas saat cuaca panas.',
  },
  {
    id: 'membeku', label: 'Membeku', emoji: '❄️',
    dari: 'Cair', ke: 'Padat', kalor: 'lepas',
    definisi: 'Perubahan wujud dari cair menjadi padat karena melepas kalor.',
    contoh: 'Air yang dimasukkan ke freezer berubah menjadi es batu.',
  },
  {
    id: 'menguap', label: 'Menguap', emoji: '♨️',
    dari: 'Cair', ke: 'Gas', kalor: 'serap',
    definisi: 'Perubahan wujud dari cair menjadi gas karena menyerap kalor.',
    contoh: 'Air mendidih di panci berubah menjadi uap.',
  },
  {
    id: 'mengembun', label: 'Mengembun', emoji: '💧',
    dari: 'Gas', ke: 'Cair', kalor: 'lepas',
    definisi: 'Perubahan wujud dari gas menjadi cair karena melepas kalor.',
    contoh: 'Embun pagi yang menempel di dedaunan.',
  },
  {
    id: 'menyublim', label: 'Menyublim', emoji: '💨',
    dari: 'Padat', ke: 'Gas', kalor: 'serap',
    definisi: 'Perubahan wujud dari padat langsung menjadi gas tanpa melalui fase cair.',
    contoh: 'Kapur barus yang lama-kelamaan mengecil dan habis.',
  },
  {
    id: 'mengkristal', label: 'Mengkristal', emoji: '✨',
    dari: 'Gas', ke: 'Padat', kalor: 'lepas',
    definisi: 'Perubahan wujud dari gas langsung menjadi padat tanpa melalui fase cair.',
    contoh: 'Salju terbentuk dari uap air di atmosfer yang membeku.',
  },
];

const SCENE = {
  mencair:     { water: [0.15, 0.55], ice: [1, 0.12], bubbles: 4,  steam: 0 },
  membeku:     { water: [0.55, 0.15], ice: [0.12, 1], bubbles: 0,  steam: 0 },
  menguap:     { water: [0.55, 0.08], ice: null,       bubbles: 7,  steam: 10 },
  mengembun:   { water: [0.08, 0.55], ice: null,       bubbles: 0,  steam: 7 },
  menyublim:   { water: null,         ice: [1, 0.06],  bubbles: 0,  steam: 10 },
  mengkristal: { water: null,         ice: [0.06, 1],  bubbles: 0,  steam: 7 },
};

const BK = { left: 65, right: 215, top: 60, bot: 288, w: 150, h: 228 };
function toY(level) { return BK.bot - level * BK.h; }

/* ═══════════ Inline Styles ═══════════ */

const S = {
  wrap: {
    borderRadius: 20,
    marginTop: 24,
    padding: '24px 20px',
    background: 'linear-gradient(145deg, rgba(15,23,42,0.85), rgba(15,23,42,0.6))',
    border: '1px solid rgba(99,102,241,0.15)',
    backdropFilter: 'blur(12px)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
  },
  title: {
    fontSize: 15,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.92)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    letterSpacing: '0.01em',
  },
  btnRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 8,
    marginBottom: 20,
  },
  btn: (active) => ({
    padding: '8px 6px',
    borderRadius: 14,
    fontSize: 12,
    fontWeight: 600,
    border: active ? '1.5px solid rgba(96,165,250,0.5)' : '1px solid rgba(255,255,255,0.08)',
    background: active
      ? 'linear-gradient(135deg, rgba(67,97,238,0.3), rgba(139,92,246,0.25))'
      : 'rgba(255,255,255,0.03)',
    color: active ? '#e0e7ff' : 'rgba(255,255,255,0.5)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    boxShadow: active ? '0 4px 20px rgba(67,97,238,0.2), inset 0 1px 0 rgba(255,255,255,0.1)' : 'none',
    outline: 'none',
  }),
  layout: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    alignItems: 'center',
  },
  beakerWrap: {
    width: '100%',
    maxWidth: 280,
    padding: '16px 12px',
    borderRadius: 18,
    background: 'linear-gradient(135deg, rgba(67,97,238,0.06), rgba(139,92,246,0.06))',
    border: '1px solid rgba(255,255,255,0.04)',
  },
  panelWrap: {
    width: '100%',
  },
  dirChip: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '5px 12px',
    borderRadius: 10,
    fontSize: 12,
    fontWeight: 700,
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.88)',
    letterSpacing: '0.02em',
  },
  dirArrow: {
    color: 'rgba(255,255,255,0.25)',
    margin: '0 6px',
  },
  kalorBadge: (serap) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '5px 14px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 700,
    marginTop: 10,
    marginBottom: 14,
    background: serap ? 'rgba(239,68,68,0.12)' : 'rgba(56,189,248,0.12)',
    color: serap ? '#fca5a5' : '#67e8f9',
    border: `1px solid ${serap ? 'rgba(239,68,68,0.15)' : 'rgba(56,189,248,0.15)'}`,
  }),
  card: {
    borderRadius: 14,
    padding: '14px 16px',
    marginBottom: 10,
    background: 'linear-gradient(145deg, rgba(255,255,255,0.04), rgba(255,255,255,0.015))',
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(6px)',
  },
  cardLabel: {
    fontSize: '0.6rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    color: 'rgba(255,255,255,0.3)',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 13,
    lineHeight: 1.65,
    color: 'rgba(255,255,255,0.75)',
    margin: 0,
  },
};

/* ═══════════ Responsive CSS ═══════════ */
const RESPONSIVE_CSS = `
  @media (min-width: 520px) {
    .som-layout { flex-direction: row !important; align-items: flex-start; }
    .som-beaker { width: 46%; flex-shrink: 0; }
    .som-panel  { flex: 1; min-width: 0; }
  }
`;

/* ═══════════ Beaker SVG ═══════════ */

function BeakerScene({ aktif, scene, isSerap }) {
  const kalorColor = isSerap ? '#ef4444' : '#38bdf8';
  const wFrom = scene.water ? toY(scene.water[0]) : BK.bot;
  const wTo   = scene.water ? toY(scene.water[1]) : BK.bot;
  const hasWater = !!scene.water;
  const hasIce = !!scene.ice;

  const bubbles = useMemo(() =>
    Array.from({ length: scene.bubbles || 0 }, (_, i) => ({
      cx: 95 + ((i * 21) % 100),
      r: 2 + (i % 3) * 1.2,
      delay: i * 0.35,
      dur: 1.2 + (i % 3) * 0.4,
    })),
  [aktif]);

  const steams = useMemo(() =>
    Array.from({ length: scene.steam || 0 }, (_, i) => ({
      cx: 88 + ((i * 17) % 110),
      r: 3 + (i % 4),
      delay: i * 0.25,
      dur: 2 + (i % 3) * 0.5,
    })),
  [aktif]);

  const steamBaseY = hasWater ? Math.min(wFrom, wTo) : 180;

  return (
    <svg viewBox="0 0 280 340" style={{ width: '100%', display: 'block' }}
         role="img" aria-label={`Simulasi ${aktif}`}>
      <defs>
        <clipPath id="bkClip">
          <path d="M 67 60 L 67 270 Q 67 288 85 288 L 195 288 Q 213 288 213 270 L 213 60 Z" />
        </clipPath>
        <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#2563eb" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="iceG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="beakerStroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Background glow */}
      <motion.ellipse cx="140" cy="190" rx="90" ry="115"
        fill={kalorColor} opacity={0.04}
        animate={{ opacity: [0.02, 0.07, 0.02] }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Beaker body */}
      <path
        d="M 65 58 L 65 270 Q 65 290 85 290 L 195 290 Q 215 290 215 270 L 215 58"
        fill="none" stroke="url(#beakerStroke)" strokeWidth="2.8" strokeLinecap="round"
      />
      {/* Glass reflections */}
      <line x1="70" y1="80" x2="70" y2="260" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
      <line x1="210" y1="80" x2="210" y2="260" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
      {/* Rim + spout */}
      <line x1="48" y1="58" x2="65" y2="58" stroke="url(#beakerStroke)" strokeWidth="2.8" />
      <line x1="215" y1="58" x2="232" y2="58" stroke="url(#beakerStroke)" strokeWidth="2.8" />
      <path d="M 48 58 Q 44 48 50 40" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
      {/* Graduation */}
      {[0.25, 0.5, 0.75].map((lv) => (
        <g key={lv}>
          <line x1="65" y1={toY(lv)} x2="80" y2={toY(lv)}
                stroke="#475569" strokeWidth="1" opacity="0.3" />
          <text x="84" y={toY(lv) + 3} fontSize="7" fill="#475569" opacity="0.3">
            {Math.round(lv * 100)}
          </text>
        </g>
      ))}

      {/* Contents */}
      <g clipPath="url(#bkClip)">
        <AnimatePresence mode="wait">
          <motion.g key={aktif}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Water */}
            {hasWater && (
              <>
                <motion.rect x="67" width="146" height="300"
                  fill="url(#waterG)"
                  animate={{ y: [wFrom, wTo] }}
                  transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
                <motion.g
                  animate={{ y: [wFrom - 4, wTo - 4] }}
                  transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                >
                  <motion.path
                    d="M 60 4 Q 85 -6 115 4 Q 145 14 175 4 Q 200 -4 220 4 L 220 -20 L 60 -20 Z"
                    fill="#0a1628"
                    animate={{ x: [-10, 10] }}
                    transition={{ duration: 2.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                  />
                </motion.g>
                {/* Surface shimmer */}
                <motion.g
                  animate={{ y: [wFrom - 1, wTo - 1] }}
                  transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                >
                  <motion.line x1="90" y1="0" x2="140" y2="0"
                    stroke="rgba(255,255,255,0.15)" strokeWidth="1"
                    animate={{ opacity: [0.1, 0.25, 0.1], x1: [85, 100], x2: [135, 155] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                </motion.g>
              </>
            )}

            {/* Ice cubes */}
            {hasIce && (
              <motion.g
                animate={{
                  opacity: [scene.ice[0] > 0.5 ? 1 : 0.1, scene.ice[1] > 0.5 ? 1 : 0.1],
                  y: [0, scene.ice[1] < scene.ice[0] ? 14 : -14],
                }}
                transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
              >
                {/* Three cubes with slightly different rotations */}
                <rect x="100" y="190" width="30" height="30" rx="5"
                      fill="url(#iceG)" stroke="#bfdbfe" strokeWidth="1.2"
                      transform="rotate(-10 115 205)" />
                <rect x="145" y="205" width="26" height="26" rx="5"
                      fill="url(#iceG)" stroke="#bfdbfe" strokeWidth="1.2"
                      transform="rotate(14 158 218)" />
                <rect x="112" y="230" width="32" height="32" rx="5"
                      fill="url(#iceG)" stroke="#bfdbfe" strokeWidth="1.2"
                      transform="rotate(-6 128 246)" />
                {/* Ice shine */}
                <line x1="106" y1="196" x2="118" y2="196" stroke="#fff" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
                <line x1="150" y1="211" x2="160" y2="211" stroke="#fff" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
                <line x1="118" y1="236" x2="132" y2="236" stroke="#fff" strokeWidth="1.5" opacity="0.35" strokeLinecap="round" />
              </motion.g>
            )}

            {/* Bubbles */}
            {bubbles.map((b, i) => (
              <motion.circle key={`b${i}`}
                cx={b.cx} r={b.r}
                fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"
                animate={{ cy: [BK.bot - 20, Math.min(wFrom, wTo) + 10], opacity: [0.6, 0] }}
                transition={{ duration: b.dur, repeat: Infinity, delay: b.delay, ease: 'easeOut' }}
              />
            ))}

            {/* Steam */}
            {steams.map((s, i) => (
              <motion.circle key={`s${i}`}
                cx={s.cx}
                fill="rgba(226,232,240,0.18)"
                animate={{
                  cy: [steamBaseY - 5, 10],
                  r: [s.r, s.r * 2.5],
                  opacity: [0.45, 0],
                }}
                transition={{ duration: s.dur, repeat: Infinity, delay: s.delay, ease: 'easeOut' }}
              />
            ))}
          </motion.g>
        </AnimatePresence>
      </g>

      {/* Heat arrows */}
      {[155, 200, 245].map((y, i) => (
        <motion.g key={`arr${i}`}
          animate={{ opacity: [0.2, 0.75, 0.2] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.35, ease: 'easeInOut' }}
          filter="url(#glow)"
        >
          {isSerap ? (
            <>
              <line x1="24" y1={y} x2="54" y2={y} stroke={kalorColor} strokeWidth="2" />
              <polygon points={`54,${y - 4} 63,${y} 54,${y + 4}`} fill={kalorColor} />
            </>
          ) : (
            <>
              <line x1="54" y1={y} x2="24" y2={y} stroke={kalorColor} strokeWidth="2" />
              <polygon points={`24,${y - 4} 15,${y} 24,${y + 4}`} fill={kalorColor} />
            </>
          )}
        </motion.g>
      ))}

      {/* Kalor label */}
      <motion.text x="6" y="275" fill={kalorColor} fontSize="8" fontWeight="700"
        animate={{ opacity: [0.35, 0.85, 0.35] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      >
        {isSerap ? '🔥 Kalor' : '❄️ Kalor'}
      </motion.text>

      {/* Heat/cold source */}
      {isSerap ? (
        <motion.g animate={{ opacity: [0.35, 0.75, 0.35], y: [0, -2, 0] }}
          transition={{ duration: 1.4, repeat: Infinity }}>
          <ellipse cx="140" cy="305" rx="50" ry="5" fill="#ef4444" opacity="0.18" />
          <text x="140" y="330" textAnchor="middle" fontSize="20">🔥</text>
        </motion.g>
      ) : (
        <motion.g animate={{ opacity: [0.35, 0.75, 0.35] }}
          transition={{ duration: 1.6, repeat: Infinity }}>
          <ellipse cx="140" cy="305" rx="50" ry="5" fill="#38bdf8" opacity="0.15" />
          <text x="140" y="330" textAnchor="middle" fontSize="20">❄️</text>
        </motion.g>
      )}
    </svg>
  );
}

/* ═══════════ Main Component ═══════════ */

export default function StateOfMatterVisualizer() {
  const [aktif, setAktif] = useState('mencair');
  const proses = PROSES.find(p => p.id === aktif);
  const scene = SCENE[aktif];
  const isSerap = proses.kalor === 'serap';

  return (
    <div style={S.wrap}>
      <style>{RESPONSIVE_CSS}</style>

      {/* Title */}
      <div style={S.title}>
        <span style={{ fontSize: 18 }}>🔬</span>
        <span>Simulasi Perubahan Wujud</span>
      </div>

      {/* Process buttons — 3x2 grid */}
      <div style={S.btnRow}>
        {PROSES.map(p => (
          <button key={p.id}
            onClick={() => setAktif(p.id)}
            type="button"
            style={S.btn(aktif === p.id)}
          >
            <span>{p.emoji}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {/* Layout: beaker + panel */}
      <div className="som-layout" style={S.layout}>

        {/* Beaker */}
        <div className="som-beaker" style={S.beakerWrap}>
          <BeakerScene aktif={aktif} scene={scene} isSerap={isSerap} />
        </div>

        {/* Education panel */}
        <div className="som-panel" style={S.panelWrap}>
          <AnimatePresence mode="wait">
            <motion.div key={aktif}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {/* Direction chips */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                <span style={S.dirChip}>{proses.dari}</span>
                <ArrowRight size={14} style={S.dirArrow} />
                <span style={S.dirChip}>{proses.ke}</span>
              </div>

              {/* Kalor badge */}
              <div style={S.kalorBadge(isSerap)}>
                {isSerap ? <Flame size={13} /> : <Snowflake size={13} />}
                {isSerap ? 'Menyerap Kalor' : 'Melepas Kalor'}
              </div>

              {/* Definisi */}
              <div style={S.card}>
                <div style={S.cardLabel}>📖 Definisi</div>
                <p style={S.cardText}>{proses.definisi}</p>
              </div>

              {/* Contoh */}
              <div style={{ ...S.card, marginBottom: 0 }}>
                <div style={S.cardLabel}>💡 Contoh Sehari-hari</div>
                <p style={S.cardText}>{proses.contoh}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
