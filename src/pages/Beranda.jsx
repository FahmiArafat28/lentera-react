import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Penyimpanan from '../utils/storage';
import { LANGKAH, langkahTerbuka, langkahBerikutnya } from '../utils/progress';
import CONFIG from '../data/config';
import '../assets/css/beranda.css';

const IKON_LANGKAH = {
  stimulasi: 'lightbulb', identifikasi: 'search',
  game1: 'ac_unit', game2: 'kitchen', game3: 'dry_cleaning',
  game4: 'local_cafe', game5: 'air_freshener', game6: 'severe_cold',
  catatan: 'menu_book', kuis: 'quiz', kesimpulan: 'emoji_events',
};

const WARNA_LANGKAH = {
  stimulasi:    '#ef5350',
  identifikasi: '#42a5f5',
  game1:        '#ef5350',
  game2:        '#66bb6a',
  game3:        '#ff7043',
  game4:        '#ec407a',
  game5:        '#ab47bc',
  game6:        '#26c6da',
  catatan:      '#7c4dff',
  kuis:         '#ffa726',
  kesimpulan:   '#4361ee',
};

const KATEGORI = [
  { label: 'Stimulasi', ikon: 'visibility', ids: ['stimulasi', 'identifikasi'], warna: '#4361ee', ref: 'stimulasi' },
  { label: 'Praktik', ikon: 'science', ids: ['game1','game2','game3','game4','game5','game6'], warna: '#7c4dff', ref: 'praktik' },
  { label: 'Evaluasi', ikon: 'grading', ids: ['catatan','kuis','kesimpulan'], warna: '#fea619', ref: 'evaluasi' },
];

const MENU_GURU = [
  { id: 'rekap', label: 'Rekap Skor Siswa', desc: 'Lihat nilai dan progres siswa', path: '/rekap-guru', ikon: 'bar_chart', warna: '#4361ee' },
  { id: 'panduan', label: 'Panduan Penggunaan', desc: 'Cara menggunakan LentERA', path: '/panduan-guru', ikon: 'auto_stories', warna: '#7c4dff' },
];

