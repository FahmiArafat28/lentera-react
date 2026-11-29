import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Topbar from '../components/Topbar';
import { tandaiSelesai } from '../utils/progress';
import STIMULASI_DATA from '../data/stimulasi-data';
import '../assets/css/stimulasi.css';

/* ── Video imports ── */
import vidMencair from '../assets/video/mencair.mp4';
import vidMembeku from '../assets/video/membeku.mp4';
import vidMenguap from '../assets/video/menguap.mp4';
import vidMengembun from '../assets/video/mengembun.mp4';
import vidMenyublim from '../assets/video/menyublim.mp4';
import vidMengkristal from '../assets/video/mengkristal.mp4';

const VIDEO_MAP = {
  mencair: vidMencair,
  membeku: vidMembeku,
  menguap: vidMenguap,
  mengembun: vidMengembun,
  menyublim: vidMenyublim,
  mengkristal: vidMengkristal,
};

const EMOJI_MAP = {
  mencair: '🧊', membeku: '🍦',
  menguap: '👕', mengembun: '🥤',
  menyublim: '🪻', mengkristal: '❄️',
};

const WARNA_MAP = {
  mencair: { bg: 'rgba(239,68,68,0.10)', border: 'rgba(239,68,68,0.18)', text: '#f87171', glow: 'rgba(239,68,68,0.12)' },
  membeku: { bg: 'rgba(96,165,250,0.10)', border: 'rgba(96,165,250,0.18)', text: '#60a5fa', glow: 'rgba(96,165,250,0.12)' },
  menguap: { bg: 'rgba(251,191,36,0.10)', border: 'rgba(251,191,36,0.18)', text: '#fbbf24', glow: 'rgba(251,191,36,0.12)' },
  mengembun: { bg: 'rgba(34,197,94,0.10)', border: 'rgba(34,197,94,0.18)', text: '#22c55e', glow: 'rgba(34,197,94,0.12)' },
  menyublim: { bg: 'rgba(167,139,250,0.10)', border: 'rgba(167,139,250,0.18)', text: '#a78bfa', glow: 'rgba(167,139,250,0.12)' },
  mengkristal: { bg: 'rgba(129,230,217,0.10)', border: 'rgba(129,230,217,0.18)', text: '#81e6d9', glow: 'rgba(129,230,217,0.12)' },
};

const NAMA_PERUBAHAN = {
  mencair: 'Mencair', membeku: 'Membeku',
  menguap: 'Menguap', mengembun: 'Mengembun',
  menyublim: 'Menyublim', mengkristal: 'Mengkristal',
};

const ARAH_LABEL = {
  mencair: 'Padat → Cair', membeku: 'Cair → Padat',
  menguap: 'Cair → Gas', mengembun: 'Gas → Cair',
  menyublim: 'Padat → Gas', mengkristal: 'Gas → Padat',
};

const JUDUL_SLIDE = {
  mencair: 'Es Batu yang Perlahan Berair',
  membeku: 'Jus Buah Menjadi Es Loli',
  menguap: 'Baju Basah Kering di Jemuran',
  mengembun: 'Titik Air di Luar Gelas Es Teh',
  menyublim: 'Kapur Barus Mengecil di Lemari',
  mengkristal: 'Bunga Es di Dinding Freezer',
};

const DESKRIPSI = {
  mencair: 'Es batu menyerap panas dari lingkungan dan perlahan berubah menjadi air.',
  membeku: 'Jus jeruk cair yang dimasukkan ke ruang pembeku berubah keras menjadi es loli.',
  menguap: 'Pakaian basah sehabis dicuci mengering saat dijemur karena air berubah menjadi uap.',
  mengembun: 'Bagian luar gelas es teh tampak basah oleh butiran air meskipun gelas tidak bocor.',
  menyublim: 'Kapur barus padat di lemari pakaian lama-kelamaan habis tanpa pernah mencair.',
  mengkristal: 'Kristal salju tipis menempel di dinding freezer dari uap air yang langsung membeku.',
};

