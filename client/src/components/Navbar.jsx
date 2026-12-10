import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenAddModal }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 text-sm font-medium rounded-md border-b-2 transition ${
      isActive
        ? 'border-zinc-900 text-zinc-900 bg-zinc-100/70'
        : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
    }`;

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand + Team Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 group">
          <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-zinc-900 text-white group-hover:bg-zinc-800 transition">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-zinc-900">
            Tool Share<span className="text-zinc-400 font-normal"> Local</span>
          </span>
        </NavLink>

        {/* Main Navigation + Active Location Indicator */}
        <nav aria-label="Primary Navigation" className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/profile" className={navLinkClass}>
                My Profile
              </NavLink>

              <NavLink to="/borrow-requests" className={navLinkClass}>
                My Borrow Requests
              </NavLink>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="ml-1 px-3.5 py-1.5 text-sm font-medium bg-zinc-900 text-white rounded-md hover:bg-zinc-800 transition cursor-pointer"
              >
                + List a Tool
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <NavLink to="/login" className={navLinkClass}>
              Sign In / Sign Up
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