/* ── 6-Step Guru Teaching Tutorial Data ── */
const TAHAP_GURU = [
  {
    id: 'stimulasi', nomor: 1, label: 'Stimulasi',
    ikon: 'lightbulb', warna: '#ef5350', jalur: '/stimulasi',
    tujuan: 'Membangkitkan rasa ingin tahu siswa terhadap fenomena perubahan wujud benda melalui pengamatan visual dan pertanyaan pemantik.',
    instruksi: [
      'Tampilkan halaman Stimulasi di layar kelas dan minta siswa mengamati animasi/video yang disediakan.',
      'Ajak siswa menyebutkan perubahan wujud apa yang mereka lihat dalam kehidupan sehari-hari.',
      'Catat jawaban siswa di papan tulis sebagai bahan diskusi awal sebelum masuk ke materi.',
    ],
    pertanyaan: 'Pernahkah kalian melihat es batu yang dibiarkan di meja? Apa yang terjadi dan mengapa?',
    aktivitasSiswa: 'Siswa mengamati animasi perubahan wujud, menjawab pertanyaan interaktif, dan menuliskan prediksi mereka.',
  },
  {
    id: 'identifikasi', nomor: 2, label: 'Identifikasi',
    ikon: 'search', warna: '#42a5f5', jalur: '/identifikasi',
    tujuan: 'Siswa mampu mengidentifikasi dan membedakan 6 jenis perubahan wujud benda beserta contoh dalam kehidupan sehari-hari.',
    instruksi: [
      'Buka halaman Identifikasi dan jelaskan setiap jenis perubahan wujud (mencair, membeku, menguap, mengembun, menyublim, mengkristal).',
      'Gunakan accordion interaktif untuk menjelaskan satu per satu, beri waktu siswa membaca dan bertanya.',
      'Minta siswa mencocokkan contoh fenomena sehari-hari dengan jenis perubahan wujud yang sesuai.',
    ],
    pertanyaan: 'Apa perbedaan antara menguap dan menyublim? Bisakah kalian berikan contoh masing-masing?',
    aktivitasSiswa: 'Siswa membaca materi perubahan wujud, membuka accordion tiap jenis, dan menjawab pertanyaan pengecekan pemahaman.',
  },
  {
    id: 'praktik', nomor: 3, label: 'Praktik',
    ikon: 'science', warna: '#7c4dff', jalur: '/game/1',
    tujuan: 'Siswa menerapkan konsep perubahan wujud melalui 6 eksperimen virtual interaktif yang mensimulasikan fenomena nyata.',
    instruksi: [
      'Biarkan siswa mengerjakan eksperimen satu per satu secara mandiri atau berpasangan.',
      'Pantau layar siswa dan bantu jika ada yang kesulitan memahami instruksi eksperimen.',
      'Setelah semua selesai, diskusikan bersama: eksperimen mana yang paling menarik dan mengapa.',
    ],
    pertanyaan: 'Dari 6 eksperimen yang kalian coba, perubahan wujud mana yang paling sering terjadi di rumah kalian?',
    aktivitasSiswa: 'Siswa melakukan 6 eksperimen virtual (es batu, jus freezer, baju basah, es teh, kapur barus, dinding freezer) dan mendapat skor per eksperimen.',
  },
  {
    id: 'catatan', nomor: 4, label: 'Catatan Ilmiah',
    ikon: 'menu_book', warna: '#66bb6a', jalur: '/catatan',
    tujuan: 'Siswa menyusun catatan ilmiah terstruktur yang merangkum temuan dari pengamatan dan eksperimen.',
    instruksi: [
      'Minta siswa membuka Buku Catatan Ilmuwan dan mengisi setiap bagian berdasarkan pengalaman eksperimen.',
      'Periksa apakah catatan siswa mencantumkan: nama perubahan wujud, proses yang terjadi, dan contoh nyata.',
      'Berikan umpan balik lisan untuk mendorong siswa melengkapi catatan yang masih kurang detail.',
    ],
    pertanyaan: 'Apakah catatan kalian sudah mencakup keenam jenis perubahan wujud? Bagian mana yang masih perlu dilengkapi?',
    aktivitasSiswa: 'Siswa menulis catatan ilmiah digital mencakup hasil pengamatan, data eksperimen, dan refleksi pribadi.',
  },
  {
    id: 'kuis', nomor: 5, label: 'Kuis',
    ikon: 'quiz', warna: '#ffa726', jalur: '/kuis',
    tujuan: 'Mengukur pemahaman siswa terhadap seluruh materi perubahan wujud benda melalui kuis interaktif.',
    instruksi: [
      'Pastikan siswa sudah menyelesaikan semua tahap sebelumnya agar hasil kuis mencerminkan pemahaman utuh.',
      'Ingatkan siswa untuk membaca setiap soal dengan teliti dan tidak terburu-buru.',
      'Setelah kuis selesai, bahas soal-soal yang banyak dijawab salah sebagai penguatan materi.',
    ],
    pertanyaan: 'Sebelum mengerjakan kuis, apakah ada konsep yang masih membingungkan dan perlu kita bahas ulang?',
    aktivitasSiswa: 'Siswa menjawab soal-soal pilihan ganda dan isian tentang perubahan wujud benda, mendapat skor akhir.',
  },
  {
    id: 'kesimpulan', nomor: 6, label: 'Kesimpulan',
    ikon: 'emoji_events', warna: '#4361ee', jalur: '/kesimpulan',
    tujuan: 'Siswa mampu merangkum seluruh pembelajaran dalam peta konsep dan merefleksikan proses belajar mereka.',
    instruksi: [
      'Tampilkan halaman Kesimpulan dan ajak siswa membaca peta alur (FlowMap) perubahan wujud bersama-sama.',
      'Minta beberapa siswa mempresentasikan pemahaman mereka tentang hubungan antar perubahan wujud.',
      'Tutup pembelajaran dengan apresiasi atas usaha siswa dan rangkuman poin-poin kunci.',
    ],
    pertanyaan: 'Jika kalian harus menjelaskan perubahan wujud benda kepada adik kelas, bagaimana cara kalian menjelaskannya?',
    aktivitasSiswa: 'Siswa melihat FlowMap hubungan antar perubahan wujud, membaca rangkuman, dan mendapat sertifikat penyelesaian.',
  },
];

const FLOAT_ICONS = [
  { icon: 'water_drop', color: '#42a5f5', top: '8%', left: '5%', delay: 0, size: 20 },
  { icon: 'ac_unit', color: '#26c6da', top: '15%', right: '8%', delay: 0.5, size: 16 },
  { icon: 'local_fire_department', color: '#ff7043', bottom: '20%', left: '3%', delay: 1.2, size: 18 },
  { icon: 'cloud', color: '#7c4dff', bottom: '12%', right: '5%', delay: 0.8, size: 14 },
  { icon: 'wb_sunny', color: '#fea619', top: '45%', left: '1%', delay: 1.5, size: 15 },
];

const TIPS_SAINS = [
  { emoji: '🧊', text: 'Air bisa berubah jadi es pada suhu 0°C!' },
  { emoji: '🍦', text: 'Es krim meleleh karena kalor dari lingkungan sekitar.' },
  { emoji: '💧', text: 'Uap air di udara bisa berubah jadi embun saat pagi hari.' },
  { emoji: '🔬', text: 'Kapur barus mengecil karena proses menyublim.' },
  { emoji: '🌧️', text: 'Hujan terjadi karena uap air mengembun di awan.' },
  { emoji: '🔥', text: 'Logam bisa mencair jika dipanaskan sangat tinggi!' },
  { emoji: '❄️', text: 'Salju terbentuk saat uap air langsung mengkristal di atmosfer.' },
  { emoji: '☁️', text: 'Baju basah mengering karena air menguap ke udara.' },
];

