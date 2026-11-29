import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import Topbar from '../components/Topbar';
import { muatProgres } from '../utils/storage';
import { tandaiSelesai } from '../utils/progress';
import { GAME_DATA } from '../data/game-data';

/* ═══════════════════════════════════════════════════════
   INJECTED STYLES (keyframes, responsive)
   ═══════════════════════════════════════════════════════ */

const INJECTED_CSS = `
@keyframes ks-dash-flow {
  to { stroke-dashoffset: -24; }
}
@keyframes ks-pulse-node {
  0%, 100% { r: 30; opacity: 1; }
  50% { r: 34; opacity: 0.75; }
}
@keyframes ks-fire-pulse {
  0%, 100% { transform: scale(1); opacity: 0.9; }
  50% { transform: scale(1.18); opacity: 1; }
}
@keyframes ks-ice-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes ks-shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes ks-glow-warm {
  0%, 100% { box-shadow: 0 0 12px rgba(239,68,68,0.15), inset 0 0 12px rgba(239,68,68,0.04); }
  50% { box-shadow: 0 0 24px rgba(239,68,68,0.25), inset 0 0 20px rgba(239,68,68,0.08); }
}
@keyframes ks-glow-cool {
  0%, 100% { box-shadow: 0 0 12px rgba(67,97,238,0.15), inset 0 0 12px rgba(67,97,238,0.04); }
  50% { box-shadow: 0 0 24px rgba(67,97,238,0.25), inset 0 0 20px rgba(67,97,238,0.08); }
}

@media (max-width: 600px) {
  .ks-flip-grid { grid-template-columns: 1fr !important; }
  .ks-skor-row { flex-direction: column !important; gap: 8px !important; }
  .ks-flow-row { flex-direction: column !important; gap: 14px !important; }
}
`;

/* ═══════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════ */

const RANGKUMAN = [
  { nama: 'Mencair', dari: 'Padat', ke: 'Cair', sebab: 'Menyerap kalor', contoh: ['Es batu menjadi air saat terkena suhu ruangan', 'Es krim meleleh saat dipegang'], ikon: '🔥', warna: '#f97316', arah: 'serap' },
  { nama: 'Membeku', dari: 'Cair', ke: 'Padat', sebab: 'Melepas kalor', contoh: ['Air berubah menjadi es batu di dalam freezer', 'Genangan air membeku saat musim dingin'], ikon: '❄️', warna: '#38bdf8', arah: 'lepas' },
  { nama: 'Menguap', dari: 'Cair', ke: 'Gas', sebab: 'Menyerap kalor', contoh: ['Baju basah mengering dijemur di bawah matahari', 'Air dalam panci mendidih dan menguap'], ikon: '🔥', warna: '#f97316', arah: 'serap' },
  { nama: 'Mengembun', dari: 'Gas', ke: 'Cair', sebab: 'Melepas kalor', contoh: ['Titik-titik air muncul di luar gelas berisi es', 'Embun pagi menempel pada daun'], ikon: '❄️', warna: '#38bdf8', arah: 'lepas' },
  { nama: 'Menyublim', dari: 'Padat', ke: 'Gas', sebab: 'Menyerap kalor', contoh: ['Kapur barus di lemari pakaian lama-lama habis', 'Es kering (dry ice) langsung berubah jadi asap'], ikon: '🔥', warna: '#f97316', arah: 'serap' },
  { nama: 'Mengkristal', dari: 'Gas', ke: 'Padat', sebab: 'Melepas kalor', contoh: ['Bunga es terbentuk di dinding freezer', 'Salju terbentuk dari uap air di atmosfer'], ikon: '❄️', warna: '#38bdf8', arah: 'lepas' },
];

/* ═══════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════ */

