import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Topbar({ judul, kembali = '/beranda', ikon, children }) {
  const navigate = useNavigate();
  const { sesi } = useAuth();

  return (
    <header className="topbar">
      <button className="btn btn-kecil" onClick={() => navigate(kembali)}>
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
        {' '}Beranda
      </button>
      <div className="logo">
        {ikon && (
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{ikon}</span>
        )}
        {' '}{judul}
      </div>
      {children || (
        <span className={`lencana${sesi?.peran === 'guru' ? ' guru' : ''}`}>
          {sesi?.peran === 'guru' ? 'Guru' : 'Siswa'}
        </span>
      )}
    </header>
  );
}
