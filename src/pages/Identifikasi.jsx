import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Topbar from '../components/Topbar';
import { tandaiSelesai } from '../utils/progress';
import { muatProgres, simpanProgres } from '../utils/storage';
import '../assets/css/identifikasi.css';

const PEMANDU = [
  { emoji: '🔍', teks: 'Saya menduga benda berubah wujud karena ', warna: 'id-chip-biru' },
  { emoji: '🧪', teks: 'Menurut saya, penyebab benda berubah wujud adalah ', warna: 'id-chip-ungu' },
  { emoji: '🌡️', teks: 'Saya pikir kalau benda dipanaskan atau didinginkan, maka ', warna: 'id-chip-hijau' },
];

const PERTANYAAN = [
  {
    no: 1, emoji: '☀️',
    teks: 'Apa yang terjadi pada es batu saat diletakkan di bawah sinar matahari?',
    petunjuk: 'Coba bayangkan: kamu taruh es batu di piring, lalu tinggal di bawah terik matahari. Apa yang kamu lihat setelah 10 menit?',
    warnaGrad: 'rgba(254,196,25,0.06)', warnaBorder: 'rgba(254,196,25,0.12)', warnaBorderOpen: 'rgba(254,196,25,0.3)',
    badgeGrad: 'linear-gradient(135deg, #f59e0b, #d97706)',
  },
  {
    no: 2, emoji: '💧',
    teks: 'Mengapa air bisa menjadi uap saat dipanaskan?',
    petunjuk: 'Pernahkah kamu melihat asap dari panci saat ibu memasak air? Ke mana air itu pergi?',
    warnaGrad: 'rgba(56,189,248,0.06)', warnaBorder: 'rgba(56,189,248,0.12)', warnaBorderOpen: 'rgba(56,189,248,0.3)',
    badgeGrad: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
  },
  {
    no: 3, emoji: '🌡️',
    teks: 'Apa hubungan suhu (panas/dingin) dengan perubahan wujud benda?',
    petunjuk: 'Pikirkan: es krim mencair saat cuaca panas, air membeku di dalam freezer. Apa kesamaannya?',
    warnaGrad: 'rgba(251,113,133,0.06)', warnaBorder: 'rgba(251,113,133,0.12)', warnaBorderOpen: 'rgba(251,113,133,0.3)',
    badgeGrad: 'linear-gradient(135deg, #fb7185, #f43f5e)',
  },
];

const KATA_KUNCI = [
  { label: 'suhu', emoji: '🌡️' },
  { label: 'dipanaskan', emoji: '🔥' },
  { label: 'didinginkan', emoji: '❄️' },
  { label: 'kalor', emoji: '☀️' },
  { label: 'partikel', emoji: '⚛️' },
  { label: 'wujud', emoji: '💧' },
];

function getKualitas(panjang) {
  if (panjang === 0) return { teks: 'Ayo mulai menulis dugaanmu...', emoji: '✏️', level: 'kosong', persen: 0 };
  if (panjang < 20) return { teks: 'Mulai tuliskan dugaanmu...', emoji: '💪', level: 'rendah', persen: (panjang / 80) * 100 };
  if (panjang < 50) return { teks: 'Terus kembangkan alasanmu!', emoji: '🌱', level: 'sedang', persen: (panjang / 80) * 100 };
  return { teks: 'Dugaanmu sudah jelas dan lengkap!', emoji: '🏆', level: 'tinggi', persen: 100 };
}

