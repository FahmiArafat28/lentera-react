import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Topbar from '../components/Topbar';
import { semuaSiswa, hapusProgres } from '../utils/storage';
import { jumlahSelesai } from '../utils/progress';
import '../assets/css/rekap.css';

const GAME_STEP_IDS = ['game1', 'game2', 'game3', 'game4', 'game5', 'game6'];
const GAME_LABELS = {
  game1: 'Mencair', game2: 'Membeku', game3: 'Menguap',
  game4: 'Mengembun', game5: 'Menyublim', game6: 'Mengkristal',
};
const GAME_ICONS = {
  game1: 'ac_unit', game2: 'kitchen', game3: 'dry_cleaning',
  game4: 'local_cafe', game5: 'air_freshener', game6: 'severe_cold',
};
const GAME_COLORS = {
  game1: '#ef5350', game2: '#66bb6a', game3: '#ff7043',
  game4: '#ec407a', game5: '#ab47bc', game6: '#26c6da',
};

const FILTER_TABS = [
  { id: 'semua', label: 'Semua' },
  { id: 'tuntas', label: 'Tuntas ≥60' },
  { id: 'belum', label: 'Belum Tuntas' },
];

const SORT_OPTIONS = [
  { id: 'tertinggi', label: 'Nilai Tertinggi', icon: 'arrow_upward' },
  { id: 'terendah', label: 'Nilai Terendah', icon: 'arrow_downward' },
  { id: 'nama', label: 'Nama A-Z', icon: 'sort_by_alpha' },
];

