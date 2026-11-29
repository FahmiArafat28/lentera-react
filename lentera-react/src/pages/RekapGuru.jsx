import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import Topbar from '../components/Topbar';
import { semuaSiswa } from '../utils/storage';
import { jumlahSelesai } from '../utils/progress';

const GAME_STEP_IDS = ['game1', 'game2', 'game3', 'game4', 'game5', 'game6'];
const GAME_LABELS = {
  game1: 'Mencair', game2: 'Membeku', game3: 'Menguap',
  game4: 'Mengembun', game5: 'Menyublim', game6: 'Mengkristal',
};

function warnaKelas(skor) {
  if (skor >= 80) return 'skor-tinggi';
  if (skor >= 60) return 'skor-sedang';
  return 'skor-rendah';
}

export default function RekapGuru() {
  const navigate = useNavigate();
  const { sesi } = useAuth();
  const tampilToast = useToast();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cari, setCari] = useState('');

  useEffect(() => {
    (async () => {
      const semua = await semuaSiswa();
      setData(semua);
      setLoading(false);
    })();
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

  const filtered = cari
    ? data.filter(d => d.nama.toLowerCase().includes(cari.toLowerCase()))
    : data;

  const jumlahSiswa = data.length;
  const skorSemuaKuis = data.map(d => d.skor?.kuis || 0);
  const rataKuis = jumlahSiswa > 0 ? Math.round(skorSemuaKuis.reduce((a, b) => a + b, 0) / jumlahSiswa) : 0;
  const tuntas = data.filter(d => (d.skor?.kuis || 0) >= 60).length;

  function rataGame(siswa) {
    const scores = GAME_STEP_IDS.map(gid => siswa.skor?.[gid] || 0);
    return Math.round(scores.reduce((a, b) => a + b, 0) / GAME_STEP_IDS.length);
  }

  function handleCopy() {
    const header = ['Nama', ...GAME_STEP_IDS.map(g => GAME_LABELS[g]), 'Rata-rata', 'Kuis', 'Langkah'];
    const rows = data.map(d => [
      d.nama,
      ...GAME_STEP_IDS.map(gid => d.skor?.[gid] || 0),
      rataGame(d),
      d.skor?.kuis || 0,
      `${jumlahSelesai(d.selesai || [])}/11`,
    ]);
    const teks = [header.join('\t'), ...rows.map(r => r.join('\t'))].join('\n');
    navigator.clipboard.writeText(teks).then(() => tampilToast('Disalin ke clipboard!'));
  }

  function handleCSV() {
    const header = ['Nama', ...GAME_STEP_IDS.map(g => GAME_LABELS[g]), 'Rata-rata', 'Kuis', 'Langkah'];
    const rows = data.map(d => [
      d.nama,
      ...GAME_STEP_IDS.map(gid => d.skor?.[gid] || 0),
      rataGame(d),
      d.skor?.kuis || 0,
      `${jumlahSelesai(d.selesai || [])}/11`,
    ]);
    const csv = [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rekap-skor-lentera.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Topbar judul="Rekap Skor" />
      <main className="isi rekap-isi">
        <div className="intro-rekap">
          <h1>Rekap Skor Siswa</h1>
          <p>Data skor seluruh siswa yang terdaftar</p>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-angka">{jumlahSiswa}</div>
            <div className="stat-label">Jumlah Siswa</div>
          </div>
          <div className="stat-card">
            <div className="stat-angka">{rataKuis}</div>
            <div className="stat-label">Rata-rata Kuis</div>
          </div>
          <div className="stat-card">
            <div className="stat-angka" style={{ color: '#22c55e' }}>{tuntas}</div>
            <div className="stat-label">Tuntas (≥60)</div>
          </div>
        </div>

        {data.length === 0 ? (
          <div className="kartu-kosong">
            <span className="material-symbols-outlined">person_off</span>
            <p>Belum ada data siswa.</p>
          </div>
        ) : (
          <>
            <div className="cari-wrap">
              <input
                type="text"
                placeholder="Cari nama siswa..."
                value={cari}
                onChange={e => setCari(e.target.value)}
              />
            </div>
            <div className="tabel-wrap">
              <table className="tabel-rekap">
                <thead>
                  <tr>
                    <th>Nama</th>
                    {GAME_STEP_IDS.map(gid => <th key={gid}>{GAME_LABELS[gid]}</th>)}
                    <th>Rata-rata</th>
                    <th>Kuis</th>
                    <th>Langkah</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(d => (
                    <tr key={d.nama}>
                      <td className="nama-siswa">{d.nama}</td>
                      {GAME_STEP_IDS.map(gid => {
                        const s = d.skor?.[gid] || 0;
                        return <td key={gid} className={warnaKelas(s)}>{s}</td>;
                      })}
                      <td className={warnaKelas(rataGame(d))}>{rataGame(d)}</td>
                      <td className={warnaKelas(d.skor?.kuis || 0)}>{d.skor?.kuis || 0}</td>
                      <td style={{ color: '#94a3b8' }}>{jumlahSelesai(d.selesai || [])}/11</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="rekap-aksi">
          <button className="btn btn-ghost" onClick={handleCopy}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>content_copy</span> Salin
          </button>
          <button className="btn btn-ghost" onClick={handleCSV}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span> Unduh CSV
          </button>
          <button className="btn btn-ghost" onClick={() => navigate('/beranda')}>
            Beranda
          </button>
        </div>
      </main>
    </>
  );
}
