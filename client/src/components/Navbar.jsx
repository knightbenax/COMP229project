

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenAddModal }) {
  const navigate = useNavigate();
  const { isAuthenticated, user, signout } = useAuth();

  const handleSignOut = () => {
    signout();
    navigate('/signin');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? 'text-zinc-900 underline underline-offset-8 decoration-2'
        : 'text-zinc-500 hover:text-zinc-900'
    }`;

  return (
    <nav className="border-b border-zinc-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 min-h-16 py-3 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-zinc-900"
        >
          ToolShare
          <span className="text-zinc-400 font-normal">
            .local
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <NavLink
            to="/"
            end
            className={navLinkClass}
          >
            Browse Tools
          </NavLink>

          {isAuthenticated && (
            <NavLink
              to="/borrow-requests"
              className={navLinkClass}
            >
              My Borrow Requests
            </NavLink>
          )}

          {isAuthenticated ? (
            <>
              <NavLink
                to="/profile"
                className={navLinkClass}
              >
                My Profile
                {user?.name
                  ? ` (${user.name.split(' ')[0]})`
                  : ''}
              </NavLink>

              <button
                type="button"
                onClick={onOpenAddModal}
                className="px-3.5 py-1.5 text-sm font-medium bg-zinc-900 text-white rounded-md hover:bg-zinc-800 transition cursor-pointer"
              >
                + List a Tool
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/signin"
                className={navLinkClass}
              >
                Sign In
              </NavLink>

              <Link
                to="/signup"
                className="px-3.5 py-1.5 text-sm font-medium bg-zinc-900 text-white rounded-md hover:bg-zinc-800 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
