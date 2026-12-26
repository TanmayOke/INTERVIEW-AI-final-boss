import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-ground flex items-center justify-center p-gutter-lg">
        <div className="flex items-center gap-gutter-sm text-on-surface-variant font-label text-label-lg">
          <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
          <span>Loading your workspace…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-ground flex items-center justify-center p-gutter-lg">
        <div className="flex items-center gap-gutter-sm text-on-surface-variant font-label text-label-lg">
          <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
          <span>Checking session…</span>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
