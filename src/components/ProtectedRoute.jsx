import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, guruOnly = false }) {
  const { sesi, loading } = useAuth();

  if (loading) return null;
  if (!sesi) return <Navigate to="/masuk" replace />;
  if (guruOnly && sesi.peran !== 'guru') return <Navigate to="/beranda" replace />;

  return children;
}
