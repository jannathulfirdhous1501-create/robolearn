import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Github,
  Twitter,
  Linkedin,
  Youtube,
  Mail,
  ArrowRight,
  Cpu,
  Heart,
} from 'lucide-react';

/* ---------- Data ---------- */
const quickLinks = [
  {
    heading: 'Platform',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Explore Projects', to: '/projects' },
      { label: 'Components Library', to: '/components' },
      { label: 'My Learning', to: '/dashboard' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Getting Started', to: '/' },
      { label: 'Documentation', to: '/' },
      { label: 'Community Forum', to: '/' },
      { label: 'Blog', to: '/' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Us', to: '/' },
      { label: 'Contact', to: '/' },
      { label: 'Privacy Policy', to: '/' },
      { label: 'Terms of Service', to: '/' },
    ],
  },
];

const socialLinks = [
  { Icon: Github, href: '#', label: 'GitHub' },
  { Icon: Twitter, href: '#', label: 'Twitter' },
  { Icon: Linkedin, href: '#', label: 'LinkedIn' },
  { Icon: Youtube, href: '#', label: 'YouTube' },
];

/**
 * Footer — futuristic footer with branding, quick links, socials,
 * newsletter signup, circuit decoration, and gradient top border.
 */
export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="relative mt-20 overflow-hidden">
      {/* Gradient top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />

      {/* Circuit pattern decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="footerCircuit" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M0 40h30M50 40h30M40 0v30M40 50v30" stroke="#00D4FF" strokeWidth="0.5" fill="none" />
              <circle cx="40" cy="40" r="2" fill="#00D4FF" />
              <circle cx="0" cy="40" r="1.5" fill="#0066FF" />
              <circle cx="80" cy="40" r="1.5" fill="#0066FF" />
              <circle cx="40" cy="0" r="1.5" fill="#7B2FFF" />
              <circle cx="40" cy="80" r="1.5" fill="#7B2FFF" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#footerCircuit)" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* ---- Branding column ---- */}
          <div className="lg:col-span-2 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <Cpu className="text-cyan-400" size={26} />
              <span
                className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent"
                style={{ fontFamily: "'Orbitron', sans-serif" }}
              >
                RoboLearn
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              The interactive robotics learning platform. Build real-world projects, master electronics, and earn certificates — all in a futuristic, gamified experience.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-3">
              {socialLinks.map(({ Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-cyan-400 hover:border-cyan-500/30 transition-colors"
                  whileHover={{ y: -2, scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon size={16} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* ---- Quick-links columns ---- */}
          {quickLinks.map((col) => (
            <div key={col.heading}>
              <h4 className="text-sm font-semibold text-white mb-4 tracking-wide">{col.heading}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-gray-400 hover:text-cyan-400 transition-colors inline-flex items-center gap-1 group"
                    >
                      <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200">
                        <ArrowRight size={12} />
                      </span>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ---- Newsletter ---- */}
        <div className="mt-14 pt-8 border-t border-white/5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h4 className="text-sm font-semibold text-white mb-1">Stay in the loop</h4>
              <p className="text-xs text-gray-500">Get notified about new projects and features.</p>
            </div>
            <form onSubmit={handleSubscribe} className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                  className="w-full sm:w-64 pl-9 pr-4 py-2.5 text-sm bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/40 transition-colors"
                />
              </div>
              <motion.button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-500 rounded-xl shadow-lg shadow-blue-600/20 shrink-0"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {subscribed ? '✓ Subscribed!' : 'Subscribe'}
              </motion.button>
            </form>
          </div>
        </div>

        {/* ---- Copyright ---- */}
        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} RoboLearn. All rights reserved.
          </p>
          <p className="text-xs text-gray-600 flex items-center gap-1">
            Crafted with <Heart size={12} className="text-red-500 fill-red-500" /> for the maker community
          </p>
        </div>
      </div>
    </footer>
  );
}