/* ── CountUp: angka naik dari 0 ke target ── */
function CountUp({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (target === 0) { setVal(0); return; }
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return val;
}

/* ── Peta Alur Perubahan Wujud (Horizontal Flow Map) ── */

const COLOR_SERAP = '#f97316';
const COLOR_LEPAS = '#38bdf8';

const PROSES_DATA = {
  mencair:     { nama: 'Mencair',     dari: 'Padat', ke: 'Cair',  kalor: 'Menyerap Kalor', ikon: '🔥', arah: 'serap', contoh: ['Es batu menjadi air saat terkena suhu ruangan', 'Es krim meleleh saat dipegang'], penjelasan: 'Zat padat berubah menjadi cair karena menyerap panas dari lingkungan.' },
  membeku:     { nama: 'Membeku',     dari: 'Cair',  ke: 'Padat', kalor: 'Melepas Kalor',   ikon: '❄️', arah: 'lepas', contoh: ['Air berubah menjadi es batu di dalam freezer', 'Genangan air membeku saat musim dingin'], penjelasan: 'Zat cair berubah menjadi padat karena melepaskan panas ke lingkungan.' },
  menguap:     { nama: 'Menguap',     dari: 'Cair',  ke: 'Gas',   kalor: 'Menyerap Kalor', ikon: '🔥', arah: 'serap', contoh: ['Baju basah mengering dijemur di bawah matahari', 'Air dalam panci mendidih dan menguap'], penjelasan: 'Zat cair berubah menjadi gas karena menyerap panas dari lingkungan.' },
  mengembun:   { nama: 'Mengembun',   dari: 'Gas',   ke: 'Cair',  kalor: 'Melepas Kalor',   ikon: '❄️', arah: 'lepas', contoh: ['Titik-titik air muncul di luar gelas berisi es', 'Embun pagi menempel pada daun'], penjelasan: 'Zat gas berubah menjadi cair karena melepaskan panas ke lingkungan.' },
  menyublim:   { nama: 'Menyublim',   dari: 'Padat', ke: 'Gas',   kalor: 'Menyerap Kalor', ikon: '🔥', arah: 'serap', contoh: ['Kapur barus di lemari pakaian lama-lama habis', 'Es kering (dry ice) langsung berubah jadi asap'], penjelasan: 'Zat padat berubah langsung menjadi gas tanpa melewati wujud cair.' },
  mengkristal: { nama: 'Mengkristal', dari: 'Gas',   ke: 'Padat', kalor: 'Melepas Kalor',   ikon: '❄️', arah: 'lepas', contoh: ['Bunga es terbentuk di dinding freezer', 'Salju terbentuk dari uap air di atmosfer'], penjelasan: 'Zat gas berubah langsung menjadi padat tanpa melewati wujud cair.' },
};

// Which state cards glow when a process is selected
const HIGHLIGHT_MAP = {
  mencair: ['padat', 'cair'], membeku: ['cair', 'padat'],
  menguap: ['cair', 'gas'],   mengembun: ['gas', 'cair'],
  menyublim: ['padat', 'gas'], mengkristal: ['gas', 'padat'],
};

/* -- State card (Padat/Cair/Gas) -- */
function WujudCard({ id, emoji, label, highlighted, animStyle }) {
  return (
    <motion.div
      animate={highlighted
        ? { scale: 1.04, boxShadow: '0 0 24px rgba(99,102,241,0.35), inset 0 0 16px rgba(99,102,241,0.08)' }
        : { scale: 1, boxShadow: '0 0 0px transparent' }
      }
      transition={{ duration: 0.3 }}
      style={FM.stateCard}
    >
      <motion.span
        animate={animStyle}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ fontSize: 32, lineHeight: 1, display: 'inline-block' }}
      >
        {emoji}
      </motion.span>
      <span style={{ fontSize: 14, fontWeight: 800, color: '#fff', marginTop: 6 }}>{label}</span>
    </motion.div>
  );
}

