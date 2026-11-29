import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Auth from '../utils/auth';
import Penyimpanan from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sesi, setSesi] = useState(null);
  const [progres, setProgres] = useState(null);
  const [loading, setLoading] = useState(true);

  const muatSesi = useCallback(async () => {
    const s = await Auth.ambilSesi();
    setSesi(s);
    if (s && s.peran === 'siswa') {
      const p = await Penyimpanan.ambilProgres(s.nama);
      setProgres(p);
    } else {
      setProgres(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => { muatSesi(); }, [muatSesi]);

  const masukSiswa = useCallback(async (nama) => {
    const s = await Auth.masukSiswa(nama);
    setSesi(s);
    const p = await Penyimpanan.ambilProgres(s.nama);
    setProgres(p);
    return s;
  }, []);

  const masukGuru = useCallback(async (password) => {
    const s = await Auth.masukGuru(password);
    if (s) setSesi(s);
    return s;
  }, []);

  const keluar = useCallback(async () => {
    await Auth.keluar();
    setSesi(null);
    setProgres(null);
  }, []);

  const refreshProgres = useCallback(async () => {
    if (sesi && sesi.peran === 'siswa') {
      const p = await Penyimpanan.ambilProgres(sesi.nama);
      setProgres(p);
    }
  }, [sesi]);

  return (
    <AuthContext.Provider value={{ sesi, progres, loading, masukSiswa, masukGuru, keluar, refreshProgres }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
