import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  }

  const navLinkClass = ({ isActive }) =>
    `font-label text-label-md transition-colors duration-state-change ${
      isActive ? 'text-secondary' : 'text-on-surface-variant hover:text-on-surface'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-navy-ground/80 backdrop-blur-md border-b border-outline-variant/40">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
        <BrandLogo to="/dashboard" />

        <nav aria-label="Workspace navigation" className="hidden md:flex items-center gap-gutter-xl">
          <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/setup" className={navLinkClass}>
            New Interview
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-gutter-md">
          {user && (
            <span className="font-label text-label-md text-on-surface-variant truncate max-w-[180px]">
              {user.name}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="px-gutter-md py-2 rounded-md bg-surface-container/70 border border-outline-variant/60 font-label text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change"
          >
            Log out
          </button>
          <Link
            to="/setup"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-md shadow-lg shadow-violet-accent/20 hover:opacity-95 transition-opacity duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>New interview</span>
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface hover:bg-surface-container-high"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-outline-variant/40 bg-surface-container-low/95 backdrop-blur-xl px-page-margin py-gutter-lg">
          <nav aria-label="Mobile workspace navigation" className="flex flex-col gap-gutter-md">
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-1"
            >
              Dashboard
            </Link>
            <Link
              to="/setup"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-1"
            >
              New interview
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="text-left font-label text-label-lg text-error py-1"
            >
              Log out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
