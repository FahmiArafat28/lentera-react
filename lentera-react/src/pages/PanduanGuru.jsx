import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Topbar from '../components/Topbar';

const LANGKAH_MENGAJAR = [
  { judul: 'Pembukaan & Apersepsi', waktu: '10 menit', desk: 'Tanyakan pengalaman siswa tentang es mencair, baju kering, atau embun pagi. Hubungkan dengan konsep perubahan wujud.' },
  { judul: 'Demonstrasi Fenomena', waktu: '10 menit', desk: 'Gunakan halaman Stimulasi untuk menampilkan 6 fenomena. Minta siswa mengamati dan menekan tombol "Amati Perubahan".' },
  { judul: 'Menulis Dugaan', waktu: '5 menit', desk: 'Arahkan siswa menuliskan hipotesis mereka di halaman Identifikasi.' },
  { judul: 'Praktik Game', waktu: '20 menit', desk: 'Siswa bermain 6 game drag-and-drop. Bimbing jika ada yang kesulitan, terutama menyublim dan mengkristal.' },
  { judul: 'Diskusi Catatan Ilmiah', waktu: '10 menit', desk: 'Bahas catatan ilmiah bersama. Klik diagram interaktif untuk menjelaskan hubungan antar perubahan wujud.' },
  { judul: 'Kuis', waktu: '10 menit', desk: 'Siswa mengerjakan 5 soal pilihan ganda. Bahas pembahasan setelah semua selesai.' },
  { judul: 'Kesimpulan', waktu: '10 menit', desk: 'Gunakan kartu flip dan diagram untuk merangkum. Bandingkan dugaan awal siswa dengan pemahaman akhir.' },
  { judul: 'Refleksi & Penutup', waktu: '5 menit', desk: 'Lihat rekap skor di halaman Rekap Guru. Apresiasi siswa yang tuntas dan beri motivasi yang belum.' },
];

const MATERI = [
  { nama: 'Mencair', dari: 'Padat', ke: 'Cair', kalor: 'Serap', contoh: 'Es batu → air' },
  { nama: 'Membeku', dari: 'Cair', ke: 'Padat', kalor: 'Lepas', contoh: 'Air → es batu' },
  { nama: 'Menguap', dari: 'Cair', ke: 'Gas', kalor: 'Serap', contoh: 'Air mendidih → uap' },
  { nama: 'Mengembun', dari: 'Gas', ke: 'Cair', kalor: 'Lepas', contoh: 'Uap air → embun' },
  { nama: 'Menyublim', dari: 'Padat', ke: 'Gas', kalor: 'Serap', contoh: 'Kapur barus → hilang' },
  { nama: 'Mengkristal', dari: 'Gas', ke: 'Padat', kalor: 'Lepas', contoh: 'Uap air → bunga es' },
];

export default function PanduanGuru() {
  const navigate = useNavigate();
  const { sesi } = useAuth();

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
      <main className="isi panduan-isi">
        <div className="intro-rekap">
          <h1>Panduan Guru</h1>
          <p>Panduan penggunaan LentERA untuk pembelajaran IPA di kelas.</p>
        </div>

        <div className="kartu-panduan">
          <h2>Tentang LentERA</h2>
          <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.6 }}>
            LentERA (Lingkungan Edukasi Terpadu untuk Eksplorasi dan Riset Aktif) adalah media interaktif untuk mempelajari <strong style={{ color: '#e2e8f0' }}>perubahan wujud benda</strong> bagi siswa SD. Materi mencakup 6 perubahan wujud: mencair, membeku, menguap, mengembun, menyublim, dan mengkristal.
          </p>
        </div>

        <div className="kartu-panduan">
          <h2>Alur Pembelajaran</h2>
          <div className="tabel-wrap">
            <table className="tabel-ringkas">
              <thead>
                <tr><th>Tahap</th><th>Halaman</th><th>Kegiatan</th></tr>
              </thead>
              <tbody>
                <tr><td>1</td><td>Stimulasi</td><td>Mengamati 6 fenomena perubahan wujud</td></tr>
                <tr><td>2</td><td>Identifikasi</td><td>Menuliskan dugaan awal (hipotesis)</td></tr>
                <tr><td>3</td><td>Game (×6)</td><td>Praktik drag-and-drop untuk tiap perubahan</td></tr>
                <tr><td>4</td><td>Catatan Ilmiah</td><td>Mereview materi dan diagram interaktif</td></tr>
                <tr><td>5</td><td>Kuis</td><td>5 soal pilihan ganda</td></tr>
                <tr><td>6</td><td>Kesimpulan</td><td>Diagram dan kartu flip rangkuman</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="kartu-panduan">
          <h2>Langkah Mengajar</h2>
          <ol className="langkah-panduan">
            {LANGKAH_MENGAJAR.map((l, i) => (
              <li key={i}>
                <strong>{l.judul}</strong>{' '}
                <span style={{ fontSize: '0.75rem', color: '#fea619' }}>⏱ {l.waktu}</span>
                <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>{l.desk}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="kartu-panduan">
          <h2>Materi: 6 Perubahan Wujud</h2>
          <div className="tabel-wrap">
            <table className="tabel-ringkas">
              <thead>
                <tr><th>Nama</th><th>Dari</th><th>Ke</th><th>Kalor</th><th>Contoh</th></tr>
              </thead>
              <tbody>
                {MATERI.map(m => (
                  <tr key={m.nama}>
                    <td><strong style={{ color: '#e2e8f0' }}>{m.nama}</strong></td>
                    <td>{m.dari}</td>
                    <td>{m.ke}</td>
                    <td>{m.kalor}</td>
                    <td>{m.contoh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="kartu-panduan">
          <h2>Sistem Penilaian</h2>
          <div style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.8 }}>
            <p><strong style={{ color: '#e2e8f0' }}>Game:</strong> Skor = max(40, 100 - 20 × kesalahan). Skor terbaik disimpan.</p>
            <p><strong style={{ color: '#e2e8f0' }}>Kuis:</strong> 5 soal × 20 poin = 100. Satu kali pengerjaan.</p>
            <p><strong style={{ color: '#e2e8f0' }}>Skor Akhir:</strong> (rata-rata game + skor kuis) / 2</p>
            <p><strong style={{ color: '#e2e8f0' }}>Tuntas:</strong> Skor kuis ≥ 60</p>
          </div>
        </div>

        <div className="catatan-panduan">
          <strong>Catatan Teknis:</strong> Aplikasi berjalan offline via file://. Data siswa tersimpan di localStorage browser. Password guru: guru123. Responsif untuk tablet dan desktop.
        </div>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button className="btn btn-primary" onClick={() => navigate('/beranda')}>
            Kembali ke Beranda
          </button>
        </div>
      </main>
    </>
  );
}
