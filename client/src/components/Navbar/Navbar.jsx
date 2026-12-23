import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Home,
  FolderOpen,
  Cpu,
  BarChart3,
  LogOut,
  User,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

/* ---------- Nav items (accessible after student login) ---------- */
const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/projects', label: 'Explore Projects', icon: FolderOpen },
  { to: '/components', label: 'Components', icon: Cpu },
  { to: '/dashboard', label: 'My Learning', icon: BarChart3 },
];

/**
 * RoboLearn SVG logo icon — a stylised robot head.
 */
function LogoIcon({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <rect x="6" y="10" width="28" height="22" rx="6" stroke="url(#logoGrad)" strokeWidth="2.5" />
      <line x1="20" y1="2" x2="20" y2="10" stroke="#00D4FF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="3" r="2.5" fill="#00D4FF" />
      <circle cx="14" cy="20" r="3" fill="#0066FF">
        <animate attributeName="opacity" values="1;0.4;1" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="26" cy="20" r="3" fill="#00D4FF">
        <animate attributeName="opacity" values="1;0.4;1" dur="3s" begin="0.3s" repeatCount="indefinite" />
      </circle>
      <rect x="15" y="26" width="10" height="2" rx="1" fill="#7B2FFF" />
      <defs>
        <linearGradient id="logoGrad" x1="6" y1="10" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0066FF" />
          <stop offset="0.5" stopColor="#00D4FF" />
          <stop offset="1" stopColor="#7B2FFF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Navbar — sticky glassmorphism navigation bar.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  /* Scroll listener — increase navbar opacity after 40px */
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[rgba(10,14,39,0.92)] backdrop-blur-2xl border-b border-cyan-500/20 shadow-lg shadow-cyan-500/5'
          : 'bg-[rgba(10,14,39,0.6)] backdrop-blur-xl border-b border-white/5'
      }`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 h-18">
        {/* ---- Brand logo ---- */}
        <Link to="/" className="flex items-center gap-3 group">
          <LogoIcon size={32} />
          <span className="font-display font-extrabold text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 group-hover:brightness-125 transition-all">
            ROBOLEARN
          </span>
        </Link>

        {/* ---- Desktop links ---- */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} end={link.to === '/'}>
                {({ isActive }) => (
                  <span
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-cyan-400 bg-cyan-500/10'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={16} />
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="navUnderline"
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 rounded-full"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* ---- Right CTA: Profile, Logout & Permanent Admin Button ---- */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user && (
            <>
              <Link
                to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-200 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all"
              >
                <User size={14} className="text-cyan-400" />
                <span className="max-w-[140px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-300 hover:text-red-200 bg-red-500/10 hover:bg-red-500/20 rounded-xl border border-red-500/30 transition-all"
                title="Sign out"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </>
          )}
          <Link
            to="/login?role=admin"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono font-semibold text-cyan-300 hover:text-white bg-cyan-500/10 hover:bg-cyan-500/20 rounded-xl border border-cyan-500/30 shadow-neon-blue transition-all"
            title="Admin Login"
          >
            <Shield size={14} className="text-electric-cyan" />
            <span>Admin</span>
          </Link>
        </div>

        {/* ---- Mobile hamburger ---- */}
        <button
          className="lg:hidden p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* ---- Mobile slide-in menu ---- */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="lg:hidden overflow-hidden bg-[rgba(10,14,39,0.95)] backdrop-blur-2xl border-t border-cyan-500/10"
          >
            <div className="flex flex-col px-4 py-4 gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink key={link.to} to={link.to} end={link.to === '/'}>
                    {({ isActive }) => (
                      <span
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'text-cyan-400 bg-cyan-500/10'
                            : 'text-gray-300 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <Icon size={18} />
                        {link.label}
                      </span>
                    )}
                  </NavLink>
                );
              })}

              <hr className="border-white/5 my-2" />

              {user && (
                <>
                  <Link
                    to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-gray-200 bg-white/5 border border-white/10"
                  >
                    <User size={16} className="text-cyan-400" />
                    <span>{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-semibold text-red-300 bg-red-500/10 border border-red-500/20 text-left"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </>
              )}
              <Link
                to="/login?role=admin"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20"
              >
                <Shield size={16} />
                <span>Admin</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
