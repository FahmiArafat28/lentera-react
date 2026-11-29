import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Topbar from '../components/Topbar';
import '../assets/css/panduan.css';

/* ═══════════════════════════════════════════════════════
   DATA CONSTANTS
   ═══════════════════════════════════════════════════════ */
const SKENARIO = [
  {
    judul: 'Stimulasi',
    waktu: '10 menit',
    ikon: 'play_circle',
    color: '#4361ee',
    guru: 'Tampilkan halaman Stimulasi di layar proyektor. Minta siswa mengamati 6 fenomena perubahan wujud dan menekan tombol "Amati Perubahan" satu per satu.',
    siswa: 'Mengamati animasi/video fenomena dan mendiskusikan apa yang mereka lihat dengan teman sebangku.',
    pemantik: 'Pernahkah kalian melihat es batu yang lama-lama habis? Ke mana perginya es itu?',
  },
  {
    judul: 'Identifikasi',
    waktu: '5 menit',
    ikon: 'edit_note',
    color: '#7c4dff',
    guru: 'Arahkan siswa ke halaman Identifikasi untuk menuliskan dugaan awal (hipotesis) tentang perubahan wujud benda.',
    siswa: 'Menuliskan hipotesis sederhana tentang mengapa dan bagaimana benda berubah wujud.',
    pemantik: 'Menurut kalian, apa yang membuat es batu bisa mencair? Tuliskan dugaan kalian!',
  },
  {
    judul: 'Praktik Game',
    waktu: '20 menit',
    ikon: 'sports_esports',
    color: '#f59e0b',
    guru: 'Bimbing siswa bermain 6 game drag-and-drop. Perhatikan siswa yang kesulitan pada menyublim dan mengkristal karena konsep ini paling abstrak.',
    siswa: 'Bermain game interaktif untuk setiap jenis perubahan wujud, menyusun kartu langkah dengan benar.',
    pemantik: 'Coba pikirkan: apa bedanya menguap dan menyublim? Keduanya jadi gas, tapi dari wujud apa?',
  },
  {
    judul: 'Catatan Ilmiah',
    waktu: '10 menit',
    ikon: 'menu_book',
    color: '#22c55e',
    guru: 'Bahas catatan ilmiah bersama kelas. Gunakan diagram interaktif untuk menjelaskan hubungan antar 6 perubahan wujud.',
    siswa: 'Membaca catatan ilmiah dan mengeksplorasi diagram interaktif yang menghubungkan semua perubahan wujud.',
    pemantik: 'Lihat diagram ini — perubahan mana yang merupakan kebalikan satu sama lain?',
  },
  {
    judul: 'Kuis',
    waktu: '10 menit',
    ikon: 'quiz',
    color: '#ef5350',
    guru: 'Siswa mengerjakan 5 soal pilihan ganda secara mandiri. Setelah semua selesai, bahas pembahasan bersama.',
    siswa: 'Mengerjakan kuis 5 soal untuk menguji pemahaman, hanya satu kali pengerjaan.',
    pemantik: 'Kerjakan sendiri dulu ya, setelah semua selesai kita bahas bersama jawabannya!',
  },
  {
    judul: 'Kesimpulan',
    waktu: '10 menit',
    ikon: 'fact_check',
    color: '#26c6da',
    guru: 'Gunakan kartu flip dan diagram di halaman Kesimpulan untuk merangkum. Bandingkan dugaan awal siswa dengan pemahaman akhir mereka.',
    siswa: 'Membalik kartu rangkuman dan melihat diagram untuk memahami hubungan semua perubahan wujud secara utuh.',
    pemantik: 'Sekarang bandingkan dengan dugaan awal kalian — apakah ada yang berubah?',
  },
];