/* ── Animated Progress Ring ── */
function ProgressRing({ persen, size = 130, stroke = 8 }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (persen / 100) * circ;
  const orbitR1 = size / 2 - 2;
  const orbitR2 = size / 2 + 4;

  return (
    <svg width={size + 16} height={size + 16} viewBox={`${-8} ${-8} ${size+16} ${size+16}`}>
      <circle cx={size/2} cy={size/2} r={orbitR1}
        fill="none" stroke="rgba(67,97,238,0.06)" strokeWidth={1} strokeDasharray="3 6" />
      <circle cx={size/2} cy={size/2} r={orbitR2}
        fill="none" stroke="rgba(124,77,255,0.04)" strokeWidth={1} strokeDasharray="2 8" />
      <circle r={3} fill="#4361ee" opacity={0.7}>
        <animateMotion dur="4s" repeatCount="indefinite"
          path={`M${size/2 + orbitR1},${size/2} A${orbitR1},${orbitR1} 0 1,1 ${size/2 + orbitR1 - 0.01},${size/2}`} />
      </circle>
      <circle r={2.5} fill="#7c4dff" opacity={0.5}>
        <animateMotion dur="6s" repeatCount="indefinite"
          path={`M${size/2},${size/2 - orbitR2} A${orbitR2},${orbitR2} 0 1,1 ${size/2 + 0.01},${size/2 - orbitR2}`} />
      </circle>
      <circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke="url(#ringGrad)" strokeWidth={stroke + 6}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 1s ease', filter: 'blur(6px)', opacity: 0.4 }} />
      <circle cx={size/2} cy={size/2} r={r}
        fill="none" stroke="url(#ringGrad)" strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4361ee" />
          <stop offset="50%" stopColor="#7c4dff" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ── Mascot Flask with click bubbles ── */
function MascotFlask({ onClick }) {
  const [bubbles, setBubbles] = useState([]);
  const handleClick = () => {
    const id = Date.now();
    setBubbles(prev => [...prev, id]);
    setTimeout(() => setBubbles(prev => prev.filter(b => b !== id)), 1200);
    onClick?.();
  };

  return (
    <motion.div
      className="bd-mascot"
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      onClick={handleClick}
      style={{ cursor: 'pointer', position: 'relative' }}
    >
      <svg viewBox="0 0 64 64" width="56" height="56">
        <path d="M24 8 L24 24 L12 48 Q10 54 16 56 L48 56 Q54 54 52 48 L40 24 L40 8 Z"
          fill="rgba(67,97,238,0.15)" stroke="#4361ee" strokeWidth="2" strokeLinejoin="round" />
        <rect x="22" y="4" width="20" height="6" rx="2" fill="rgba(67,97,238,0.2)" stroke="#4361ee" strokeWidth="1.5" />
        <path d="M16 44 Q14 52 18 54 L46 54 Q50 52 48 44 L44 36 Q32 42 20 36 Z"
          fill="url(#flaskLiquid)" opacity="0.8">
          <animate attributeName="d" dur="3s" repeatCount="indefinite" values="
            M16 44 Q14 52 18 54 L46 54 Q50 52 48 44 L44 36 Q32 42 20 36 Z;
            M16 44 Q14 52 18 54 L46 54 Q50 52 48 44 L44 38 Q32 34 20 38 Z;
            M16 44 Q14 52 18 54 L46 54 Q50 52 48 44 L44 36 Q32 42 20 36 Z" />
        </path>
        <circle cx="28" cy="46" r="2" fill="rgba(255,255,255,0.3)">
          <animate attributeName="cy" dur="2s" repeatCount="indefinite" values="48;38;48" />
          <animate attributeName="opacity" dur="2s" repeatCount="indefinite" values="0.4;0;0.4" />
        </circle>
        <circle cx="36" cy="50" r="1.5" fill="rgba(255,255,255,0.3)">
          <animate attributeName="cy" dur="2.5s" repeatCount="indefinite" values="50;40;50" />
          <animate attributeName="opacity" dur="2.5s" repeatCount="indefinite" values="0.3;0;0.3" />
        </circle>
        <circle cx="32" cy="44" r="1" fill="rgba(255,255,255,0.4)">
          <animate attributeName="cy" dur="1.8s" repeatCount="indefinite" values="46;36;46" />
          <animate attributeName="opacity" dur="1.8s" repeatCount="indefinite" values="0.5;0;0.5" />
        </circle>
        <circle cx="27" cy="26" r="2.5" fill="#fff" />
        <circle cx="37" cy="26" r="2.5" fill="#fff" />
        <circle cx="27.5" cy="26.5" r="1.2" fill="#1e293b" />
        <circle cx="37.5" cy="26.5" r="1.2" fill="#1e293b" />
        <path d="M28 31 Q32 35 36 31" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
        <defs>
          <linearGradient id="flaskLiquid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4361ee" />
            <stop offset="100%" stopColor="#7c4dff" />
          </linearGradient>
        </defs>
      </svg>
      {/* Click bubbles */}
      <AnimatePresence>
        {bubbles.map(id => (
          <motion.div key={id} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {[0,1,2,3].map(i => (
              <motion.span key={i}
                initial={{ opacity: 0.8, scale: 0, x: 28, y: 20 }}
                animate={{
                  opacity: 0,
                  scale: 1,
                  x: 28 + (Math.random() - 0.5) * 40,
                  y: -10 - Math.random() * 30,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, delay: i * 0.08 }}
                style={{
                  position: 'absolute',
                  width: 6 + Math.random() * 4,
                  height: 6 + Math.random() * 4,
                  borderRadius: '50%',
                  background: 'rgba(99,102,241,0.6)',
                  border: '1px solid rgba(255,255,255,0.3)',
                }}
              />
            ))}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

/* ── CountUp number ── */
function CountUp({ target, duration = 1200 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (target == null || started.current) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const t0 = performance.now();
        function tick(now) {
          const p = Math.min((now - t0) / duration, 1);
          setVal(Math.round(p * target));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{val}</span>;
}

/* ── Guru Dashboard Component ── */
function GuruDashboard({ navigate }) {
  const [aktifIdx, setAktifIdx] = useState(0);
  const tahap = TAHAP_GURU[aktifIdx];

  return (
    <div className="bd-guru-dash">
      {/* ═══ HERO BANNER GURU ═══ */}
      <motion.div
        className="bd-guru-hero"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="bd-guru-hero-glow" />
        <div className="bd-guru-hero-inner">
          <div className="bd-guru-hero-left">
            <motion.div
              className="bd-guru-icon-wrap"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>
                school
              </span>
            </motion.div>
            <div>
              <h1 className="bd-guru-title">Selamat Datang, Guru!</h1>
              <p className="bd-guru-subtitle">
                Panduan mengajar Discovery Learning &amp; monitoring aktivitas siswa dalam pembelajaran perubahan wujud benda.
              </p>
            </div>
          </div>
          <div className="bd-guru-hero-right">
            <motion.button
              className="bd-guru-shortcut"
              onClick={() => navigate('/rekap-guru')}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}>bar_chart</span>
              <span>Rekap Skor Siswa</span>
            </motion.button>
            <motion.button
              className="bd-guru-shortcut bd-guru-shortcut-alt"
              onClick={() => navigate('/panduan-guru')}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
              <span>Panduan Penggunaan</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ═══ STEPPER HORIZONTAL ═══ */}
      <motion.div
        className="bd-guru-stepper-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        <h2 className="bd-guru-section-title">
          <span className="material-symbols-outlined" style={{ fontSize: 22, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>route</span>
          Alur Tutorial Mengajar (6 Tahap)
        </h2>

        <div className="bd-guru-stepper">
          {TAHAP_GURU.map((t, i) => {
            const isActive = i === aktifIdx;
            const isPast = i < aktifIdx;
            return (
              <motion.button
                key={t.id}
                className={`bd-guru-step${isActive ? ' active' : ''}${isPast ? ' past' : ''}`}
                onClick={() => setAktifIdx(i)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                style={{ '--step-c': t.warna }}
              >
                <div className="bd-guru-step-num">
                  {isActive && (
                    <motion.div
                      className="bd-guru-step-pill"
                      layoutId="guruStepPill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 2 }}>{t.nomor}</span>
                </div>
                <span className="material-symbols-outlined bd-guru-step-icon" style={{
                  fontSize: 18,
                  fontVariationSettings: isActive ? "'FILL' 1" : undefined,
                }}>
                  {t.ikon}
                </span>
                <span className="bd-guru-step-label">{t.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* ═══ 2-COLUMN TEACHING GUIDE PANEL ═══ */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tahap.id}
            className="bd-guru-panel"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="bd-guru-panel-accent" style={{ background: tahap.warna }} />

            {/* LEFT: Teacher Instructions */}
            <div className="bd-guru-panel-left">
              <div className="bd-guru-panel-header">
                <span className="material-symbols-outlined" style={{ fontSize: 20, color: tahap.warna, fontVariationSettings: "'FILL' 1" }}>
                  {tahap.ikon}
                </span>
                <h3>
                  Tahap {tahap.nomor}: {tahap.label}
                </h3>
              </div>

              <div className="bd-guru-tujuan">
                <span className="bd-guru-tag">
                  <span className="material-symbols-outlined" style={{ fontSize: 12, fontVariationSettings: "'FILL' 1" }}>flag</span>
                  Tujuan Pembelajaran
                </span>
                <p>{tahap.tujuan}</p>
              </div>

              <div className="bd-guru-instruksi">
                <span className="bd-guru-tag">
                  <span className="material-symbols-outlined" style={{ fontSize: 12, fontVariationSettings: "'FILL' 1" }}>checklist</span>
                  Langkah Instruksi Guru
                </span>
                <ol className="bd-guru-ol">
                  {tahap.instruksi.map((ins, idx) => (
                    <li key={idx}>{ins}</li>
                  ))}
                </ol>
              </div>

              <div className="bd-guru-pemantik">
                <span className="bd-guru-tag">
                  <span className="material-symbols-outlined" style={{ fontSize: 12, fontVariationSettings: "'FILL' 1" }}>forum</span>
                  Pertanyaan Pemantik Diskusi
                </span>
                <blockquote>"{tahap.pertanyaan}"</blockquote>
              </div>
            </div>

            {/* RIGHT: Preview & Access */}
            <div className="bd-guru-panel-right">
              <div className="bd-guru-preview-card">
                <div className="bd-guru-preview-icon" style={{ '--preview-c': tahap.warna }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 32, fontVariationSettings: "'FILL' 1" }}>
                    {tahap.ikon}
                  </span>
                </div>
                <h4>Aktivitas Siswa</h4>
                <p>{tahap.aktivitasSiswa}</p>

                <motion.button
                  className="bd-guru-open-btn"
                  style={{ '--btn-c': tahap.warna }}
                  onClick={() => navigate(tahap.jalur)}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="bd-guru-btn-shimmer" />
                  <span style={{ position: 'relative', zIndex: 1 }}>Buka &amp; Demonstrasikan Halaman Ini</span>
                  <span className="material-symbols-outlined" style={{ fontSize: 18, position: 'relative', zIndex: 1 }}>arrow_forward</span>
                </motion.button>
              </div>

              {/* Step nav buttons */}
              <div className="bd-guru-nav-row">
                <motion.button
                  className="bd-guru-nav-btn"
                  onClick={() => setAktifIdx(Math.max(0, aktifIdx - 1))}
                  disabled={aktifIdx === 0}
                  whileHover={aktifIdx > 0 ? { scale: 1.05 } : undefined}
                  whileTap={aktifIdx > 0 ? { scale: 0.95 } : undefined}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
                  Sebelumnya
                </motion.button>
                <span className="bd-guru-nav-counter">{aktifIdx + 1} / {TAHAP_GURU.length}</span>
                <motion.button
                  className="bd-guru-nav-btn"
                  onClick={() => setAktifIdx(Math.min(TAHAP_GURU.length - 1, aktifIdx + 1))}
                  disabled={aktifIdx === TAHAP_GURU.length - 1}
                  whileHover={aktifIdx < TAHAP_GURU.length - 1 ? { scale: 1.05 } : undefined}
                  whileTap={aktifIdx < TAHAP_GURU.length - 1 ? { scale: 0.95 } : undefined}
                >
                  Berikutnya
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */

export default function Beranda() {
  const navigate = useNavigate();
  const { sesi, keluar } = useAuth();
  const toast = useToast();
  const [progres, setProgres] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);
  const [labOpen, setLabOpen] = useState(false);
  const canvasRef = useRef(null);
  const laneRefs = useRef({});

  const adalahGuru = sesi?.peran === 'guru';

  const muatProgresData = useCallback(async () => {
    if (!sesi) return;
    if (adalahGuru) {
      setProgres({ selesai: [], skor: {} });
    } else {
      const p = await Penyimpanan.ambilProgres(sesi.nama);
      setProgres(p || { selesai: [], skor: {} });
    }
  }, [sesi, adalahGuru]);

  useEffect(() => { muatProgresData(); }, [muatProgresData]);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 50); return () => clearTimeout(t); }, []);

  // Set initial random tip
  useEffect(() => { setTipIdx(Math.floor(Math.random() * TIPS_SAINS.length)); }, []);

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    const mouse = { x: -9999, y: -9999 };
    const pts = [];
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    function onMove(e) { mouse.x = e.clientX; mouse.y = e.clientY; }
    function onLeave() { mouse.x = -9999; mouse.y = -9999; }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);
    for (let i = 0; i < 70; i++) {
      pts.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, bx: 0, by: 0,
        r: Math.random() * 2 + 0.5, dx: (Math.random() - 0.5) * 0.4, dy: (Math.random() - 0.5) * 0.4,
        o: Math.random() * 0.4 + 0.15 });
    }
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pts) {
        const mx = p.x - mouse.x, my = p.y - mouse.y;
        const dist = Math.sqrt(mx * mx + my * my);
        if (dist < 180 && dist > 0) { const f = (1 - dist / 180) * 4; p.bx += (mx / dist) * f; p.by += (my / dist) * f; }
        p.bx *= 0.92; p.by *= 0.92;
        p.x += p.dx + p.bx; p.y += p.dy + p.by;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        p.x = Math.max(0, Math.min(canvas.width, p.x));
        p.y = Math.max(0, Math.min(canvas.height, p.y));
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) { ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(67,97,238,${0.12 * (1 - d / 100)})`; ctx.lineWidth = 0.6; ctx.stroke(); }
        }
      }
      if (mouse.x > 0) {
        for (const p of pts) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y; const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 126) { ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = `rgba(124,77,255,${0.2 * (1 - d / 126)})`; ctx.lineWidth = 0.5; ctx.stroke(); }
        }
      }
      for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(67,97,238,${p.o})`; ctx.fill(); }
      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseleave', onLeave); };
  }, []);

  // Scroll-reveal
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) { if (entry.isIntersecting) { entry.target.classList.add('bd-visible'); observer.unobserve(entry.target); } }
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    const els = document.querySelectorAll('.bd-reveal');
    els.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [progres]);

  if (!sesi || !progres) return null;

  const selesai = progres.selesai || [];
  const terbuka = langkahTerbuka(selesai, sesi.peran);
  const berikut = langkahBerikutnya(selesai);
  const jumlahSelesai = selesai.length;
  const totalLangkah = LANGKAH.length;
  const persen = Math.round((jumlahSelesai / totalLangkah) * 100);

  function getKondisi(langkahId) {
    if (selesai.includes(langkahId)) return 'selesai';
    if (terbuka.includes(langkahId)) return 'terbuka';
    return 'terkunci';
  }

  function handleKlik(l) {
    const kondisi = getKondisi(l.id);
    if (kondisi === 'terkunci') { toast('Selesaikan langkah sebelumnya dulu ya 🔒'); return; }
    navigate(l.jalur);
  }

  async function handleKeluar() { await keluar(); navigate('/masuk', { replace: true }); }

  // Scroll to lane
  function scrollToLane(refKey) {
    const el = laneRefs.current[refKey];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Next tip
  function nextTip() { setTipIdx(prev => (prev + 1) % TIPS_SAINS.length); }

  // Mode uji
  async function selesaikanSatu() {
    if (!berikut) { toast('Semua langkah sudah selesai 🎉'); return; }
    const p = await Penyimpanan.ambilProgres(sesi.nama);
    if (!p.selesai.includes(berikut.id)) p.selesai.push(berikut.id);
    await Penyimpanan.simpanProgres(sesi.nama, p);
    await muatProgresData();
    toast('Selesai: ' + berikut.label);
  }
  async function selesaikanSemua() {
    const p = await Penyimpanan.ambilProgres(sesi.nama);
    let count = 0;
    for (const l of LANGKAH) { if (!p.selesai.includes(l.id)) { p.selesai.push(l.id); count++; } }
    if (!count) { toast('Semua langkah sudah selesai 🎉'); return; }
    await Penyimpanan.simpanProgres(sesi.nama, p);
    await muatProgresData();
    toast(count + ' langkah diselesaikan');
  }
  async function resetProgres() {
    const p = await Penyimpanan.ambilProgres(sesi.nama);
    p.selesai = []; p.skor = {}; p.rincian = {}; p.dugaan = '';
    await Penyimpanan.simpanProgres(sesi.nama, p);
    await muatProgresData();
    toast('Progres diulang dari awal');
  }

  const skor = progres.skor || {};
  const nilaiKuis = skor.kuis !== undefined ? skor.kuis : null;
  const gameIds = ['game1','game2','game3','game4','game5','game6'];
  const nilaiGame = gameIds.map(id => skor[id]).filter(v => v !== undefined);
  const rataGame = nilaiGame.length > 0 ? Math.round(nilaiGame.reduce((a,b) => a+b, 0) / nilaiGame.length) : null;

  function getRank() {
    if (persen === 100) return { label: 'Ilmuwan Cilik', icon: 'emoji_events', color: '#fea619' };
    if (persen >= 70) return { label: 'Peneliti Muda', icon: 'science', color: '#7c4dff' };
    if (persen >= 40) return { label: 'Penjelajah', icon: 'explore', color: '#42a5f5' };
    return { label: 'Pemula', icon: 'rocket_launch', color: '#66bb6a' };
  }
  const rank = getRank();

  // Kategori stats
  const katStats = KATEGORI.map(kat => {
    const done = kat.ids.filter(id => selesai.includes(id)).length;
    return { ...kat, done, total: kat.ids.length, pct: Math.round((done / kat.ids.length) * 100) };
  });

  const tip = TIPS_SAINS[tipIdx];

  return (
    <div className={`bd-page${mounted ? ' bd-entered' : ''}`}>
      {/* Topbar */}
      <header className="bd-topbar">
        <div className="bd-logo">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>science</span>
          LentERA
        </div>
        <div className="bd-topbar-right">
          <span className={`bd-role-badge${adalahGuru ? ' guru' : ''}`}>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{adalahGuru ? 'shield_person' : 'school'}</span>
            {adalahGuru ? 'Guru' : 'Siswa'}
          </span>
          <button className="bd-btn-keluar" onClick={handleKeluar}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>logout</span> Keluar
          </button>
        </div>
      </header>

      <canvas ref={canvasRef} className="bd-page-canvas" aria-hidden="true" />

      <main className="bd-main">
        {/* ═══ HERO BENTO GRID ═══ */}
        {!adalahGuru && (
        <motion.section
          className="bd-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="bd-orb bd-orb-1" />
          <div className="bd-orb bd-orb-2" />
          <div className="bd-orb bd-orb-3" />

          {FLOAT_ICONS.map((f, i) => (
            <span key={i} className="bd-float-icon" style={{
              top: f.top, left: f.left, right: f.right, bottom: f.bottom,
              color: f.color, fontSize: f.size, animationDelay: `${f.delay}s`,
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 'inherit', fontVariationSettings: "'FILL' 1" }}>{f.icon}</span>
            </span>
          ))}

          {(
            <div className="bd-bento">
              {/* LEFT COLUMN: Profile + Progress + CTA */}
              <div className="bd-bento-left">
                <div className="bd-hero-top">
                  <MascotFlask />
                  <div className="bd-hero-greet">
                    <h1>Halo, {sesi.nama}!</h1>
                    <motion.span
                      className="bd-rank"
                      style={{ '--rank-c': rank.color }}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>{rank.icon}</span>
                      {rank.label}
                    </motion.span>
                  </div>
                </div>

                {/* Progress ring */}
                <div className="bd-ring-center">
                  <div className="bd-ring-wrap">
                    <ProgressRing persen={persen} size={130} stroke={8} />
                    <div className="bd-ring-label">
                      <span className="bd-ring-num">{persen}<small>%</small></span>
                      <span className="bd-ring-detail">{jumlahSelesai}/{totalLangkah}</span>
                    </div>
                  </div>
                </div>

                {/* CTA button */}
                <div className="bd-hero-cta">
                  {berikut ? (
                    <motion.button
                      className="bd-btn-next"
                      onClick={() => navigate(berikut.jalur)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span className="bd-btn-shimmer" />
                      <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1", position: 'relative', zIndex: 1 }}>
                        {IKON_LANGKAH[berikut.id] || 'play_arrow'}
                      </span>
                      <span style={{ position: 'relative', zIndex: 1 }}>Lanjutkan: {berikut.label}</span>
                      <span className="material-symbols-outlined bd-btn-next-arrow" style={{ position: 'relative', zIndex: 1 }}>arrow_forward</span>
                    </motion.button>
                  ) : (
                    <motion.button
                      className="bd-btn-next bd-btn-done"
                      onClick={() => navigate('/kesimpulan')}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span className="bd-btn-shimmer" />
                      <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1", position: 'relative', zIndex: 1 }}>emoji_events</span>
                      <span style={{ position: 'relative', zIndex: 1 }}>Lihat Kesimpulan</span>
                      <span className="material-symbols-outlined bd-btn-next-arrow" style={{ position: 'relative', zIndex: 1 }}>arrow_forward</span>
                    </motion.button>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: Stats + Tips */}
              <div className="bd-bento-right">
                {/* Stat cards with count-up */}
                <div className="bd-stats-grid">
                  {[
                    { icon: 'star', color: '#fea619', val: jumlahSelesai * 50, label: 'XP' },
                    { icon: 'quiz', color: '#4361ee', val: nilaiKuis, label: 'Kuis' },
                    { icon: 'science', color: '#7c4dff', val: rataGame, label: 'Praktik' },
                  ].map((s, i) => (
                    <motion.div
                      key={s.label}
                      className="bd-stat-card"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 20, color: s.color, fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                      <div>
                        <span className="bd-stat-val">
                          {s.val !== null ? <CountUp target={s.val} /> : '-'}
                        </span>
                        <span className="bd-stat-lbl">{s.label}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Tahukah Kamu? card */}
                <motion.div
                  className="bd-tip-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="bd-tip-header">
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#fea619', fontVariationSettings: "'FILL' 1" }}>tips_and_updates</span>
                    <span className="bd-tip-title">Tahukah Kamu?</span>
                    <motion.button
                      className="bd-tip-btn"
                      onClick={nextTip}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9, rotate: 180 }}
                      transition={{ duration: 0.3 }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>refresh</span>
                    </motion.button>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={tipIdx}
                      className="bd-tip-body"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="bd-tip-emoji">{tip.emoji}</span>
                      <span className="bd-tip-text">{tip.text}</span>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>
          )}
        </motion.section>
        )}

        {/* ═══ GURU DASHBOARD (replaces hero + lanes for guru) ═══ */}
        {adalahGuru && <GuruDashboard navigate={navigate} />}

        {/* ═══ KATEGORI FILTER CARDS ═══ */}
        {!adalahGuru && (
          <section className="bd-breakdown bd-reveal">
            {katStats.map((c, i) => {
              const sub = c.ref === 'praktik' && rataGame !== null
                ? `Rata-rata skor: ${rataGame}`
                : c.ref === 'evaluasi' && nilaiKuis !== null
                ? `Skor kuis: ${nilaiKuis}`
                : `${c.done} dari ${c.total} selesai`;
              return (
                <motion.button
                  key={c.label}
                  className="bd-bk-card"
                  style={{ '--bk-c': c.warna }}
                  onClick={() => scrollToLane(c.ref)}
                  whileHover={{ y: -4, boxShadow: `0 8px 24px color-mix(in srgb, ${c.warna} 20%, transparent)` }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div className="bd-bk-icon">
                    <span className="material-symbols-outlined" style={{ fontSize: 20, color: c.warna, fontVariationSettings: "'FILL' 1" }}>{c.ikon}</span>
                  </div>
                  <div className="bd-bk-val"><CountUp target={c.done} duration={800} />/{c.total}</div>
                  <div className="bd-bk-label">{c.label}</div>
                  <div className="bd-bk-bar-wrap">
                    <motion.div
                      className="bd-bk-bar-fill"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${c.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.1 * i }}
                    />
                  </div>
                  <div className="bd-bk-sub">{sub}</div>
                </motion.button>
              );
            })}
          </section>
        )}

        {/* ═══ JOURNEY LANES (Siswa only) ═══ */}
        {!adalahGuru && KATEGORI.map((kat, ki) => {
          const katLangkah = LANGKAH.filter(l => kat.ids.includes(l.id));
          const done = kat.ids.filter(id => selesai.includes(id)).length;
          const katPersen = Math.round((done / kat.ids.length) * 100);

          return (
            <section
              key={kat.label}
              className="bd-lane bd-reveal"
              style={{ '--lane-c': kat.warna }}
              ref={el => { laneRefs.current[kat.ref] = el; }}
            >
              <div className="bd-lane-head">
                <div className="bd-lane-badge" style={{ background: kat.warna }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>{kat.ikon}</span>
                </div>
                <div className="bd-lane-info">
                  <h2>{kat.label}</h2>
                  <div className="bd-lane-meter">
                    <div className="bd-lane-track">
                      <div className="bd-lane-fill" style={{ width: `${katPersen}%` }} />
                    </div>
                    <span className="bd-lane-pct">{katPersen}%</span>
                  </div>
                </div>
              </div>

              <div className="bd-lane-scroll">
                {katLangkah.map((l, li) => {
                  const kondisi = getKondisi(l.id);
                  const warna = WARNA_LANGKAH[l.id];
                  const globalIdx = LANGKAH.findIndex(x => x.id === l.id) + 1;
                  const skorVal = skor[l.id];
                  const isNext = berikut?.id === l.id;

                  return (
                    <motion.button
                      key={l.id}
                      type="button"
                      className={`bd-card bd-card-${kondisi}${isNext ? ' bd-card-next' : ''}`}
                      style={{ '--card-c': warna }}
                      onClick={() => handleKlik(l)}
                      aria-disabled={kondisi === 'terkunci'}
                      initial={{ opacity: 0, y: 16, scale: 0.95 }}
                      whileInView={{ opacity: kondisi === 'terkunci' ? 0.35 : 1, y: 0, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: li * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      whileHover={kondisi !== 'terkunci' ? {
                        y: -6,
                        borderColor: `color-mix(in srgb, ${warna} 40%, transparent)`,
                        boxShadow: `0 8px 28px color-mix(in srgb, ${warna} 18%, transparent)`,
                      } : undefined}
                      whileTap={kondisi !== 'terkunci' ? { scale: 0.96 } : undefined}
                    >
                      <div className="bd-card-glow" />
                      <span className="bd-card-num">{String(globalIdx).padStart(2, '0')}</span>

                      <div className="bd-card-icon-wrap">
                        <svg className="bd-card-ring" viewBox="0 0 48 48">
                          <circle cx="24" cy="24" r="20" fill="none" strokeWidth="2"
                            stroke={kondisi === 'selesai' ? 'rgba(102,187,106,0.3)' : kondisi === 'terbuka' ? `color-mix(in srgb, ${warna} 30%, transparent)` : 'rgba(255,255,255,0.04)'} />
                          {kondisi === 'selesai' && (
                            <circle cx="24" cy="24" r="20" fill="none" strokeWidth="2.5"
                              stroke="#66bb6a" strokeDasharray={`${2 * Math.PI * 20}`} strokeDashoffset="0"
                              strokeLinecap="round" transform="rotate(-90 24 24)" />
                          )}
                        </svg>
                        <span className="material-symbols-outlined bd-card-icon" style={{
                          fontVariationSettings: kondisi !== 'terkunci' ? "'FILL' 1" : undefined,
                        }}>
                          {kondisi === 'selesai' ? 'check_circle' : kondisi === 'terkunci' ? 'lock' : IKON_LANGKAH[l.id]}
                        </span>
                      </div>

                      <h3>{l.label}</h3>

                      {kondisi === 'selesai' && skorVal !== undefined && (
                        <span className="bd-card-score">
                          <span className="material-symbols-outlined" style={{ fontSize: 10, fontVariationSettings: "'FILL' 1" }}>star</span>
                          {skorVal}
                        </span>
                      )}

                      <div className={`bd-card-status bd-card-status-${kondisi}`}>
                        <span className="material-symbols-outlined" style={{ fontSize: 12, fontVariationSettings: kondisi === 'selesai' ? "'FILL' 1" : undefined }}>
                          {kondisi === 'selesai' ? 'done' : kondisi === 'terbuka' ? 'play_arrow' : 'lock'}
                        </span>
                        {kondisi === 'selesai' ? 'Selesai' : kondisi === 'terbuka' ? 'Mulai' : 'Terkunci'}
                      </div>

                      {/* Hover CTA text */}
                      {kondisi !== 'terkunci' && (
                        <span className="bd-card-hover-cta">
                          {kondisi === 'selesai' ? 'Ulangi Materi →' : 'Mulai Belajar →'}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* ═══ COLLAPSIBLE LAB PANEL ═══ */}
        {!adalahGuru && CONFIG.MODE_UJI && (
          <section className="bd-lab-wrap bd-reveal">
            <motion.button
              className="bd-lab-toggle"
              onClick={() => setLabOpen(prev => !prev)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#a78bfa', fontVariationSettings: "'FILL' 1" }}>science</span>
              <span>Mode Pengujian (Dev)</span>
              <motion.span
                className="material-symbols-outlined"
                style={{ fontSize: 16, color: '#64748b', marginLeft: 'auto' }}
                animate={{ rotate: labOpen ? 180 : 0 }}
                transition={{ duration: 0.25 }}
              >expand_more</motion.span>
            </motion.button>
            <AnimatePresence>
              {labOpen && (
                <motion.div
                  className="bd-lab-drawer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="bd-lab-actions">
                    <button className="bd-lab-btn bd-lab-one" onClick={selesaikanSatu}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}>add_task</span>
                      <span>+1 Langkah</span>
                    </button>
                    <button className="bd-lab-btn bd-lab-all" onClick={selesaikanSemua}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}>done_all</span>
                      <span>Semua</span>
                    </button>
                    <button className="bd-lab-btn bd-lab-reset" onClick={resetProgres}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>restart_alt</span>
                      <span>Reset</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}
      </main>
    </div>
  );
}