/* -- Process pill button -- */
function ProsesPill({ id, label, arah, isActive, onClick, direction }) {
  const isSerap = arah === 'serap';
  const color = isSerap ? COLOR_SERAP : COLOR_LEPAS;
  const arrow = direction === 'right' ? ' →' : '← ';

  return (
    <motion.button
      onClick={onClick}
      animate={isActive
        ? { scale: 1.06, boxShadow: `0 0 18px ${isSerap ? 'rgba(249,115,22,0.45)' : 'rgba(56,189,248,0.45)'}` }
        : { scale: 1, boxShadow: '0 0 0px transparent' }
      }
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.25 }}
      style={{
        ...FM.pill,
        borderColor: isActive ? color : (isSerap ? 'rgba(249,115,22,0.25)' : 'rgba(56,189,248,0.25)'),
        background: isActive
          ? (isSerap ? 'rgba(249,115,22,0.15)' : 'rgba(56,189,248,0.15)')
          : 'rgba(255,255,255,0.03)',
        color: isActive ? color : (isSerap ? 'rgba(249,115,22,0.7)' : 'rgba(56,189,248,0.7)'),
      }}
    >
      {direction === 'left' && (
        <motion.span
          animate={{ x: [0, -4, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ display: 'inline-block' }}
        >←</motion.span>
      )}
      {' '}{label}{' '}
      {direction === 'right' && (
        <motion.span
          animate={{ x: [0, 4, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ display: 'inline-block' }}
        >→</motion.span>
      )}
    </motion.button>
  );
}

/* -- Full Flow Map component -- */
function FlowMap({ selected, onSelect }) {
  const hl = selected ? HIGHLIGHT_MAP[selected] || [] : [];

  return (
    <div style={FM.container}>
      {/* Legend */}
      <div style={FM.legend}>
        <div style={FM.legendItem}>
          <span style={{ ...FM.legendDot, background: COLOR_SERAP }} />
          <span style={FM.legendText}>Menyerap Kalor (+)</span>
        </div>
        <div style={FM.legendItem}>
          <span style={{ ...FM.legendDot, background: COLOR_LEPAS }} />
          <span style={FM.legendText}>Melepas Kalor (-)</span>
        </div>
      </div>

      {/* Main row: Padat ⇄ Cair ⇄ Gas */}
      <div className="ks-flow-row" style={FM.mainRow}>
        <WujudCard
          id="padat" emoji="🧊" label="Padat"
          highlighted={hl.includes('padat')}
          animStyle={{ y: [0, -4, 0] }}
        />

        <div style={FM.connectorCol}>
          <ProsesPill id="mencair" label="Mencair" arah="serap" direction="right"
            isActive={selected === 'mencair'} onClick={() => onSelect(selected === 'mencair' ? null : 'mencair')} />
          <ProsesPill id="membeku" label="Membeku" arah="lepas" direction="left"
            isActive={selected === 'membeku'} onClick={() => onSelect(selected === 'membeku' ? null : 'membeku')} />
        </div>

        <WujudCard
          id="cair" emoji="💧" label="Cair"
          highlighted={hl.includes('cair')}
          animStyle={{ scale: [1, 1.08, 1] }}
        />

        <div style={FM.connectorCol}>
          <ProsesPill id="menguap" label="Menguap" arah="serap" direction="right"
            isActive={selected === 'menguap'} onClick={() => onSelect(selected === 'menguap' ? null : 'menguap')} />
          <ProsesPill id="mengembun" label="Mengembun" arah="lepas" direction="left"
            isActive={selected === 'mengembun'} onClick={() => onSelect(selected === 'mengembun' ? null : 'mengembun')} />
        </div>

        <WujudCard
          id="gas" emoji="☁️" label="Gas"
          highlighted={hl.includes('gas')}
          animStyle={{ y: [0, -3, 0], rotate: [0, 3, 0] }}
        />
      </div>

      {/* Bottom bridge: Menyublim ⇄ Mengkristal */}
      <div style={FM.bridge}>
        {/* Left dashed connector */}
        <div style={FM.dashedLine} />
        <div style={FM.bridgeCenter}>
          <ProsesPill id="menyublim" label="Menyublim" arah="serap" direction="right"
            isActive={selected === 'menyublim'} onClick={() => onSelect(selected === 'menyublim' ? null : 'menyublim')} />
          <ProsesPill id="mengkristal" label="Mengkristal" arah="lepas" direction="left"
            isActive={selected === 'mengkristal'} onClick={() => onSelect(selected === 'mengkristal' ? null : 'mengkristal')} />
        </div>
        {/* Right dashed connector */}
        <div style={FM.dashedLine} />
      </div>
      <div style={FM.bridgeLabel}>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: 600 }}>Padat ⇄ Gas (langsung)</span>
      </div>

      {/* Detail panel */}
      <AnimatePresence mode="wait">
        {selected && PROSES_DATA[selected] && (
          <FlowDetail key={selected} data={PROSES_DATA[selected]} />
        )}
      </AnimatePresence>
    </div>
  );
}

