
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { isValidToken, useAuthStore } from '../store/authStore';
import { btn } from './ui';

export function ProtectedRoute({
  role,
}: {
  role?: 'admin' | 'student';
}) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const loc = useLocation();

  if (!user || !isValidToken(token)) {
    return (
      <Navigate
        to="/login"
        state={{ from: loc.pathname }}
        replace
      />
    );
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/'} replace />;
  }

  return <Outlet />;
}

export default function AppShell() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      <header className="flex flex-wrap items-center gap-4 border-b bg-white px-4 py-2">
        <Link
          to={user?.role === 'admin' ? '/admin/dashboard' : '/'}
          className="text-lg font-bold text-blue-700"
        >
          RoboLearn
        </Link>

        {user?.role === 'admin' ? (
          <nav className="flex flex-wrap gap-3 text-sm">
            <Link to="/admin/dashboard" className="hover:underline">
              Dashboard
            </Link>

            <Link to="/admin/students" className="hover:underline">
              Students
            </Link>

            <Link to="/admin/projects" className="hover:underline">
              Projects
            </Link>

            <Link to="/admin/components" className="hover:underline">
              Components
            </Link>

            <Link to="/admin/results" className="hover:underline">
              Student Results
            </Link>

            <Link to="/admin/certificates" className="hover:underline">
              Certificates
            </Link>

            <Link to="/admin/feedback" className="hover:underline">
              Feedback
            </Link>
          </nav>
        ) : (
          <nav className="flex flex-wrap gap-3 text-sm">
            <Link to="/" className="hover:underline">
              Explore Projects
            </Link>

            <Link to="/dashboard" className="hover:underline">
              My Progress
            </Link>

            <Link to="/my-certificates" className="hover:underline">
              My Certificates
            </Link>
          </nav>
        )}

        <span className="flex-1" />

        <span className="text-sm text-slate-600">
          {user?.name} ({user?.role})
        </span>

        <button className={btn} onClick={handleLogout}>
          Log out
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}


