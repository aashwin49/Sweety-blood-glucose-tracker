import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="bg-white border-b border-rose-100 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <a href="#readings-section" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white font-bold text-sm">
              S
            </span>
            <span className="text-xl font-bold text-rose-600 tracking-tight">
              Sweety
            </span>
          </a>

          <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <a
              href="#readings-section"
              className="hover:text-rose-600 transition-colors"
            >
              Readings
            </a>
            <a
              href="#reports-section"
              className="hover:text-rose-600 transition-colors"
            >
              Reports
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-600">
            Welcome,{' '}
            <span className="font-semibold text-slate-900">
              {user?.name || 'User'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loggingOut ? 'Signing out...' : 'Logout'}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;