/* -- Detail card shown below flow map -- */
function FlowDetail({ data }) {
  const isSerap = data.arah === 'serap';
  const accent = isSerap ? COLOR_SERAP : COLOR_LEPAS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      style={{
        ...FM.detailCard,
        borderColor: isSerap ? 'rgba(249,115,22,0.25)' : 'rgba(56,189,248,0.25)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <span style={{
          fontSize: 22, width: 40, height: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 12,
          background: isSerap ? 'rgba(249,115,22,0.12)' : 'rgba(56,189,248,0.12)',
        }}>{data.ikon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>{data.nama}</div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
            {data.dari} → {data.ke}
          </div>
        </div>
        <span style={{
          fontSize: 10, fontWeight: 700,
          padding: '4px 12px', borderRadius: 20,
          background: isSerap ? 'rgba(249,115,22,0.15)' : 'rgba(56,189,248,0.15)',
          color: accent,
        }}>
          {data.kalor}
        </span>
      </div>

      {/* Penjelasan */}
      <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.55)', lineHeight: 1.55, margin: '0 0 8px' }}>
        {data.penjelasan}
      </p>

      {/* Contoh */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {data.contoh.map((c, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', gap: 8,
            fontSize: 12.5, color: 'rgba(255,255,255,0.65)', lineHeight: 1.5,
          }}>
            <span style={{ color: accent, fontWeight: 700, flexShrink: 0 }}>•</span>
            <span>{c}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* Flow Map styles */
const FM = {
  container: {
    display: 'flex', flexDirection: 'column', gap: 16,
  },
  legend: {
    display: 'flex', gap: 16, flexWrap: 'wrap',
  },
  legendItem: {
    display: 'flex', alignItems: 'center', gap: 6,
  },
  legendDot: {
    width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
  },
  legendText: {
    fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: 600,
  },
  mainRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
    flexWrap: 'wrap',
  },
  stateCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    width: 90, height: 100, borderRadius: 18,
    background: 'rgba(255,255,255,0.04)',
    border: '1.5px solid rgba(99,102,241,0.2)',
    flexShrink: 0,
    transition: 'box-shadow 0.3s',
  },
  connectorCol: {
    display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center',
    flexShrink: 0, minWidth: 110,
  },
  pill: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
    padding: '7px 14px', borderRadius: 20,
    border: '1.5px solid', fontSize: 12, fontWeight: 700,
    cursor: 'pointer', fontFamily: 'inherit', outline: 'none',
    WebkitAppearance: 'none', whiteSpace: 'nowrap',
    transition: 'background 0.25s, border-color 0.25s, color 0.25s',
  },
  bridge: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
    marginTop: 4,
  },
  dashedLine: {
    flex: 1, maxWidth: 60, height: 0,
    borderTop: '2px dashed rgba(255,255,255,0.12)',
  },
  bridgeCenter: {
    display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center',
  },
  bridgeLabel: {
    textAlign: 'center', marginTop: -6,
  },
  detailCard: {
    padding: '14px 16px', marginTop: 4,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16,
  },
};