const MATERI = [
  { nama: 'Mencair', dari: 'Padat', ke: 'Cair', kalor: 'serap', color: '#ef5350', ikon: 'ac_unit', contoh: 'Es batu → air, cokelat di tangan', partikel: 'Ikatan antar partikel melemah, partikel bergerak lebih bebas', miskonsepsi: 'Siswa sering mengira benda "hilang" saat mencair, padahal hanya berubah wujud.' },
  { nama: 'Membeku', dari: 'Cair', ke: 'Padat', kalor: 'lepas', color: '#66bb6a', ikon: 'kitchen', contoh: 'Air → es batu, lilin meleleh mengeras', partikel: 'Partikel melambat dan tersusun rapat membentuk struktur padat', miskonsepsi: 'Siswa mengira membeku hanya terjadi di suhu sangat dingin, padahal lilin juga membeku di suhu ruang.' },
  { nama: 'Menguap', dari: 'Cair', ke: 'Gas', kalor: 'serap', color: '#ff7043', ikon: 'dry_cleaning', contoh: 'Air mendidih → uap, baju basah mengering', partikel: 'Partikel bergerak sangat cepat dan lepas ke udara', miskonsepsi: 'Siswa sulit membedakan menguap (perlahan) dan mendidih (cepat di titik didih).' },
  { nama: 'Mengembun', dari: 'Gas', ke: 'Cair', kalor: 'lepas', color: '#ec407a', ikon: 'local_cafe', contoh: 'Uap air → embun pagi, titik air di gelas dingin', partikel: 'Partikel gas melambat saat didinginkan dan berkumpul menjadi tetesan cairan', miskonsepsi: 'Siswa sering mengira embun di gelas berasal dari air yang merembes keluar gelas.' },
  { nama: 'Menyublim', dari: 'Padat', ke: 'Gas', kalor: 'serap', color: '#ab47bc', ikon: 'air_freshener', contoh: 'Kapur barus mengecil → hilang, es kering berasap', partikel: 'Partikel langsung lepas dari susunan padat menjadi gas tanpa melewati fase cair', miskonsepsi: 'Siswa sulit memahami karena tidak ada fase cair yang terlihat — sering dikira benda "menghilang".' },
  { nama: 'Mengkristal', dari: 'Gas', ke: 'Padat', kalor: 'lepas', color: '#26c6da', ikon: 'severe_cold', contoh: 'Uap air → bunga es di freezer, salju terbentuk', partikel: 'Partikel gas langsung tersusun rapat menjadi kristal padat', miskonsepsi: 'Siswa mengira salju adalah air beku (membeku), padahal salju terbentuk langsung dari uap air (mengkristal).' },
];

const TABS = [
  { id: 'skenario', label: 'Skenario Mengajar', ikon: 'school' },
  { id: 'materi', label: 'Bank Materi', ikon: 'science' },
  { id: 'rubrik', label: 'Rubrik & Simulasi', ikon: 'calculate' },
  { id: 'teknis', label: 'Panduan Teknis', ikon: 'settings' },
];

/* ═══════════════════════════════════════════════════════
   LKPD HTML GENERATOR
   ═══════════════════════════════════════════════════════ */