/* Poin pengamatan per fenomena */
const POIN_PENGAMATAN = {
  mencair: [
    'Perubahan suhu pada termometer',
    'Perubahan bentuk es batu menjadi air',
    'Pergerakan & jarak antar-partikel yang merenggang',
  ],
  membeku: [
    'Penurunan suhu cairan secara bertahap',
    'Perubahan tekstur dari cair menjadi keras',
    'Partikel yang semakin rapat dan teratur',
  ],
  menguap: [
    'Berkurangnya air pada pakaian basah',
    'Peran panas matahari dalam proses penguapan',
    'Partikel air yang bergerak cepat dan menyebar',
  ],
  mengembun: [
    'Munculnya titik-titik air di permukaan gelas',
    'Perbedaan suhu antara gelas dan udara sekitar',
    'Partikel gas yang melambat dan mendekat',
  ],
  menyublim: [
    'Kapur barus yang mengecil tanpa mencair',
    'Bau harum sebagai tanda adanya gas',
    'Partikel padat yang langsung terlepas menjadi gas',
  ],
  mengkristal: [
    'Terbentuknya kristal es tipis di dinding freezer',
    'Uap air yang langsung berubah tanpa menjadi cair',
    'Partikel gas yang langsung tersusun rapat',
  ],
};

export default function Stimulasi() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const tampilToast = useToast();
  const adalahGuru = sesi?.peran === 'guru';

  const [slide, setSlide] = useState(0);
  const [diamati, setDiamati] = useState(new Set());
  const [mounted, setMounted] = useState(false);
  const [faktaTerbuka, setFaktaTerbuka] = useState(false);
  const [tanyaTerbuka, setTanyaTerbuka] = useState(false);
  const [sedangPutar, setSedangPutar] = useState(false);
  const [checkedPoin, setCheckedPoin] = useState({});
  const [direction, setDirection] = useState(1);
  const videoRef = useRef(null);

  const total = STIMULASI_DATA.length;
  const data = STIMULASI_DATA[slide];
  const id = data.id;
  const isDiamati = diamati.has(id);
  const semuaDiamati = diamati.size >= total;
  const bisaLanjut = adalahGuru || semuaDiamati;
  const warna = WARNA_MAP[id];

  useEffect(() => { setMounted(true); }, []);

  /* Mark current slide as observed */
  const tandaiDiamati = useCallback(() => {
    setDiamati(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, [id]);

  /* Slide transition */
  function goTo(idx) {
    if (idx === slide || idx < 0 || idx >= total) return;
    setDirection(idx > slide ? 1 : -1);
    setSlide(idx);
    setFaktaTerbuka(false);
    setTanyaTerbuka(false);
    setSedangPutar(false);
  }

  function goNext() { goTo(slide + 1); }
  function goPrev() { goTo(slide - 1); }

  /* Reset video on slide change */
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      setSedangPutar(false);
    }
  }, [slide]);

  /* Handle video play */
  function handlePlay() {
    setSedangPutar(true);
    tandaiDiamati();
  }

  function handlePause() {
    setSedangPutar(false);
  }

  /* Poin pengamatan toggle */
  function togglePoin(fenomena, idx) {
    setCheckedPoin(prev => {
      const key = `${fenomena}-${idx}`;
      return { ...prev, [key]: !prev[key] };
    });
  }

  async function handleSelesai() {
    if (!bisaLanjut) return;
    if (sesi.peran === 'siswa') {
      await tandaiSelesai(sesi.nama, 'stimulasi');
    }
    navigate('/identifikasi');
  }

  /* Floating particles */
  function renderPartikel() {
    return (
      <div className="st-partikel-wrap" aria-hidden="true">
        {[...Array(6)].map((_, i) => (
          <div key={i} className={`st-partikel st-p${i + 1}`} />
        ))}
      </div>
    );
  }

  const arahKalorLabel = data.arahKalor === 'serap' ? 'Menyerap Kalor' : 'Melepas Kalor';
  const arahKalorIkon = data.arahKalor === 'serap' ? 'local_fire_department' : 'ac_unit';
  const arahKalorKelas = data.arahKalor === 'serap' ? 'st-serap' : 'st-lepas';

  /* Ambient glow color based on kalor direction */
  const glowColor = data.arahKalor === 'serap'
    ? 'rgba(254,166,25,0.15)'
    : 'rgba(96,165,250,0.15)';
  const glowColorStrong = data.arahKalor === 'serap'
    ? 'rgba(254,166,25,0.25)'
    : 'rgba(96,165,250,0.25)';

  const poinList = POIN_PENGAMATAN[id] || [];

  /* AnimatePresence variants */
  const slideVariants = {
    enter: (dir) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -40 : 40 }),
  };

  return (
    <>
      <Topbar judul="Stimulasi" />

      <div className={`st-page${mounted ? ' st-mounted' : ''}`}>
        {renderPartikel()}

        {/* ── Tab strip with layoutId ── */}
        <div className="st-strip">
          {STIMULASI_DATA.map((s, i) => {
            const isActive = i === slide;
            const isDone = diamati.has(s.id);
            return (
              <motion.button
                key={s.id}
                className={`st-strip-item${isDone ? ' st-strip-done' : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Fenomena: ${NAMA_PERUBAHAN[s.id]}`}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                {isActive && (
                  <motion.div
                    className="st-strip-active-bg"
                    layoutId="activeTab"
                    style={{
                      borderColor: WARNA_MAP[s.id].text,
                      background: WARNA_MAP[s.id].bg,
                      boxShadow: `0 0 16px ${WARNA_MAP[s.id].glow}`,
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="st-strip-emoji">{EMOJI_MAP[s.id]}</span>
                <span className={`st-strip-nama${isActive ? ' st-strip-nama-active' : ''}`}>
                  {NAMA_PERUBAHAN[s.id]}
                </span>
                {isDone && (
                  <motion.span
                    className="st-strip-check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500 }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 12, fontVariationSettings: "'FILL' 1", color: '#22c55e' }}>check_circle</span>
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* ── Progress bar ── */}
        <div className="st-progress-row">
          <div className="st-progress-track">
            <motion.div
              className="st-progress-fill"
              animate={{ width: `${(diamati.size / total) * 100}%` }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
            />
          </div>
          <span className="st-progress-label">{diamati.size}/{total}</span>
        </div>

        {/* ── Main card with AnimatePresence ── */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={id}
            className="st-card"
            style={{ '--card-accent': warna.text }}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Header */}
            <div className="st-card-header">
              <motion.span
                className="st-card-emoji"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                {EMOJI_MAP[id]}
              </motion.span>
              <div className="st-card-header-text">
                <h2 className="st-card-judul">{JUDUL_SLIDE[id]}</h2>
                <div className="st-badge-row">
                  <span className="st-badge" style={{ background: warna.bg, borderColor: warna.border, color: warna.text }}>
                    {ARAH_LABEL[id]}
                  </span>
                  <span className={`st-badge ${arahKalorKelas}`}>
                    <span className="material-symbols-outlined" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>{arahKalorIkon}</span>
                    {arahKalorLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Video with ambient glow */}
            <div
              className={`st-video-container${sedangPutar ? ' st-playing' : ''}`}
              style={{
                '--glow-color': glowColor,
                '--glow-strong': glowColorStrong,
              }}
            >
              <video
                ref={videoRef}
                className="st-video"
                controls
                playsInline
                preload="metadata"
                onPlay={handlePlay}
                onPause={handlePause}
                onEnded={handlePause}
              >
                <source src={VIDEO_MAP[id]} type="video/mp4" />
                Browser tidak mendukung video.
              </video>
              {!sedangPutar && !isDiamati && (
                <div className="st-video-overlay">
                  <span className="material-symbols-outlined st-play-icon">play_circle</span>
                  <span className="st-play-label">Tonton Video</span>
                </div>
              )}
            </div>

            {/* Description */}
            <p className="st-deskripsi">{DESKRIPSI[id]}</p>

            {/* Wujud change visualization */}
            <div className="st-wujud-flow">
              <div className="st-wujud-box">
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                  {data.sebelum === 'Padat' ? 'crop_square' : data.sebelum === 'Cair' ? 'water_drop' : 'cloud'}
                </span>
                <span className="st-wujud-label">{data.sebelum}</span>
              </div>
              <div className="st-wujud-arrow">
                <span className="material-symbols-outlined">trending_flat</span>
                <span className="st-wujud-proses">{NAMA_PERUBAHAN[id]}</span>
              </div>
              <div className="st-wujud-box">
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                  {data.sesudah === 'Padat' ? 'crop_square' : data.sesudah === 'Cair' ? 'water_drop' : 'cloud'}
                </span>
                <span className="st-wujud-label">{data.sesudah}</span>
              </div>
            </div>

            {/* ── Poin Pengamatan checklist ── */}
            <div className="st-poin-section">
              <div className="st-poin-header">
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#4361ee', fontVariationSettings: "'FILL' 1" }}>checklist</span>
                <span className="st-poin-title">Poin Pengamatan</span>
              </div>
              <div className="st-poin-list">
                {poinList.map((poin, idx) => {
                  const key = `${id}-${idx}`;
                  const checked = !!checkedPoin[key];
                  return (
                    <motion.button
                      key={key}
                      type="button"
                      className={`st-poin-item${checked ? ' st-poin-checked' : ''}`}
                      onClick={() => togglePoin(id, idx)}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span className={`st-poin-box${checked ? ' st-poin-box-on' : ''}`}>
                        {checked && (
                          <motion.span
                            className="material-symbols-outlined"
                            style={{ fontSize: 12, color: '#fff', fontVariationSettings: "'FILL' 1" }}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500 }}
                          >check</motion.span>
                        )}
                      </span>
                      <span className="st-poin-text">{poin}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Expandable: Pertanyaan Pemantik */}
            <button
              className={`st-expand-btn${tanyaTerbuka ? ' st-expand-open' : ''}`}
              onClick={() => setTanyaTerbuka(p => !p)}
              type="button"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#a78bfa' }}>help</span>
              <span>Pertanyaan Pemantik</span>
              <motion.span
                className="material-symbols-outlined st-expand-arrow"
                animate={{ rotate: tanyaTerbuka ? 180 : 0 }}
                transition={{ duration: 0.25 }}
              >expand_more</motion.span>
            </button>
            <div className={`st-expand-body${tanyaTerbuka ? ' st-expand-show' : ''}`}>
              <p className="st-expand-text">{data.tanya}</p>
              {data.petunjuk && (
                <div className="st-petunjuk">
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>lightbulb</span>
                  <span>{data.petunjuk}</span>
                </div>
              )}
            </div>

            {/* Expandable: Fakta Kunci */}
            <button
              className={`st-expand-btn${faktaTerbuka ? ' st-expand-open' : ''}`}
              onClick={() => setFaktaTerbuka(p => !p)}
              type="button"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#fbbf24' }}>auto_awesome</span>
              <span>Fakta Kunci</span>
              <motion.span
                className="material-symbols-outlined st-expand-arrow"
                animate={{ rotate: faktaTerbuka ? 180 : 0 }}
                transition={{ duration: 0.25 }}
              >expand_more</motion.span>
            </button>
            <div className={`st-expand-body${faktaTerbuka ? ' st-expand-show' : ''}`}>
              <p className="st-expand-text">{data.faktaKunci}</p>
            </div>

            {/* Amati / Done */}
            {!isDiamati ? (
              <motion.button
                className="st-btn-amati"
                type="button"
                onClick={tandaiDiamati}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>visibility</span>
                Tandai Sudah Diamati
              </motion.button>
            ) : (
              <motion.div
                className="st-sudah-diamati"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                Sudah Diamati
              </motion.div>
            )}

            {/* ── Bottom navigation (inside card) ── */}
            <div className="st-card-nav">
              <motion.button
                className="st-card-nav-btn"
                onClick={goPrev}
                disabled={slide === 0}
                whileHover={slide > 0 ? { x: -2 } : undefined}
                whileTap={slide > 0 ? { scale: 0.95 } : undefined}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
                Sebelumnya
              </motion.button>

              <span className="st-card-nav-dot">
                {STIMULASI_DATA.map((_, i) => (
                  <span key={i} className={`st-dot${i === slide ? ' st-dot-active' : ''}${diamati.has(STIMULASI_DATA[i].id) ? ' st-dot-done' : ''}`} />
                ))}
              </span>

              {slide < total - 1 ? (
                <motion.button
                  className="st-card-nav-btn st-card-nav-next"
                  onClick={goNext}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Selanjutnya
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
                </motion.button>
              ) : (
                <motion.button
                  className={`st-card-nav-btn st-card-nav-selesai${bisaLanjut ? '' : ' disabled'}`}
                  onClick={handleSelesai}
                  disabled={!bisaLanjut}
                  whileHover={bisaLanjut ? { scale: 1.02 } : undefined}
                  whileTap={bisaLanjut ? { scale: 0.97 } : undefined}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
                  {bisaLanjut ? 'Lanjut' : `${diamati.size}/${total}`}
                </motion.button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