/* ── CountUp animated number ── */
function CountUp({ target, duration = 1000 }) {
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

/* ── Score badge color helper ── */
function skorBadgeClass(skor) {
  if (skor >= 80) return 'rk-badge-high';
  if (skor >= 60) return 'rk-badge-mid';
  return 'rk-badge-low';
}

/* ── Avatar initial ── */
function AvatarInisial({ nama }) {
  const inisial = nama ? nama.charAt(0).toUpperCase() : '?';
  const hue = nama ? (nama.charCodeAt(0) * 37 + (nama.charCodeAt(1) || 0) * 13) % 360 : 0;
  return (
    <div className="rk-avatar" style={{ background: `hsl(${hue}, 50%, 25%)`, borderColor: `hsl(${hue}, 55%, 45%)` }}>
      {inisial}
    </div>
  );
}

/* ── Student Detail Drawer ── */
function DrawerSiswa({ siswa, onClose, onHapus }) {
  if (!siswa) return null;

  const skorGames = GAME_STEP_IDS.map(gid => ({
    id: gid, label: GAME_LABELS[gid], icon: GAME_ICONS[gid],
    color: GAME_COLORS[gid], skor: siswa.skor?.[gid] || 0,
  }));
  const rataG = Math.round(skorGames.reduce((a, g) => a + g.skor, 0) / GAME_STEP_IDS.length);
  const skorKuis = siswa.skor?.kuis || 0;
  const langkah = jumlahSelesai(siswa.selesai || []);
  const [konfirmHapus, setKonfirmHapus] = useState(false);

  return (
    <motion.div
      className="rk-drawer-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="rk-drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="rk-drawer-head">
          <button className="rk-drawer-close" onClick={onClose}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
          </button>
          <AvatarInisial nama={siswa.nama} />
          <h3>{siswa.nama}</h3>
          <span className="rk-drawer-langkah">{langkah}/11 langkah selesai</span>
        </div>

        {/* Skor Praktik per materi */}
        <div className="rk-drawer-section">
          <h4>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>science</span>
            Skor Praktik per Materi
          </h4>
          <div className="rk-drawer-games">
            {skorGames.map(g => (
              <div key={g.id} className="rk-drawer-game-row">
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: g.color, fontVariationSettings: "'FILL' 1" }}>{g.icon}</span>
                <span className="rk-drawer-game-label">{g.label}</span>
                <div className="rk-drawer-bar-track">
                  <motion.div
                    className="rk-drawer-bar-fill"
                    style={{ background: g.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${g.skor}%` }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  />
                </div>
                <span className={`rk-drawer-game-skor ${skorBadgeClass(g.skor)}`}>{g.skor}</span>
              </div>
            ))}
          </div>
          <div className="rk-drawer-summary-row">
            <span>Rata-rata Praktik</span>
            <span className={skorBadgeClass(rataG)} style={{ fontWeight: 700 }}>{rataG}</span>
          </div>
        </div>

        {/* Skor Kuis */}
        <div className="rk-drawer-section">
          <h4>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#ffa726', fontVariationSettings: "'FILL' 1" }}>quiz</span>
            Skor Kuis
          </h4>
          <div className="rk-drawer-kuis-box">
            <span className="rk-drawer-kuis-num">{skorKuis}</span>
            <span className="rk-drawer-kuis-label">/ 100</span>
          </div>
        </div>

        {/* Dugaan / Hipotesis */}
        <div className="rk-drawer-section">
          <h4>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#42a5f5', fontVariationSettings: "'FILL' 1" }}>psychology</span>
            Dugaan Awal (Hipotesis)
          </h4>
          {siswa.dugaan ? (
            <blockquote className="rk-drawer-dugaan">"{siswa.dugaan}"</blockquote>
          ) : (
            <p className="rk-drawer-empty">Belum ada dugaan yang ditulis.</p>
          )}
        </div>

        {/* Hapus */}
        <div className="rk-drawer-section rk-drawer-danger">
          {!konfirmHapus ? (
            <button className="rk-drawer-hapus-btn" onClick={() => setKonfirmHapus(true)}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
              Hapus Data Siswa Ini
            </button>
          ) : (
            <div className="rk-drawer-konfirm">
              <p>Yakin hapus semua data <strong>{siswa.nama}</strong>?</p>
              <div className="rk-drawer-konfirm-btns">
                <button className="rk-konfirm-ya" onClick={() => { onHapus(siswa.nama); onClose(); }}>
                  Ya, Hapus
                </button>
                <button className="rk-konfirm-batal" onClick={() => setKonfirmHapus(false)}>
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
export default function RekapGuru() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const toast = useToast();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cari, setCari] = useState('');
  const [filter, setFilter] = useState('semua');
  const [sort, setSort] = useState('tertinggi');
  const [sortOpen, setSortOpen] = useState(false);
  const [drawerSiswa, setDrawerSiswa] = useState(null);
  const [pemahamanOpen, setPemahamanOpen] = useState(true);
  const sortRef = useRef(null);

  const muatData = useCallback(async () => {
    const semua = await semuaSiswa();
    setData(semua);
    setLoading(false);
  }, []);

  useEffect(() => { muatData(); }, [muatData]);

  // Close sort dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (sesi?.peran !== 'guru') {
    return (
      <>
        <Topbar judul="Rekap Skor" />
        <main className="isi">
          <p style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Halaman ini hanya untuk guru.</p>
        </main>
      </>
    );
  }

  if (loading) return null;

  /* ── Calculations ── */
  function rataGame(siswa) {
    const scores = GAME_STEP_IDS.map(gid => siswa.skor?.[gid] || 0);
    return Math.round(scores.reduce((a, b) => a + b, 0) / GAME_STEP_IDS.length);
  }

  function skorAkhir(siswa) {
    const rg = rataGame(siswa);
    const kuis = siswa.skor?.kuis || 0;
    return Math.round((rg + kuis) / 2);
  }

  const jumlahSiswa = data.length;
  const skorSemuaKuis = data.map(d => d.skor?.kuis || 0);
  const rataKuis = jumlahSiswa > 0 ? Math.round(skorSemuaKuis.reduce((a, b) => a + b, 0) / jumlahSiswa) : 0;
  const tuntas = data.filter(d => (d.skor?.kuis || 0) >= 60).length;
  const rataGameKelas = jumlahSiswa > 0 ? Math.round(data.reduce((a, d) => a + rataGame(d), 0) / jumlahSiswa) : 0;

  // Per-materi averages
  const rataPerMateri = GAME_STEP_IDS.map(gid => {
    const avg = jumlahSiswa > 0
      ? Math.round(data.reduce((a, d) => a + (d.skor?.[gid] || 0), 0) / jumlahSiswa)
      : 0;
    return { id: gid, label: GAME_LABELS[gid], icon: GAME_ICONS[gid], color: GAME_COLORS[gid], avg };
  });

  /* ── Filter + Sort ── */
  let tampil = [...data];
  if (cari) tampil = tampil.filter(d => d.nama.toLowerCase().includes(cari.toLowerCase()));
  if (filter === 'tuntas') tampil = tampil.filter(d => (d.skor?.kuis || 0) >= 60);
  if (filter === 'belum') tampil = tampil.filter(d => (d.skor?.kuis || 0) < 60);
  if (sort === 'tertinggi') tampil.sort((a, b) => skorAkhir(b) - skorAkhir(a));
  else if (sort === 'terendah') tampil.sort((a, b) => skorAkhir(a) - skorAkhir(b));
  else if (sort === 'nama') tampil.sort((a, b) => a.nama.localeCompare(b.nama));

  /* ── Export functions ── */
  function handleCopy() {
    const header = ['Nama', ...GAME_STEP_IDS.map(g => GAME_LABELS[g]), 'Rata-rata Praktik', 'Kuis', 'Skor Akhir', 'Langkah'];
    const rows = data.map(d => [
      d.nama,
      ...GAME_STEP_IDS.map(gid => d.skor?.[gid] || 0),
      rataGame(d),
      d.skor?.kuis || 0,
      skorAkhir(d),
      `${jumlahSelesai(d.selesai || [])}/11`,
    ]);
    const teks = [header.join('\t'), ...rows.map(r => r.join('\t'))].join('\n');
    navigator.clipboard.writeText(teks).then(() => toast('Disalin ke clipboard!'));
  }

  function handleCSV() {
    const header = ['Nama', ...GAME_STEP_IDS.map(g => GAME_LABELS[g]), 'Rata-rata Praktik', 'Kuis', 'Skor Akhir', 'Langkah'];
    const rows = data.map(d => [
      d.nama,
      ...GAME_STEP_IDS.map(gid => d.skor?.[gid] || 0),
      rataGame(d),
      d.skor?.kuis || 0,
      skorAkhir(d),
      `${jumlahSelesai(d.selesai || [])}/11`,
    ]);
    const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'rekap-skor-lentera.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  async function handleHapusSiswa(nama) {
    await hapusProgres(nama);
    toast(`Data "${nama}" berhasil dihapus`);
    muatData();
  }

  const currentSort = SORT_OPTIONS.find(s => s.id === sort);

  return (
    <>
      <Topbar judul="Rekap Skor" />

      {/* Override .isi max-width — use rk-page as the full-width wrapper */}
      <main className="rk-page">
        <div className="rk-container">

          {/* ═══ HEADER — judul kiri, export buttons kanan ═══ */}
          <motion.div
            className="rk-header"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div>
              <h1 className="rk-title">Rekap Skor Siswa</h1>
              <p className="rk-subtitle">Data skor seluruh siswa yang terdaftar</p>
            </div>
            <div className="rk-header-actions">
              <motion.button className="rk-btn-export" onClick={handleCopy} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>content_copy</span>
                Salin Data
              </motion.button>
              <motion.button className="rk-btn-export" onClick={handleCSV} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>
                Unduh CSV
              </motion.button>
            </div>
          </motion.div>

          {/* ═══ DASHBOARD ATAS — 2 kolom: stats grid kiri, pemahaman kanan ═══ */}
          <motion.div
            className="rk-dashboard-top"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
          >
            {/* Kolom Kiri — 4 Stat Cards dalam grid 2×2 */}
            <div className="rk-dashboard-left">
              <div className="rk-stats">
                {[
                  { icon: 'group', label: 'Jumlah Siswa', val: jumlahSiswa, color: '#4361ee' },
                  { icon: 'quiz', label: 'Rata-rata Kuis', val: rataKuis, color: '#ffa726' },
                  { icon: 'check_circle', label: 'Siswa Tuntas (≥60)', val: tuntas, color: '#22c55e' },
                  { icon: 'science', label: 'Rata-rata Praktik', val: rataGameKelas, color: '#7c4dff' },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    className="rk-stat-card"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.07 }}
                    whileHover={{ y: -3 }}
                  >
                    <div className="rk-stat-icon-wrap" style={{ '--stat-c': s.color }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 22, color: s.color, fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                    </div>
                    <div className="rk-stat-num" style={{ color: s.color }}>
                      <CountUp target={s.val} />
                    </div>
                    <div className="rk-stat-label">{s.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Kolom Kanan — Tingkat Pemahaman per Materi */}
            <div className="rk-dashboard-right">
              <div className="rk-pemahaman">
                <button className="rk-pemahaman-toggle" onClick={() => setPemahamanOpen(p => !p)}>
                  <div className="rk-pemahaman-title">
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>insights</span>
                    <span>Tingkat Pemahaman per Materi</span>
                  </div>
                  <motion.span
                    className="material-symbols-outlined"
                    style={{ fontSize: 18, color: '#64748b' }}
                    animate={{ rotate: pemahamanOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                  >expand_more</motion.span>
                </button>
                <AnimatePresence>
                  {pemahamanOpen && (
                    <motion.div
                      className="rk-pemahaman-body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="rk-pemahaman-bars">
                        {rataPerMateri.map((m, i) => (
                          <div key={m.id} className="rk-pm-row">
                            <div className="rk-pm-label">
                              <span className="material-symbols-outlined" style={{ fontSize: 15, color: m.color, fontVariationSettings: "'FILL' 1" }}>{m.icon}</span>
                              <span>{m.label}</span>
                            </div>
                            <div className="rk-pm-track">
                              <motion.div
                                className="rk-pm-fill"
                                style={{ background: m.color }}
                                initial={{ width: 0 }}
                                animate={{ width: `${m.avg}%` }}
                                transition={{ duration: 0.7, delay: 0.05 * i, ease: [0.16, 1, 0.3, 1] }}
                              />
                            </div>
                            <span className="rk-pm-val">{m.avg}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* ═══ TABEL SKOR — full width card ═══ */}
          {data.length === 0 ? (
            <div className="rk-empty">
              <span className="material-symbols-outlined" style={{ fontSize: 48, color: 'rgba(255,255,255,0.08)' }}>person_off</span>
              <p>Belum ada data siswa.</p>
            </div>
          ) : (
            <motion.div
              className="rk-table-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
            >
              {/* Toolbar di dalam card */}
              <div className="rk-card-toolbar">
                <div className="rk-card-toolbar-left">
                  <div className="rk-search-wrap">
                    <span className="material-symbols-outlined rk-search-icon">search</span>
                    <input
                      type="text"
                      className="rk-search"
                      placeholder="Cari nama siswa..."
                      value={cari}
                      onChange={e => setCari(e.target.value)}
                    />
                    {cari && (
                      <button className="rk-search-clear" onClick={() => setCari('')}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="rk-card-toolbar-right">
                  {/* Filter tabs */}
                  <div className="rk-filter-tabs">
                    {FILTER_TABS.map(tab => (
                      <button
                        key={tab.id}
                        className={`rk-filter-tab${filter === tab.id ? ' active' : ''}`}
                        onClick={() => setFilter(tab.id)}
                      >
                        {filter === tab.id && (
                          <motion.div className="rk-filter-pill" layoutId="rekapFilterPill"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                        )}
                        <span style={{ position: 'relative', zIndex: 2 }}>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Sort dropdown */}
                  <div className="rk-sort-wrap" ref={sortRef}>
                    <button className="rk-sort-btn" onClick={() => setSortOpen(p => !p)}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{currentSort.icon}</span>
                      <span>{currentSort.label}</span>
                      <motion.span
                        className="material-symbols-outlined"
                        style={{ fontSize: 14, color: '#64748b' }}
                        animate={{ rotate: sortOpen ? 180 : 0 }}
                      >expand_more</motion.span>
                    </button>
                    <AnimatePresence>
                      {sortOpen && (
                        <motion.div
                          className="rk-sort-dropdown"
                          initial={{ opacity: 0, y: -6, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                        >
                          {SORT_OPTIONS.map(opt => (
                            <button key={opt.id}
                              className={`rk-sort-option${sort === opt.id ? ' active' : ''}`}
                              onClick={() => { setSort(opt.id); setSortOpen(false); }}
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>{opt.icon}</span>
                              {opt.label}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="rk-table-scroll">
                <table className="rk-table">
                  <thead>
                    <tr>
                      <th className="rk-th-nama">Nama Siswa</th>
                      {GAME_STEP_IDS.map(gid => (
                        <th key={gid} className="rk-th-skor">{GAME_LABELS[gid]}</th>
                      ))}
                      <th className="rk-th-skor">Skor Kuis</th>
                      <th className="rk-th-skor">Skor Akhir</th>
                      <th className="rk-th-skor">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tampil.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="rk-no-result">Tidak ada siswa yang cocok.</td>
                      </tr>
                    ) : (
                      tampil.map((d, idx) => {
                        const sa = skorAkhir(d);
                        const isTuntas = (d.skor?.kuis || 0) >= 60;
                        return (
                          <motion.tr
                            key={d.nama}
                            className="rk-row"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03, duration: 0.3 }}
                            onClick={() => setDrawerSiswa(d)}
                          >
                            <td className="rk-td-nama">
                              <AvatarInisial nama={d.nama} />
                              <span>{d.nama}</span>
                            </td>
                            {GAME_STEP_IDS.map(gid => {
                              const s = d.skor?.[gid] || 0;
                              return (
                                <td key={gid}>
                                  <span className={`rk-skor-badge ${skorBadgeClass(s)}`}>{s}</span>
                                </td>
                              );
                            })}
                            <td>
                              <span className={`rk-skor-badge ${skorBadgeClass(d.skor?.kuis || 0)}`}>
                                {d.skor?.kuis || 0}
                              </span>
                            </td>
                            <td>
                              <span className={`rk-skor-badge rk-skor-akhir ${skorBadgeClass(sa)}`}>{sa}</span>
                            </td>
                            <td>
                              <span className={`rk-status-badge ${isTuntas ? 'rk-status-tuntas' : 'rk-status-belum'}`}>
                                <span className="material-symbols-outlined" style={{ fontSize: 12, fontVariationSettings: "'FILL' 1" }}>
                                  {isTuntas ? 'check_circle' : 'pending'}
                                </span>
                                {isTuntas ? 'Tuntas' : 'Belum'}
                              </span>
                            </td>
                          </motion.tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className="rk-table-footer">
                <span>Menampilkan {tampil.length} dari {data.length} siswa</span>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* ═══ DRAWER ═══ */}
      <AnimatePresence>
        {drawerSiswa && (
          <DrawerSiswa
            siswa={drawerSiswa}
            onClose={() => setDrawerSiswa(null)}
            onHapus={handleHapusSiswa}
          />
        )}
      </AnimatePresence>
    </>
  );
}
