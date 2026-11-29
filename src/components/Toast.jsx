import { useState, useCallback, useEffect, createContext, useContext } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [pesan, setPesan] = useState('');
  const [visible, setVisible] = useState(false);

  const tampilkan = useCallback((teks, durasi = 2500) => {
    setPesan(teks);
    setVisible(true);
    setTimeout(() => setVisible(false), durasi);
  }, []);

  return (
    <ToastContext.Provider value={tampilkan}>
      {children}
      <div className={`toast${visible ? ' tampil' : ''}`} role="status" aria-live="polite">
        {pesan}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
