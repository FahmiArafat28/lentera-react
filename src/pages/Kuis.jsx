import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Topbar from '../components/Topbar';
import InteractiveMatterQuiz from '../components/InteractiveMatterQuiz';
import { tandaiSelesai } from '../utils/progress';
import { muatProgres, simpanProgres } from '../utils/storage';

export default function Kuis() {
  const navigate = useNavigate();
  const { sesi } = useAuth();

  const handleComplete = useCallback(async ({ score, total }) => {
    try {
      const p = await muatProgres(sesi.nama);
      p.skor = { ...p.skor, kuis: score };
      await simpanProgres(sesi.nama, p);
      await tandaiSelesai(sesi.nama, 'kuis');
    } catch (e) {
      console.warn('Gagal simpan progres kuis:', e);
    }
  }, [sesi]);

  return (
    <>
      <Topbar judul="Kuis" />
      <main className="isi langkah-isi" style={{ paddingBottom: 32 }}>
        <InteractiveMatterQuiz
          onComplete={handleComplete}
          onNavigate={() => navigate('/kesimpulan')}
        />
      </main>
    </>
  );
}