export default function Identifikasi() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const tampilToast = useToast();
  const adalahGuru = sesi?.peran === 'guru';

  const [dugaan, setDugaan] = useState('');
  const [memuat, setMemuat] = useState(true);
  const [contohTerbuka, setContohTerbuka] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [chipAktif, setChipAktif] = useState(null);
  const [pertanyaanBuka, setPertanyaanBuka] = useState(null);
  const [pertanyaanDibaca, setPertanyaanDibaca] = useState(new Set());
  const [fokus, setFokus] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    (async () => {
      const p = await muatProgres(sesi.nama);
      if (p?.dugaan) setDugaan(p.dugaan);
      setMemuat(false);
    })();
  }, [sesi.nama]);

  useEffect(() => {
    if (!memuat) {
      const t = setTimeout(() => setMounted(true), 50);
      return () => clearTimeout(t);
    }
  }, [memuat]);

  const panjang = dugaan.trim().length;
  const MIN_KARAKTER = 15;
  const cukup = panjang >= MIN_KARAKTER;
  const kualitas = getKualitas(panjang);

  /* Sentence starter click */
  const pakaiPemandu = useCallback((kalimat, idx) => {
    setChipAktif(idx);
    setTimeout(() => setChipAktif(null), 600);
    setDugaan(prev => prev.trim() ? prev + kalimat : kalimat);
    textareaRef.current?.focus();
  }, []);

  /* Keyword chip click */
  function sisipKataKunci(kata) {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = dugaan.substring(0, start);
    const after = dugaan.substring(end);
    const spaceBefore = before.length > 0 && !before.endsWith(' ') ? ' ' : '';
    const spaceAfter = after.length > 0 && !after.startsWith(' ') ? ' ' : '';
    const newText = before + spaceBefore + kata + spaceAfter + after;
    setDugaan(newText);
    setTimeout(() => {
      const pos = start + spaceBefore.length + kata.length + spaceAfter.length;
      ta.focus();
      ta.setSelectionRange(pos, pos);
    }, 10);
  }

  /* Toggle pertanyaan accordion */
  function togglePertanyaan(no) {
    setPertanyaanBuka(prev => prev === no ? null : no);
    setPertanyaanDibaca(prev => { const s = new Set(prev); s.add(no); return s; });
  }

  async function handleSimpan() {
    if (!adalahGuru && !cukup) {
      tampilToast(`Tuliskan dugaan minimal ${MIN_KARAKTER} karakter.`);
      return;
    }
    const p = await muatProgres(sesi.nama);
    p.dugaan = dugaan.trim();
    await simpanProgres(sesi.nama, p);
    await tandaiSelesai(sesi.nama, 'identifikasi');
    tampilToast('Dugaan tersimpan!');
    navigate('/game/1');
  }

  if (memuat) return null;

  return (
    <>
      <Topbar judul="Identifikasi" />

      <main className={`id-page${mounted ? ' id-mounted' : ''}`}>
        {/* Floating particles */}
        <div className="id-partikel-wrap" aria-hidden="true">
          {['❄️','💧','☁️','🔥','✨','🧪'].map((e, i) => (
            <span key={i} className={`id-partikel id-p${i + 1}`}>{e}</span>
          ))}
        </div>

        {/* ── Hero header ── */}
        <section className="id-hero">
          <motion.div
            className="id-brain-circle"
            animate={{
              y: [0, -6, 0],
              scale: [1, 1.04, 1],
              boxShadow: [
                '0 0 0 0 rgba(67,97,238,0.15)',
                '0 8px 28px rgba(67,97,238,0.18)',
                '0 0 0 0 rgba(67,97,238,0.15)',
              ],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            🧠
          </motion.div>
          <h1 className="id-hero-title">Tuliskan Dugaanmu</h1>
          <p className="id-hero-sub">
            Berdasarkan fenomena yang kamu amati di tahap Stimulasi, tuliskan dugaanmu tentang{' '}
            <strong>apa yang menyebabkan benda berubah wujud</strong>.
          </p>
        </section>

        {/* ── 2-column workspace ── */}
        <div className="id-workspace">

          {/* ===== LEFT COLUMN: Bantuan & Pemantik ===== */}
          <div className="id-col-left">

            {/* Pikirkan Dulu */}
            <div className="id-pengarah-card">
              <div className="id-pengarah-header">
                <span className="id-pengarah-emoji">💡</span>
                <span className="id-pengarah-judul">Pikirkan Dulu</span>
                <span className="id-pengarah-counter">
                  {pertanyaanDibaca.size}/3 dibuka
                </span>
              </div>

              <div className="id-pengarah-list">
                {PERTANYAAN.map((q) => {
                  const isOpen = pertanyaanBuka === q.no;
                  const isRead = pertanyaanDibaca.has(q.no);
                  return (
                    <div key={q.no}>
                      <motion.button
                        className="id-pengarah-item"
                        style={{
                          background: q.warnaGrad,
                          borderColor: isOpen ? q.warnaBorderOpen : q.warnaBorder,
                        }}
                        onClick={() => togglePertanyaan(q.no)}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="id-pengarah-badge" style={{ background: q.badgeGrad }}>{q.no}</span>
                        <span className="id-pengarah-emoji-sm">{q.emoji}</span>
                        <span className="id-pengarah-teks">{q.teks}</span>
                        {isRead && (
                          <motion.span
                            className="id-pengarah-check"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500 }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#22c55e', fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          </motion.span>
                        )}
                        <motion.span
                          className="material-symbols-outlined id-pengarah-arrow"
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.25 }}
                        >expand_more</motion.span>
                      </motion.button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            className="id-petunjuk-box"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <div className="id-petunjuk-inner">
                              <span className="id-petunjuk-emoji">🤔</span>
                              <p>{q.petunjuk}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Contoh Dugaan (collapsible) */}
            <div className="id-contoh-wrap">
              <motion.button
                className="id-contoh-toggle"
                onClick={() => setContohTerbuka(p => !p)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="id-contoh-emoji">{contohTerbuka ? '📖' : '📘'}</span>
                <span>{contohTerbuka ? 'Tutup Contoh' : 'Lihat Contoh Dugaan'}</span>
                <motion.span
                  className="material-symbols-outlined id-contoh-arrow"
                  animate={{ rotate: contohTerbuka ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                >expand_more</motion.span>
              </motion.button>

              <AnimatePresence>
                {contohTerbuka && (
                  <motion.div
                    className="id-contoh-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="id-contoh-inner">
                      <div className="id-contoh-kartu">
                        <span className="id-contoh-label">📝 Contoh dugaan yang baik:</span>
                        <p className="id-contoh-teks">
                          "Saya menduga benda berubah wujud karena adanya perubahan suhu. Ketika benda dipanaskan,
                          suhu naik dan wujudnya bisa berubah dari padat ke cair. Sebaliknya, ketika didinginkan,
                          benda cair bisa menjadi padat."
                        </p>
                      </div>
                      <div className="id-contoh-tips">
                        <span>💡</span>
                        <span>Dugaan tidak harus benar. Kamu bisa membuktikannya nanti lewat permainan dan kuis.</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ===== RIGHT COLUMN: Hipotesis writing ===== */}
          <div className="id-col-right">
            <div className={`id-write-card${fokus ? ' id-write-focus' : ''}`}>
              <label htmlFor="dugaan" className="id-write-label">
                <span className="id-write-label-emoji">✍️</span>
                <span>Dugaan Awalmu (Hipotesis)</span>
              </label>

              {/* Sentence starters */}
              <div className="id-pemandu-wrap">
                <span className="id-pemandu-hint">
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>touch_app</span>
                  Klik untuk memulai kalimat:
                </span>
                <div className="id-pemandu-list">
                  {PEMANDU.map((k, i) => (
                    <motion.button
                      key={i}
                      className={`id-pemandu-chip ${k.warna}${chipAktif === i ? ' id-chip-flash' : ''}`}
                      onClick={() => pakaiPemandu(k.teks, i)}
                      whileTap={{ scale: 0.98 }}
                      whileHover={{ x: 3 }}
                    >
                      <span className="id-chip-emoji">{k.emoji}</span>
                      <span className="id-chip-teks">{k.teks.trim()}…</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Keyword chips */}
              <div className="id-kata-kunci-wrap">
                <span className="id-kata-kunci-label">
                  <span className="material-symbols-outlined" style={{ fontSize: 13 }}>add_circle</span>
                  Sisipkan kata kunci:
                </span>
                <div className="id-kata-kunci-row">
                  {KATA_KUNCI.map((kw) => (
                    <motion.button
                      key={kw.label}
                      className="id-kata-chip"
                      onClick={() => sisipKataKunci(kw.label)}
                      whileHover={{ scale: 1.05, y: -1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span style={{ fontSize: 12 }}>{kw.emoji}</span>
                      <span>+ {kw.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Textarea */}
              <div className={`id-textarea-wrap${fokus ? ' id-textarea-glow' : ''}`}>
                <textarea
                  id="dugaan"
                  ref={textareaRef}
                  className="id-textarea"
                  rows={7}
                  placeholder="Ketik dugaanmu di sini, atau klik salah satu kalimat pemandu di atas..."
                  value={dugaan}
                  onChange={e => setDugaan(e.target.value)}
                  onFocus={() => setFokus(true)}
                  onBlur={() => setFokus(false)}
                />
              </div>

              {/* Quality indicator */}
              <div className="id-quality">
                <div className="id-quality-top">
                  <span className={`id-quality-msg id-q-${kualitas.level}`}>
                    <span style={{ fontSize: 14 }}>{kualitas.emoji}</span>
                    {kualitas.teks}
                  </span>
                  <span className={`id-quality-count id-q-${kualitas.level}`}>{panjang} karakter</span>
                </div>
                <div className="id-quality-track">
                  <motion.div
                    className={`id-quality-bar id-qbar-${kualitas.level}`}
                    animate={{ width: `${Math.min(kualitas.persen, 100)}%` }}
                    transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                  />
                </div>
              </div>

              {/* Simpan & Lanjut */}
              <motion.button
                className={`id-btn-simpan${cukup ? ' id-btn-ready' : ''}`}
                disabled={!adalahGuru && !cukup}
                onClick={handleSimpan}
                whileHover={cukup ? { scale: 1.02 } : undefined}
                whileTap={cukup ? { scale: 0.97 } : undefined}
              >
                <motion.span
                  className="material-symbols-outlined"
                  style={{ fontSize: 18 }}
                  animate={cukup ? { x: [0, 4, 0] } : { x: 0 }}
                  transition={cukup ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } : undefined}
                >arrow_forward</motion.span>
                Simpan & Lanjut
              </motion.button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
