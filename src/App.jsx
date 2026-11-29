import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Materi from './pages/Materi';
import Login from './pages/Login';
import Beranda from './pages/Beranda';
import Stimulasi from './pages/Stimulasi';
import Identifikasi from './pages/Identifikasi';
import Game from './pages/Game';
import Catatan from './pages/Catatan';
import Kuis from './pages/Kuis';
import Kesimpulan from './pages/Kesimpulan';
import RekapGuru from './pages/RekapGuru';
import PanduanGuru from './pages/PanduanGuru';

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/materi" element={<Materi />} />
            <Route path="/masuk" element={<Login />} />
            <Route path="/beranda" element={
              <ProtectedRoute><Beranda /></ProtectedRoute>
            } />
            <Route path="/stimulasi" element={
              <ProtectedRoute><Stimulasi /></ProtectedRoute>
            } />
            <Route path="/identifikasi" element={
              <ProtectedRoute><Identifikasi /></ProtectedRoute>
            } />
            <Route path="/game/:id" element={
              <ProtectedRoute><Game /></ProtectedRoute>
            } />
            <Route path="/catatan" element={
              <ProtectedRoute><Catatan /></ProtectedRoute>
            } />
            <Route path="/kuis" element={
              <ProtectedRoute><Kuis /></ProtectedRoute>
            } />
            <Route path="/kesimpulan" element={
              <ProtectedRoute><Kesimpulan /></ProtectedRoute>
            } />
            <Route path="/rekap-guru" element={
              <ProtectedRoute guruOnly><RekapGuru /></ProtectedRoute>
            } />
            <Route path="/panduan-guru" element={
              <ProtectedRoute guruOnly><PanduanGuru /></ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </HashRouter>
  );
}
