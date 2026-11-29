import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Topbar from '../components/Topbar';
import { GAME_DATA } from '../data/game-data';
import { tandaiSelesai, LANGKAH } from '../utils/progress';
import { muatProgres, simpanProgres } from '../utils/storage';
import { ObjectIcon, ZoneIcon, TitleIcon, IceCubeIcon } from '../components/CustomScienceIcons';
import '../assets/css/game.css';

/* Zone ambient type → effects class */
const ZONE_FX = {
  fire: 'gm2-fx-panas',
  'sun-clothesline': 'gm2-fx-panas',
  'hot-pot': 'gm2-fx-panas',
  freezer: 'gm2-fx-dingin',
  'iced-glass': 'gm2-fx-dingin',
  table: 'gm2-fx-netral',
  cabinet: 'gm2-fx-netral',
  meja: 'gm2-fx-netral',
};

const CONFETTI_COLORS = ['#4361ee','#22c55e','#f59e0b','#ef4444','#a78bfa','#60a5fa','#f472b6','#34d399'];

function buatConfetti() {
  return Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    delay: Math.random() * 0.8,
    dur: 1.5 + Math.random() * 1.5,
    size: 5 + Math.random() * 7,
  }));
}

/* Animated score count-up */
function CountUp({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <>{val}</>;
}

/* Animated particle dots for explanation */
function PartikelAnimasi({ tipe, size = 90 }) {
  const count = tipe === 'Gas' ? 8 : 12;
  const getAnim = (i) => {
    if (tipe === 'Padat') {
      return {
        x: [0, (i % 2 === 0 ? 1 : -1) * 1.5, 0],
        y: [0, (i % 3 === 0 ? 1 : -1) * 1.5, 0],
      };
    }
    if (tipe === 'Cair') {
      const angle = (i / count) * Math.PI * 2;
      return {
        x: [0, Math.cos(angle) * 8, Math.sin(angle) * 5, 0],
        y: [0, Math.sin(angle) * 8, Math.cos(angle) * 5, 0],
      };
    }
    // Gas
    return {
      x: [0, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 25, 0],
      y: [0, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 25, 0],
    };
  };

  const getPos = (i) => {
    if (tipe === 'Padat') {
      const cols = 4;
      const sp = size / (cols + 1);
      const col = i % cols;
      const row = Math.floor(i / cols);
      return { left: sp * (col + 1) - 5, top: sp * (row + 1) + 5 };
    }
    if (tipe === 'Cair') {
      const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.3;
      const r = 18 + (i % 3) * 7;
      return { left: size / 2 + Math.cos(angle) * r - 5, top: size / 2 + Math.sin(angle) * r - 5 };
    }
    // Gas
    return {
      left: 10 + Math.random() * (size - 20),
      top: 10 + Math.random() * (size - 20),
    };
  };

  const dur = tipe === 'Padat' ? 1.2 : tipe === 'Cair' ? 2.5 : 1.8;
  const dotColor = tipe === 'Padat' ? '#60a5fa' : tipe === 'Cair' ? '#38bdf8' : '#a78bfa';

  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      {Array.from({ length: count }, (_, i) => {
        const pos = getPos(i);
        return (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${dotColor}, ${dotColor}88)`,
              boxShadow: `0 0 6px ${dotColor}44`,
              left: pos.left,
              top: pos.top,
            }}
            animate={getAnim(i)}
            transition={{
              duration: dur,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.08,
            }}
          />
        );
      })}
      <span style={{
        position: 'absolute',
        bottom: -4,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 10,
        color: 'rgba(148,163,184,0.5)',
        whiteSpace: 'nowrap',
        fontFamily: 'Nunito Sans',
      }}>
        {tipe === 'Padat' ? 'Rapat & teratur' : tipe === 'Cair' ? 'Renggang & mengalir' : 'Bebas & cepat'}
      </span>
    </div>
  );
}

export default function Game() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const tampilToast = useToast();

  const gameId = parseInt(id, 10);
  const game = GAME_DATA.find(g => g.id === gameId);
  const gameIndex = GAME_DATA.findIndex(g => g.id === gameId);

  const [jumlahSalah, setJumlahSalah] = useState(0);
  const [selesai, setSelesai] = useState(false);
  const [skor, setSkor] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackBenar, setFeedbackBenar] = useState(false);
  const [shakeZone, setShakeZone] = useState(null);
  const [answeredZone, setAnsweredZone] = useState(null);
  const [confetti, setConfetti] = useState([]);
  const [gameSelesai, setGameSelesai] = useState([]);
  const [hoverZone, setHoverZone] = useState(null);
  const [reacting, setReacting] = useState(false);
  const [mounted, setMounted] = useState(false);

  const dragRef = useRef({ el: null, startX: 0, startY: 0, offX: 0, offY: 0 });

  useEffect(() => {
    (async () => {
      if (!sesi?.nama) return;
      const p = await muatProgres(sesi.nama);
      if (p?.selesai) {
        const done = GAME_DATA
          .filter(g => p.selesai.includes(g.stepId))
          .map(g => g.id);
        setGameSelesai(done);
      }
    })();
  }, [sesi?.nama]);

  useEffect(() => {
    setJumlahSalah(0);
    setSelesai(false);
    setSkor(0);
    setFeedbackMsg('');
    setFeedbackBenar(false);
    setShakeZone(null);
    setAnsweredZone(null);
    setConfetti([]);
    setHoverZone(null);
    setReacting(false);
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, [id]);

  if (!game) {
    return (
      <>
        <Topbar judul="Game" />
        <main className="gm2-page"><p style={{ color: '#94a3b8', textAlign: 'center', paddingTop: 40 }}>Game tidak ditemukan.</p></main>
      </>
    );
  }

  const hasil = game.hasil;

  /* ── Hit test against zone elements ── */
  function hitTest(el) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (const z of game.zones) {
      const zEl = document.querySelector(`[data-zone="${z.id}"]`);
      if (!zEl) continue;
      const zr = zEl.getBoundingClientRect();
      if (cx >= zr.left && cx <= zr.right && cy >= zr.top && cy <= zr.bottom) return z;
    }
    return null;
  }

  function findHoverZone(el) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (const z of game.zones) {
      const zEl = document.querySelector(`[data-zone="${z.id}"]`);
      if (!zEl) continue;
      const zr = zEl.getBoundingClientRect();
      if (cx >= zr.left && cx <= zr.right && cy >= zr.top && cy <= zr.bottom) return z.id;
    }
    return null;
  }

  /* ── Drag handlers ── */
  function handlePointerDown(e) {
    if (selesai || answeredZone || reacting) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    dragRef.current = { el, startX: rect.left, startY: rect.top, offX: e.clientX - rect.left, offY: e.clientY - rect.top };
    el.style.position = 'fixed';
    el.style.zIndex = '999';
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.width = `${rect.width}px`;
    el.style.pointerEvents = 'none';
    el.style.transition = 'none';
    el.classList.add('gm2-dragging');
  }

  function handlePointerMove(e) {
    const d = dragRef.current;
    if (!d.el) return;
    e.preventDefault();
    d.el.style.left = `${e.clientX - d.offX}px`;
    d.el.style.top = `${e.clientY - d.offY}px`;
    setHoverZone(findHoverZone(d.el));
  }

  async function handlePointerUp(e) {
    const d = dragRef.current;
    if (!d.el) return;
    e.preventDefault();
    d.el.releasePointerCapture(e.pointerId);
    const zone = hitTest(d.el);
    d.el.style.position = '';
    d.el.style.zIndex = '';
    d.el.style.left = '';
    d.el.style.top = '';
    d.el.style.width = '';
    d.el.style.pointerEvents = '';
    d.el.style.transition = '';
    d.el.classList.remove('gm2-dragging');
    dragRef.current = { el: null, startX: 0, startY: 0, offX: 0, offY: 0 };
    setHoverZone(null);

    if (!zone) { setFeedbackMsg(''); return; }

    if (zone.benar) {
      setFeedbackBenar(true);
      setFeedbackMsg(zone.pesan);
      setAnsweredZone(zone.id);
      setReacting(true);
      setConfetti(buatConfetti());

      const skorHitung = Math.max(40, 100 - 20 * jumlahSalah);
      setSkor(skorHitung);

      const p = await muatProgres(sesi.nama);
      if (p) {
        const stepId = game.stepId;
        const skorLama = p.skor?.[stepId] || 0;
        if (skorHitung > skorLama) {
          p.skor = { ...p.skor, [stepId]: skorHitung };
          p.rincian = { ...p.rincian, [stepId]: { salah: jumlahSalah, benar: 1 } };
          await simpanProgres(sesi.nama, p);
        }
        await tandaiSelesai(sesi.nama, stepId);
      }

      setTimeout(() => { setSelesai(true); setConfetti([]); setReacting(false); }, 1800);
    } else {
      setJumlahSalah(prev => prev + 1);
      setFeedbackBenar(false);
      setFeedbackMsg(zone.pesan);
      setShakeZone(zone.id);
      setTimeout(() => setShakeZone(null), 600);
    }
  }

  /* ── Tap-to-select alternative ── */
  function handleZoneTap(zone) {
    if (selesai || answeredZone || reacting) return;
    if (zone.benar) {
      setFeedbackBenar(true);
      setFeedbackMsg(zone.pesan);
      setAnsweredZone(zone.id);
      setReacting(true);
      setConfetti(buatConfetti());
      const skorHitung = Math.max(40, 100 - 20 * jumlahSalah);
      setSkor(skorHitung);
      (async () => {
        const p = await muatProgres(sesi.nama);
        if (p) {
          const stepId = game.stepId;
          const skorLama = p.skor?.[stepId] || 0;
          if (skorHitung > skorLama) {
            p.skor = { ...p.skor, [stepId]: skorHitung };
            p.rincian = { ...p.rincian, [stepId]: { salah: jumlahSalah, benar: 1 } };
            await simpanProgres(sesi.nama, p);
          }
          await tandaiSelesai(sesi.nama, stepId);
        }
      })();
      setTimeout(() => { setSelesai(true); setConfetti([]); setReacting(false); }, 1800);
    } else {
      setJumlahSalah(prev => prev + 1);
      setFeedbackBenar(false);
      setFeedbackMsg(zone.pesan);
      setShakeZone(zone.id);
      setTimeout(() => setShakeZone(null), 600);
    }
  }

  function nextStep() {
    const stepId = game.stepId;
    const idx = LANGKAH.findIndex(l => l.id === stepId);
    if (idx >= 0 && idx < LANGKAH.length - 1) {
      navigate(LANGKAH[idx + 1].jalur);
    } else {
      navigate('/beranda');
    }
  }

  return (
    <>
      <Topbar judul={game.judul || 'Praktik'} />

      <main className={`gm2-page${mounted ? ' gm2-mounted' : ''}`}>
        {/* Ambient particles */}
        <div className="gm2-ambient" aria-hidden="true">
          {['🔬','⚗️','🧪','✨','💡','🔥'].map((e, i) => (
            <span key={i} className={`gm2-amb gm2-amb-${i + 1}`}>{e}</span>
          ))}
        </div>

        {/* Confetti */}
        {confetti.length > 0 && (
          <div className="gm2-confetti-wrap">
            {confetti.map(c => (
              <div key={c.id} className="gm2-confetti" style={{
                left: `${c.left}%`, background: c.color, width: c.size, height: c.size,
                animationDelay: `${c.delay}s`, animationDuration: `${c.dur}s`,
              }} />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {!selesai ? (
            /* ══════════════ EXPERIMENT STAGE ══════════════ */
            <motion.div
              key={`play-${id}`}
              className="gm2-stage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {/* ── Top header bar ── */}
              <div className="gm2-topbar">
                <div className="gm2-topbar-left">
                  <span className="gm2-step-label">Praktik {gameIndex + 1} dari {GAME_DATA.length}</span>
                  <div className={`gm2-kalor-tag ${hasil.arahKalor}`}>
                    <span className="material-symbols-outlined" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>
                      {hasil.arahKalor === 'serap' ? 'local_fire_department' : 'ac_unit'}
                    </span>
                    {hasil.arahKalor === 'serap' ? 'Menyerap Kalor' : 'Melepas Kalor'}
                  </div>
                </div>
                <div className="gm2-topbar-right">
                  <div className="gm2-step-dots">
                    {GAME_DATA.map((g, i) => (
                      <div
                        key={g.id}
                        className={`gm2-sdot${g.id === gameId ? ' aktif' : ''}${gameSelesai.includes(g.id) ? ' selesai' : ''}`}
                        onClick={() => navigate(`/game/${g.id}`)}
                        title={g.judul}
                      >
                        {gameSelesai.includes(g.id) ? '✓' : i + 1}
                      </div>
                    ))}
                  </div>
                  <div className={`gm2-salah-counter${jumlahSalah > 0 ? ' has-error' : ''}`}>
                    <span className="material-symbols-outlined" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                      {jumlahSalah > 0 ? 'heart_broken' : 'favorite'}
                    </span>
                    Kesalahan: {jumlahSalah}
                  </div>
                </div>
              </div>

              {/* ── Experiment title ── */}
              <div className="gm2-title-row">
                <motion.div
                  className="gm2-title-emoji"
                  animate={{ y: [0, -6, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <TitleIcon phaseType={game.phaseType} size={36} />
                </motion.div>
                <div>
                  <h1 className="gm2-title">{game.judul}</h1>
                  <p className="gm2-subtitle">{game.instruksi}</p>
                </div>
              </div>

              {/* ── Feedback toast ── */}
              <AnimatePresence>
                {feedbackMsg && (
                  <motion.div
                    className={`gm2-feedback ${feedbackBenar ? 'benar' : 'salah'}`}
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>
                      {feedbackBenar ? 'check_circle' : 'cancel'}
                    </span>
                    {feedbackMsg}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── Experiment workspace ── */}
              <div className="gm2-workspace">
                {/* Draggable object */}
                {!answeredZone && (
                  <div className="gm2-benda-area">
                    <motion.div
                      className="gm2-benda"
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      style={{ touchAction: 'none' }}
                      animate={{
                        y: [0, -6, 0],
                        boxShadow: [
                          '0 4px 20px rgba(67,97,238,0.15)',
                          '0 12px 32px rgba(67,97,238,0.25)',
                          '0 4px 20px rgba(67,97,238,0.15)',
                        ],
                      }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <span className="gm2-benda-ikon"><ObjectIcon type={game.objectIcon} size={64} /></span>
                      <span className="gm2-benda-nama">{game.objectName}</span>
                      <span className="gm2-benda-hint">
                        <span className="material-symbols-outlined" style={{ fontSize: 13 }}>info</span>
                        {game.objectHint}
                      </span>
                      <span className="gm2-drag-label">
                        <span className="material-symbols-outlined" style={{ fontSize: 13 }}>drag_indicator</span>
                        Seret atau klik zona di bawah
                      </span>
                    </motion.div>

                    <motion.div
                      className="gm2-down-arrow"
                      animate={{ y: [0, 6, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 24 }}>keyboard_double_arrow_down</span>
                    </motion.div>
                  </div>
                )}

                {/* Reaction animation in correct zone */}
                {reacting && answeredZone && (
                  <motion.div
                    className="gm2-reacting-overlay"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="gm2-react-emoji"><TitleIcon phaseType={game.phaseType} size={48} /></div>
                    <div className="gm2-react-arrow">→</div>
                    <div className="gm2-react-emoji">
                      {hasil.arahKalor === 'serap'
                        ? <ObjectIcon type="juice-glass" size={48} />
                        : <IceCubeIcon size={48} />}
                    </div>
                    <p className="gm2-react-label">{hasil.perubahan}!</p>
                  </motion.div>
                )}

                {/* Drop zones */}
                <div className="gm2-zones">
                  {game.zones.map(z => {
                    const fxClass = ZONE_FX[z.iconType] || 'gm2-fx-netral';
                    const isHover = hoverZone === z.id;
                    const isShake = shakeZone === z.id;
                    const isCorrect = answeredZone === z.id;
                    return (
                      <motion.div
                        key={z.id}
                        className={`gm2-zone ${fxClass}${isShake ? ' gm2-shake' : ''}${isCorrect ? ' gm2-correct' : ''}${isHover ? ' gm2-zone-hover' : ''}`}
                        data-zone={z.id}
                        onClick={() => handleZoneTap(z)}
                        whileHover={{ scale: 1.03, y: -4 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        {/* Ambient particles inside zone */}
                        <div className="gm2-zone-fx" aria-hidden="true" />

                        <div className="gm2-zone-ikon"><ZoneIcon type={z.iconType} size={52} /></div>
                        <h3 className="gm2-zone-nama">{z.label}</h3>
                        <p className="gm2-zone-sub">{z.sublabel}</p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>

          ) : (
            /* ══════════════ RESULTS ══════════════ */
            <motion.div
              key={`hasil-${id}`}
              className="gm2-hasil-wrap"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <div className="gm2-hasil-grid">
                {/* ── Left: Score & Actions ── */}
                <div className="gm2-hasil-left">
                  <motion.div
                    className="gm2-hasil-emoji"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  >
                    <TitleIcon phaseType={game.phaseType} size={56} />
                  </motion.div>

                  <h1 className="gm2-hasil-title">Hebat, Benar!</h1>

                  <div className="gm2-skor-display">
                    <span className="gm2-skor-num"><CountUp target={skor} /></span>
                    <span className="gm2-skor-max">/ 100</span>
                  </div>

                  <p className="gm2-skor-detail">Kesalahan: {jumlahSalah}</p>

                  <div className="gm2-aksi">
                    <motion.button
                      className="gm2-btn-lanjut"
                      onClick={nextStep}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <motion.span
                        className="material-symbols-outlined"
                        style={{ fontSize: 18 }}
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      >arrow_forward</motion.span>
                      Lanjut
                    </motion.button>
                    <motion.button
                      className="gm2-btn-beranda"
                      onClick={() => navigate('/beranda')}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>home</span>
                      Kembali ke Beranda
                    </motion.button>
                  </div>
                </div>

                {/* ── Right: Explanation ── */}
                <div className="gm2-hasil-right">
                  <div className="gm2-explain-card">
                    <div className="gm2-explain-header">
                      <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
                      <span>Kenapa Bisa Terjadi?</span>
                    </div>

                    {/* Wujud flow */}
                    <div className="gm2-wujud-flow">
                      <div className="gm2-wujud-box sebelum">{hasil.sebelum}</div>
                      <div className={`gm2-wujud-arrow ${hasil.arahKalor}`}>
                        <motion.span
                          className="material-symbols-outlined"
                          animate={{ x: [0, 4, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        >arrow_forward</motion.span>
                        <span className="gm2-wujud-label">{hasil.perubahan}</span>
                      </div>
                      <div className="gm2-wujud-box sesudah">{hasil.sesudah}</div>
                    </div>

                    {/* Animated particle comparison */}
                    <div className="gm2-partikel-compare">
                      <div className="gm2-partikel-col">
                        <PartikelAnimasi tipe={hasil.sebelum} />
                        <span className="gm2-partikel-label">{hasil.sebelum}</span>
                      </div>
                      <div className="gm2-partikel-col">
                        <PartikelAnimasi tipe={hasil.sesudah} />
                        <span className="gm2-partikel-label">{hasil.sesudah}</span>
                      </div>
                    </div>

                    {/* Kalor badge */}
                    <div className={`gm2-kalor-badge ${hasil.arahKalor}`}>
                      <span className="material-symbols-outlined" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>
                        {hasil.arahKalor === 'serap' ? 'local_fire_department' : 'ac_unit'}
                      </span>
                      {hasil.arahKalor === 'serap' ? 'Menyerap Kalor ☀️' : 'Melepas Kalor ❄️'}
                    </div>

                    <p className="gm2-explain-text">{hasil.penjelasan}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