/* ── FlipCard3D: kartu bolak-balik dengan framer-motion ── */
function FlipCard3D({ item, flipped, onFlip }) {
  const isSerap = item.arah === 'serap';
  const glowAnim = isSerap ? 'ks-glow-warm 3s ease-in-out infinite' : 'ks-glow-cool 3s ease-in-out infinite';
  const iconAnim = isSerap ? 'ks-fire-pulse 1.5s ease-in-out infinite' : 'ks-ice-spin 4s linear infinite';

  return (
    <motion.div
      style={{ ...S.flipOuter, perspective: 1000 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        style={S.flipInner}
        onClick={onFlip}
      >
        {/* Front */}
        <div style={{
          ...S.flipFace,
          ...S.flipFront,
          borderColor: isSerap ? 'rgba(249,115,22,0.2)' : 'rgba(56,189,248,0.2)',
          animation: glowAnim,
        }}>
          <span style={{ fontSize: 32, display: 'inline-block', animation: iconAnim }}>
            {item.ikon}
          </span>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#fff', margin: '8px 0 2px' }}>
            {item.nama}
          </h3>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 600, margin: 0 }}>
            {item.dari} → {item.ke}
          </p>
          {/* Flip indicator */}
          <span style={{
            position: 'absolute', top: 10, right: 12,
            fontSize: 14, opacity: 0.3,
          }}>↻</span>
          <span style={{
            fontSize: 10, color: 'rgba(255,255,255,0.25)', marginTop: 10, fontWeight: 600,
          }}>Tap untuk balik</span>
        </div>

        {/* Back */}
        <div style={{
          ...S.flipFace,
          ...S.flipBack,
          background: isSerap
            ? 'linear-gradient(135deg, #7c2d12, #c2410c)'
            : 'linear-gradient(135deg, #0c4a6e, #0284c7)',
        }}>
          <h4 style={{ fontSize: 14, fontWeight: 800, margin: '0 0 10px', color: '#fff' }}>
            {item.nama}
          </h4>
          <div style={S.backRow}>
            <span style={S.backLabel}>Proses</span>
            <span style={S.backVal}>{item.dari} → {item.ke}</span>
          </div>
          <div style={S.backRow}>
            <span style={S.backLabel}>Kalor</span>
            <span style={{
              ...S.backBadge,
              background: isSerap ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.15)',
            }}>{item.sebab}</span>
          </div>
          <div style={{ ...S.backRow, flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
            <span style={S.backLabel}>Contoh</span>
            {(Array.isArray(item.contoh) ? item.contoh : [item.contoh]).map((c, i) => (
              <span key={i} style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', lineHeight: 1.45 }}>
                • {c}
              </span>
            ))}
          </div>
          <span style={{
            position: 'absolute', bottom: 10, right: 12,
            fontSize: 10, opacity: 0.5, color: '#fff', fontWeight: 600,
          }}>Tap untuk balik ↻</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB CONTENT VARIANTS
   ═══════════════════════════════════════════════════════ */

const tabContentVar = {
  initial: { opacity: 0, scale: 0.97, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: -12 },
};

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */

export default function Kesimpulan() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const [tab, setTab] = useState('diagram');
  const [progres, setProgres] = useState(null);
  const [selectedArrow, setSelectedArrow] = useState('mencair');
  const [flippedCards, setFlippedCards] = useState({});
  const [skorVisible, setSkorVisible] = useState(false);
  const skorRef = useRef(null);

  // Inject styles
  useEffect(() => {
    const id = 'ks-injected-css';
    if (!document.getElementById(id)) {
      const el = document.createElement('style');
      el.id = id;
      el.textContent = INJECTED_CSS;
      document.head.appendChild(el);
    }
  }, []);

  // Load progress
  useEffect(() => {
    (async () => {
      const p = await muatProgres(sesi.nama);
      setProgres(p);
      await tandaiSelesai(sesi.nama, 'kesimpulan');
    })();
  }, [sesi.nama]);

  // IntersectionObserver for score count-up
  useEffect(() => {
    if (!skorRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setSkorVisible(true); },
      { threshold: 0.3 }
    );
    obs.observe(skorRef.current);
    return () => obs.disconnect();
  }, [progres]);

  // Scores
  const gameStepIds = GAME_DATA.map(g => g.stepId);
  const skorGames = gameStepIds.map(sid => progres?.skor?.[sid] || 0);
  const rataGame = gameStepIds.length > 0 ? Math.round(skorGames.reduce((a, b) => a + b, 0) / gameStepIds.length) : 0;
  const skorKuis = progres?.skor?.kuis || 0;
  const skorAkhir = Math.round((rataGame + skorKuis) / 2);



  const toggleFlip = useCallback((nama) => {
    setFlippedCards(prev => ({ ...prev, [nama]: !prev[nama] }));
  }, []);

  const flipAll = useCallback(() => {
    const allFlipped = RANGKUMAN.every(r => flippedCards[r.nama]);
    if (allFlipped) {
      setFlippedCards({});
    } else {
      const next = {};
      RANGKUMAN.forEach((r, i) => {
        setTimeout(() => {
          setFlippedCards(prev => ({ ...prev, [r.nama]: true }));
        }, i * 100);
      });
    }
  }, [flippedCards]);

  const TABS = [
    { key: 'diagram', icon: 'account_tree', label: 'Diagram' },
    { key: 'kartu', icon: 'style', label: 'Kartu' },
  ];

  return (
    <>
      <Topbar judul="Kesimpulan" />
      <main className="isi langkah-isi kesimpulan-isi" style={{ paddingBottom: 40 }}>

        {/* ── Hero ── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', padding: '24px 0 16px' }}
        >
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: 6, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Kesimpulan Pembelajaran
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.6 }}>
            Ringkasan materi perubahan wujud benda
          </p>
        </motion.section>

        {/* ── Tab Switcher with sliding pill ── */}
        <div style={S.tabWrap}>
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); if (t.key === 'diagram') setSelectedArrow('mencair'); }}
              style={{
                ...S.tabBtn,
                color: tab === t.key ? '#fff' : '#94a3b8',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {tab === t.key && (
                <motion.div
                  layoutId="ks-tab-pill"
                  style={S.tabPill}
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="material-symbols-outlined" style={{ fontSize: 16, verticalAlign: -3, position: 'relative', zIndex: 2 }}>
                {t.icon}
              </span>
              <span style={{ position: 'relative', zIndex: 2 }}> {t.label}</span>
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        <AnimatePresence mode="wait">
          {tab === 'diagram' && (
            <motion.div
              key="tab-diagram"
              variants={tabContentVar}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <div style={S.diagramWrap}>
                <FlowMap selected={selectedArrow} onSelect={setSelectedArrow} />
              </div>
            </motion.div>
          )}

          {tab === 'kartu' && (
            <motion.div
              key="tab-kartu"
              variants={tabContentVar}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              {/* Flip all button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={flipAll}
                  style={S.flipAllBtn}
                >
                  ↻ {RANGKUMAN.every(r => flippedCards[r.nama]) ? 'Tutup Semua' : 'Balik Semua Kartu'}
                </motion.button>
              </div>

              <div className="ks-flip-grid" style={S.flipGrid}>
                {RANGKUMAN.map((r, i) => (
                  <motion.div
                    key={r.nama}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.4 }}
                  >
                    <FlipCard3D
                      item={r}
                      flipped={!!flippedCards[r.nama]}
                      onFlip={() => toggleFlip(r.nama)}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Skor Akhir ── */}
        {progres && (
          <motion.section
            ref={skorRef}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            style={{ marginTop: 28 }}
          >
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: 14, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Skor Akhir
            </h2>
            <div className="ks-skor-row" style={S.skorRow}>
              {[
                { label: 'Rata-rata Game', val: rataGame, color: '#4361ee', isAkhir: false },
                { label: 'Skor Kuis', val: skorKuis, color: '#a855f7', isAkhir: false },
                { label: 'Skor Akhir', val: skorAkhir, color: '#22c55e', isAkhir: true },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.12, duration: 0.4 }}
                  style={{
                    ...S.skorCard,
                    ...(s.isAkhir ? S.skorCardAkhir : {}),
                  }}
                >
                  <div style={{ fontSize: '1.4rem', fontWeight: 900, color: s.color, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    {skorVisible ? <CountUp target={s.val} duration={1200 + i * 300} /> : 0}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2, fontWeight: 600 }}>
                    {s.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* ── Tombol Kembali ── */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.4 }}
          style={{ textAlign: 'center', marginTop: 20 }}
        >
          <motion.button
            whileHover={{ scale: 1.04, boxShadow: '0 0 24px rgba(67,97,238,0.4)' }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate('/beranda')}
            style={S.homeBtn}
          >
            Kembali ke Beranda
          </motion.button>
        </motion.section>
      </main>
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════ */

const glass = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 16,
};

const S = {
  /* Tab switcher */
  tabWrap: {
    display: 'flex',
    gap: 4,
    padding: 4,
    borderRadius: 14,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    padding: '10px 12px',
    border: 'none',
    borderRadius: 10,
    background: 'transparent',
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
    position: 'relative',
    outline: 'none',
    WebkitAppearance: 'none',
  },
  tabPill: {
    position: 'absolute',
    inset: 0,
    borderRadius: 10,
    background: '#4361ee',
    boxShadow: '0 2px 8px rgba(67,97,238,0.3)',
    zIndex: 0,
  },

  /* Diagram */
  diagramWrap: {
    ...glass,
    borderRadius: 20,
    padding: '20px 16px',
    minHeight: 280,
  },

  /* Detail card */
  detailCard: {
    ...glass,
    padding: '14px 16px',
    marginTop: 12,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 16,
  },

  /* Flip cards */
  flipGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: 14,
  },
  flipAllBtn: {
    padding: '6px 14px',
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.04)',
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
    outline: 'none',
    WebkitAppearance: 'none',
  },
  flipOuter: {
    cursor: 'pointer',
    minHeight: 180,
  },
  flipInner: {
    width: '100%',
    height: '100%',
    minHeight: 180,
    position: 'relative',
    transformStyle: 'preserve-3d',
  },
  flipFace: {
    position: 'absolute',
    inset: 0,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    borderRadius: 18,
    padding: 18,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
  },
  flipFront: {
    background: 'rgba(255,255,255,0.03)',
    border: '2px solid',
    color: '#e2e8f0',
  },
  flipBack: {
    transform: 'rotateY(180deg)',
    color: '#fff',
    padding: '16px 14px',
    alignItems: 'flex-start',
    textAlign: 'left',
    gap: 8,
  },
  backRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  backLabel: {
    fontSize: 10,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    minWidth: 44,
  },
  backVal: {
    fontSize: 13,
    fontWeight: 600,
    color: '#fff',
  },
  backBadge: {
    fontSize: 11,
    fontWeight: 700,
    padding: '2px 10px',
    borderRadius: 10,
    color: '#fff',
  },

  /* Skor */
  skorRow: {
    display: 'flex',
    gap: 10,
  },
  skorCard: {
    flex: 1,
    textAlign: 'center',
    padding: '16px 10px',
    borderRadius: 16,
    ...glass,
  },
  skorCardAkhir: {
    background: 'linear-gradient(135deg, rgba(34,197,94,0.06), rgba(34,197,94,0.02))',
    border: '1px solid rgba(34,197,94,0.15)',
    backgroundSize: '200% 100%',
    animation: 'ks-shimmer 3s ease-in-out infinite',
    backgroundImage: 'linear-gradient(90deg, rgba(34,197,94,0.02) 0%, rgba(34,197,94,0.1) 50%, rgba(34,197,94,0.02) 100%)',
  },

  /* Home button */
  homeBtn: {
    padding: '14px 32px',
    borderRadius: 14,
    border: 'none',
    background: 'linear-gradient(135deg, #4361ee, #7c3aed)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
    outline: 'none',
    boxShadow: '0 4px 16px rgba(67,97,238,0.25)',
    WebkitAppearance: 'none',
  },
};