function generateLKPDHTML() {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>LKPD Perubahan Wujud Benda</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;color:#1a1a1a;line-height:1.6;padding:24px;max-width:210mm;margin:0 auto;background:#fff}
h1{font-size:16pt;text-align:center;margin-bottom:4px}
h2{font-size:12pt;margin:16px 0 8px;padding-bottom:4px;border-bottom:2px solid #f59e0b}
h3{font-size:11pt;margin:12px 0 6px}
.header{text-align:center;border-bottom:3px double #333;padding-bottom:12px;margin-bottom:16px}
.header p{font-size:10pt;color:#555}
.identitas{display:flex;gap:24px;margin:12px 0 16px;flex-wrap:wrap}
.identitas label{font-weight:600;min-width:80px}
.identitas .field{flex:1;border-bottom:1.5px dotted #999;min-width:150px;padding-bottom:2px}
table{width:100%;border-collapse:collapse;margin:8px 0 16px;font-size:10pt}
th,td{border:1px solid #ccc;padding:8px 10px;text-align:left}
th{background:#fef3c7;font-weight:700;color:#92400e}
.petunjuk{background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:12px 16px;margin:12px 0;font-size:10pt}
.petunjuk strong{color:#92400e}
.soal{margin:8px 0}
.soal p{margin-bottom:4px;font-weight:600}
.jawab{border:1px dashed #ccc;min-height:60px;border-radius:4px;margin:4px 0 12px;padding:8px}
.kesimpulan{border:2px solid #f59e0b;border-radius:8px;min-height:80px;padding:12px;margin:8px 0}
.footer{text-align:center;font-size:9pt;color:#888;margin-top:20px;border-top:1px solid #ddd;padding-top:8px}
@media print{body{padding:12px}@page{size:A4;margin:15mm}}
</style>
</head>
<body>
<div class="header">
<p style="font-size:9pt;letter-spacing:1px">LEMBAR KERJA PESERTA DIDIK (LKPD)</p>
<h1>Perubahan Wujud Benda</h1>
<p>Mata Pelajaran IPAS — Kelas IV SD/MI</p>
<p style="font-size:9pt;margin-top:4px">Media Pembelajaran: LentERA (Lingkungan Edukasi Terpadu untuk Eksplorasi dan Riset Aktif)</p>
</div>

<div class="identitas">
<div style="display:flex;align-items:center;gap:6px;flex:1"><label>Nama Siswa:</label><div class="field"></div></div>
<div style="display:flex;align-items:center;gap:6px"><label>Kelas:</label><div class="field" style="min-width:80px"></div></div>
<div style="display:flex;align-items:center;gap:6px"><label>Tanggal:</label><div class="field" style="min-width:120px"></div></div>
</div>

<div class="petunjuk">
<strong>Petunjuk Pengerjaan:</strong><br>
1. Buka aplikasi LentERA di browser.<br>
2. Ikuti alur pembelajaran: Stimulasi → Identifikasi → Game → Catatan Ilmiah → Kuis → Kesimpulan.<br>
3. Amati setiap fenomena perubahan wujud, lalu isi tabel pengamatan di bawah ini.<br>
4. Jawab pertanyaan diskusi berdasarkan pengamatanmu.<br>
5. Tulis kesimpulanmu di kolom yang tersedia.
</div>

<h2>A. Tabel Pengamatan Eksperimen</h2>
<p style="font-size:10pt;color:#555;margin-bottom:6px">Isilah tabel berikut berdasarkan pengamatanmu di aplikasi LentERA:</p>
<table>
<thead><tr><th style="width:18%">Perubahan Wujud</th><th style="width:14%">Wujud Awal</th><th style="width:14%">Wujud Akhir</th><th style="width:16%">Peristiwa Kalor</th><th>Contoh dalam Kehidupan</th></tr></thead>
<tbody>
<tr><td><strong>Mencair</strong></td><td></td><td></td><td></td><td></td></tr>
<tr><td><strong>Membeku</strong></td><td></td><td></td><td></td><td></td></tr>
<tr><td><strong>Menguap</strong></td><td></td><td></td><td></td><td></td></tr>
<tr><td><strong>Mengembun</strong></td><td></td><td></td><td></td><td></td></tr>
<tr><td><strong>Menyublim</strong></td><td></td><td></td><td></td><td></td></tr>
<tr><td><strong>Mengkristal</strong></td><td></td><td></td><td></td><td></td></tr>
</tbody>
</table>

<h2>B. Pertanyaan Diskusi & Refleksi</h2>
<div class="soal"><p>1. Apa perbedaan antara menguap dan menyublim? Jelaskan dengan contoh!</p><div class="jawab"></div></div>
<div class="soal"><p>2. Mengapa embun muncul di pagi hari pada daun dan rumput? Perubahan wujud apa yang terjadi?</p><div class="jawab"></div></div>
<div class="soal"><p>3. Sebutkan 2 contoh perubahan wujud yang melepas kalor dan jelaskan mengapa benda melepas kalor!</p><div class="jawab"></div></div>

<h2>C. Kesimpulan</h2>
<p style="font-size:10pt;color:#555;margin-bottom:6px">Tuliskan kesimpulanmu tentang perubahan wujud benda berdasarkan seluruh kegiatan pembelajaran hari ini:</p>
<div class="kesimpulan"></div>

<div class="footer">LKPD ini dihasilkan oleh aplikasi LentERA — Media Pembelajaran Interaktif Perubahan Wujud Benda</div>
</body>
</html>`;
}

/* ═══════════════════════════════════════════════════════
   LKPD PREVIEW MODAL
   ═══════════════════════════════════════════════════════ */
function ModalLKPD({ onClose }) {
  const toast = useToast();

  function handlePrint() {
    const w = window.open('', '_blank', 'width=800,height=900');
    w.document.write(generateLKPDHTML());
    w.document.close();
    setTimeout(() => w.print(), 400);
  }

  function handleDownload() {
    const blob = new Blob([generateLKPDHTML()], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'LKPD-Perubahan-Wujud-Benda.html';
    a.click();
    URL.revokeObjectURL(url);
    toast('LKPD berhasil diunduh!');
  }

  return (
    <motion.div
      className="pg-modal-backdrop"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="pg-modal"
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="pg-modal-head">
          <h3>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>description</span>
            Pratinjau LKPD
          </h3>
          <button className="pg-modal-close" onClick={onClose}>
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
          </button>
        </div>
        <div className="pg-modal-preview">
          <iframe
            title="LKPD Preview"
            srcDoc={generateLKPDHTML()}
          />
        </div>
        <div className="pg-modal-actions">
          <motion.button className="pg-btn-cetak" onClick={handlePrint} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>print</span>
            Cetak / Simpan PDF
          </motion.button>
          <motion.button className="pg-btn-unduh" onClick={handleDownload} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>download</span>
            Unduh File LKPD (.html)
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB 1 — SKENARIO MENGAJAR
   ═══════════════════════════════════════════════════════ */
function TabSkenario() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
    >
      <div className="pg-skenario-header">
        <h3>
          <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>route</span>
          Alur Discovery Learning — 6 Tahap
        </h3>
        <p className="pg-skenario-sub">Total waktu: ±75 menit. Klik setiap tahap untuk melihat detail aktivitas.</p>
      </div>
      <div className="pg-timeline">
        {SKENARIO.map((s, i) => {
          const isOpen = openIdx === i;
          return (
            <motion.div
              key={i}
              className={`pg-timeline-item${isOpen ? ' active' : ''}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="pg-timeline-dot" style={{ background: s.color }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#fff', fontVariationSettings: "'FILL' 1" }}>{s.ikon}</span>
              </div>
              <div className="pg-timeline-content">
                <button className="pg-timeline-toggle" onClick={() => setOpenIdx(isOpen ? null : i)}>
                  <div className="pg-timeline-title-row">
                    <span className="pg-timeline-step">Tahap {i + 1}</span>
                    <span className="pg-timeline-judul">{s.judul}</span>
                    <span className="pg-timeline-waktu">
                      <span className="material-symbols-outlined" style={{ fontSize: 13 }}>schedule</span>
                      {s.waktu}
                    </span>
                  </div>
                  <motion.span
                    className="material-symbols-outlined pg-timeline-chevron"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >expand_more</motion.span>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      className="pg-timeline-detail"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="pg-detail-grid">
                        <div className="pg-detail-card">
                          <h4><span className="material-symbols-outlined" style={{ fontSize: 15, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>person</span> Aktivitas Guru</h4>
                          <p>{s.guru}</p>
                        </div>
                        <div className="pg-detail-card">
                          <h4><span className="material-symbols-outlined" style={{ fontSize: 15, color: '#4361ee', fontVariationSettings: "'FILL' 1" }}>group</span> Aktivitas Siswa</h4>
                          <p>{s.siswa}</p>
                        </div>
                      </div>
                      <div className="pg-pemantik">
                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#fbbf24', fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
                        <div>
                          <strong>Pertanyaan Pemantik:</strong>
                          <p>"{s.pemantik}"</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB 2 — BANK MATERI
   ═══════════════════════════════════════════════════════ */
function TabMateri() {
  const [openCard, setOpenCard] = useState(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
    >
      <div className="pg-skenario-header">
        <h3>
          <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>science</span>
          6 Perubahan Wujud Benda & Kunci Konsep
        </h3>
        <p className="pg-skenario-sub">Klik kartu untuk melihat detail partikel, contoh, dan catatan miskonsepsi.</p>
      </div>
      <div className="pg-materi-grid">
        {MATERI.map((m, i) => {
          const isSerap = m.kalor === 'serap';
          const isOpen = openCard === i;
          return (
            <motion.div
              key={m.nama}
              className={`pg-materi-card${isOpen ? ' expanded' : ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => setOpenCard(isOpen ? null : i)}
              style={{ '--materi-c': m.color }}
            >
              <div className="pg-materi-head">
                <div className="pg-materi-icon" style={{ background: `${m.color}18`, boxShadow: `0 0 20px ${m.color}22` }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 22, color: m.color, fontVariationSettings: "'FILL' 1" }}>{m.ikon}</span>
                </div>
                <div>
                  <h4>{m.nama}</h4>
                  <span className="pg-materi-arah">{m.dari} → {m.ke}</span>
                </div>
                <span className={`pg-materi-kalor-badge ${isSerap ? 'serap' : 'lepas'}`}>
                  <span className="material-symbols-outlined" style={{ fontSize: 13, fontVariationSettings: "'FILL' 1" }}>
                    {isSerap ? 'wb_sunny' : 'ac_unit'}
                  </span>
                  {isSerap ? 'Serap Kalor' : 'Lepas Kalor'}
                </span>
              </div>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    className="pg-materi-detail"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="pg-materi-info-row">
                      <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#4ade80' }}>bubble_chart</span>
                      <div><strong>Perubahan Partikel:</strong> {m.partikel}</div>
                    </div>
                    <div className="pg-materi-info-row">
                      <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#60a5fa' }}>auto_awesome</span>
                      <div><strong>Contoh Sehari-hari:</strong> {m.contoh}</div>
                    </div>
                    <div className="pg-materi-miskonsepsi">
                      <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#fbbf24', fontVariationSettings: "'FILL' 1" }}>warning</span>
                      <div><strong>Miskonsepsi Umum:</strong> {m.miskonsepsi}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB 3 — RUBRIK & SIMULASI PENILAIAN
   ═══════════════════════════════════════════════════════ */
function TabRubrik() {
  const [kesalahan, setKesalahan] = useState(1);
  const [benarKuis, setBenarKuis] = useState(4);

  const skorGame = Math.max(40, 100 - 20 * kesalahan);
  const skorKuis = benarKuis * 20;
  const skorAkhir = Math.round((skorGame + skorKuis) / 2);
  const tuntas = skorKuis >= 60;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
    >
      {/* Rumus Cards */}
      <div className="pg-rubrik-cards">
        {[
          { label: 'Skor Game', rumus: 'max(40, 100 − 20 × kesalahan)', note: 'Skor terbaik dari setiap percobaan yang disimpan', ikon: 'sports_esports', color: '#f59e0b' },
          { label: 'Skor Kuis', rumus: '5 soal × 20 poin = 100', note: 'Satu kali pengerjaan, tidak bisa diulang', ikon: 'quiz', color: '#4361ee' },
          { label: 'Skor Akhir', rumus: '(rata-rata game + skor kuis) / 2', note: 'Kombinasi praktik dan teori', ikon: 'functions', color: '#7c4dff' },
          { label: 'Batas Tuntas', rumus: 'Skor Kuis ≥ 60', note: 'Ketuntasan minimal dihitung dari kuis', ikon: 'check_circle', color: '#22c55e' },
        ].map((r, i) => (
          <motion.div
            key={r.label}
            className="pg-rubrik-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
          >
            <div className="pg-rubrik-icon" style={{ background: `${r.color}15` }}>
              <span className="material-symbols-outlined" style={{ fontSize: 20, color: r.color, fontVariationSettings: "'FILL' 1" }}>{r.ikon}</span>
            </div>
            <div>
              <h4 style={{ color: '#e2e8f0', fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>{r.label}</h4>
              <code className="pg-rubrik-rumus">{r.rumus}</code>
              <p style={{ color: '#64748b', fontSize: '0.75rem', margin: '4px 0 0' }}>{r.note}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Kalkulator Simulasi */}
      <div className="pg-simulator">
        <h3>
          <span className="material-symbols-outlined" style={{ fontSize: 20, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>calculate</span>
          Kalkulator Simulasi Nilai
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: 16 }}>Geser slider untuk mensimulasikan skor siswa.</p>

        <div className="pg-sim-grid">
          <div className="pg-sim-slider-group">
            <label>
              <span className="material-symbols-outlined" style={{ fontSize: 15, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>sports_esports</span>
              Jumlah Kesalahan Game
            </label>
            <input
              type="range" min={0} max={5} value={kesalahan}
              onChange={e => setKesalahan(+e.target.value)}
              className="pg-slider"
              style={{ '--slider-c': '#f59e0b' }}
            />
            <div className="pg-sim-val-row">
              <span className="pg-sim-val">{kesalahan} kesalahan</span>
              <span className="pg-sim-result" style={{ color: '#f59e0b' }}>Skor Game: {skorGame}</span>
            </div>
          </div>

          <div className="pg-sim-slider-group">
            <label>
              <span className="material-symbols-outlined" style={{ fontSize: 15, color: '#4361ee', fontVariationSettings: "'FILL' 1" }}>quiz</span>
              Jumlah Benar Kuis (dari 5 soal)
            </label>
            <input
              type="range" min={0} max={5} value={benarKuis}
              onChange={e => setBenarKuis(+e.target.value)}
              className="pg-slider"
              style={{ '--slider-c': '#4361ee' }}
            />
            <div className="pg-sim-val-row">
              <span className="pg-sim-val">{benarKuis} benar</span>
              <span className="pg-sim-result" style={{ color: '#4361ee' }}>Skor Kuis: {skorKuis}</span>
            </div>
          </div>
        </div>

        <div className="pg-sim-output">
          <div className="pg-sim-skor-akhir">
            <span className="pg-sim-skor-num">{skorAkhir}</span>
            <span className="pg-sim-skor-label">Skor Akhir</span>
          </div>
          <div className={`pg-sim-status ${tuntas ? 'tuntas' : 'belum'}`}>
            <span className="material-symbols-outlined" style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}>
              {tuntas ? 'check_circle' : 'cancel'}
            </span>
            <span>{tuntas ? 'TUNTAS' : 'BELUM TUNTAS'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   TAB 4 — PANDUAN TEKNIS
   ═══════════════════════════════════════════════════════ */
function TabTeknis() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  function salinPassword() {
    navigator.clipboard.writeText('guru123').then(() => {
      toast('Password disalin!');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const TIPS = [
    {
      ikon: 'save', color: '#4361ee', judul: 'Penyimpanan Data',
      isi: 'Data siswa tersimpan di localStorage browser perangkat masing-masing. Setiap perangkat memiliki data terpisah — jika siswa berpindah perangkat, data tidak ikut berpindah.',
    },
    {
      ikon: 'delete_forever', color: '#ef5350', judul: 'Reset Data Siswa',
      isi: 'Gunakan halaman Rekap Skor Guru untuk menghapus data siswa secara individual. Buka detail siswa, lalu klik "Hapus Data Siswa Ini" di bagian bawah. Untuk reset seluruh data, hapus localStorage browser.',
    },
    {
      ikon: 'tv', color: '#7c4dff', judul: 'Proyektor & Presentasi',
      isi: 'Buka file index.html di browser, lalu sambungkan ke proyektor. Halaman Stimulasi dan Kesimpulan cocok ditampilkan bersama di layar besar. Siswa bisa mengikuti di perangkat masing-masing untuk game dan kuis.',
    },
    {
      ikon: 'tablet_android', color: '#22c55e', judul: 'Penggunaan di Tablet',
      isi: 'Aplikasi sudah responsif untuk tablet. Pastikan orientasi landscape untuk pengalaman terbaik pada game drag-and-drop. Sentuh dan tahan untuk drag pada perangkat sentuh.',
    },
    {
      ikon: 'wifi_off', color: '#ff7043', judul: 'Mode Offline',
      isi: 'Aplikasi berjalan sepenuhnya offline via protocol file://. Tidak perlu koneksi internet. Cukup salin seluruh folder ke flashdisk atau perangkat masing-masing, lalu buka file index.html di browser.',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
    >
      {/* Password Card */}
      <div className="pg-password-card">
        <div className="pg-password-left">
          <span className="material-symbols-outlined" style={{ fontSize: 24, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>lock</span>
          <div>
            <h4>Password Login Guru</h4>
            <p>Gunakan password ini untuk masuk sebagai guru dan mengakses fitur rekap skor serta panduan.</p>
          </div>
        </div>
        <div className="pg-password-right">
          <code className="pg-password-code">guru123</code>
          <motion.button
            className="pg-btn-salin"
            onClick={salinPassword}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}>
              {copied ? 'check' : 'content_copy'}
            </span>
            {copied ? 'Tersalin!' : 'Salin'}
          </motion.button>
        </div>
      </div>

      {/* Tips Cards */}
      <div className="pg-teknis-grid">
        {TIPS.map((t, i) => (
          <motion.div
            key={t.judul}
            className="pg-teknis-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
          >
            <div className="pg-teknis-icon" style={{ background: `${t.color}12` }}>
              <span className="material-symbols-outlined" style={{ fontSize: 22, color: t.color, fontVariationSettings: "'FILL' 1" }}>{t.ikon}</span>
            </div>
            <h4>{t.judul}</h4>
            <p>{t.isi}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
export default function PanduanGuru() {
  const { sesi } = useAuth();
  const [activeTab, setActiveTab] = useState('skenario');
  const [showLKPD, setShowLKPD] = useState(false);

  if (sesi?.peran !== 'guru') {
    return (
      <>
        <Topbar judul="Panduan Guru" />
        <main className="isi">
          <p style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Halaman ini hanya untuk guru.</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Topbar judul="Panduan Guru" />
      <main className="pg-page">
        <div className="pg-container">

          {/* ═══ HERO BANNER — 2 columns ═══ */}
          <motion.div
            className="pg-hero"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Left — Info */}
            <div className="pg-hero-left">
              <h1 className="pg-hero-title">Panduan Guru & Perangkat Pembelajaran</h1>
              <p className="pg-hero-desc">
                LentERA (<strong>L</strong>ingkungan <strong>E</strong>dukasi <strong>T</strong>erpadu untuk <strong>E</strong>ksplorasi dan <strong>R</strong>iset <strong>A</strong>ktif) adalah media pembelajaran interaktif berbasis <em>Discovery Learning</em> untuk mata pelajaran IPAS Kelas IV SD/MI, materi Perubahan Wujud Benda. Siswa belajar melalui 6 tahap: stimulasi, identifikasi, game, catatan ilmiah, kuis, dan kesimpulan.
              </p>
              <div className="pg-hero-badges">
                <span className="pg-badge">
                  <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>wifi_off</span>
                  Mode Offline
                </span>
                <span className="pg-badge">
                  <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>save</span>
                  Penyimpanan Lokal
                </span>
                <span className="pg-badge">
                  <span className="material-symbols-outlined" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>shield_person</span>
                  Akses Guru
                </span>
              </div>
            </div>

            {/* Right — LKPD Download Panel */}
            <div className="pg-hero-right">
              <div className="pg-lkpd-card">
                <div className="pg-lkpd-shimmer" />
                <motion.div
                  className="pg-lkpd-icon"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 40, color: '#f59e0b', fontVariationSettings: "'FILL' 1" }}>description</span>
                </motion.div>
                <h3>Lembar Kerja Peserta Didik</h3>
                <p>LKPD Perubahan Wujud Benda — siap cetak A4 dengan tabel pengamatan, pertanyaan diskusi, dan kolom kesimpulan.</p>
                <div className="pg-lkpd-btns">
                  <motion.button
                    className="pg-lkpd-btn-preview"
                    onClick={() => setShowLKPD(true)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>visibility</span>
                    Pratinjau LKPD
                  </motion.button>
                  <motion.button
                    className="pg-lkpd-btn-download"
                    onClick={() => {
                      const blob = new Blob([generateLKPDHTML()], { type: 'text/html' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url; a.download = 'LKPD-Perubahan-Wujud-Benda.html'; a.click();
                      URL.revokeObjectURL(url);
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>download</span>
                    Unduh LKPD Siswa (Siap Cetak / PDF)
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ═══ TABS ═══ */}
          <div className="pg-tabs-bar">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`pg-tab-btn${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {activeTab === tab.id && (
                  <motion.div className="pg-tab-pill" layoutId="panduanTabPill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <span className="material-symbols-outlined pg-tab-icon" style={{ fontVariationSettings: "'FILL' 1" }}>{tab.ikon}</span>
                <span className="pg-tab-label">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* ═══ TAB CONTENT ═══ */}
          <div className="pg-tab-content">
            <AnimatePresence mode="wait">
              {activeTab === 'skenario' && <TabSkenario key="skenario" />}
              {activeTab === 'materi' && <TabMateri key="materi" />}
              {activeTab === 'rubrik' && <TabRubrik key="rubrik" />}
              {activeTab === 'teknis' && <TabTeknis key="teknis" />}
            </AnimatePresence>
          </div>

        </div>
      </main>

      {/* ═══ LKPD Modal ═══ */}
      <AnimatePresence>
        {showLKPD && <ModalLKPD key="lkpd-modal" onClose={() => setShowLKPD(false)} />}
      </AnimatePresence>
    </>
  );
}
