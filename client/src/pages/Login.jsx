import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Bot,
  User,
  School,
  GraduationCap,
  Sparkles,
  Phone,
  Shield,
  AlertCircle,
  Info,
  ArrowLeft,
} from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail } from '../utils/helpers';

const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, register, logout, user, isAuthenticated } = useAuth();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const requestedAdmin = searchParams.get('role') === 'admin';
  const initialRole = requestedAdmin && initialMode === 'login' ? 'admin' : 'student';

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [role, setRole] = useState(initialRole); // 'student' | 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    institution: '',
    yearOfStudy: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    const paramRole = searchParams.get('role');
    if (paramMode === 'register') {
      setMode('register');
      setRole('student');
    } else if (paramRole === 'admin') {
      setMode('login');
      setRole('admin');
    }
  }, [searchParams]);

  const getPostAuthDestination = (authenticatedRole) => {
    const rawFrom = location.state?.from;
    if (authenticatedRole === 'admin') {
      if (
        typeof rawFrom === 'string' &&
        rawFrom.startsWith('/admin') &&
        rawFrom !== '/admin/login'
      ) {
        return rawFrom;
      }
      return '/admin/dashboard';
    }
    if (
      typeof rawFrom === 'string' &&
      rawFrom.startsWith('/') &&
      !rawFrom.startsWith('/admin') &&
      rawFrom !== '/login' &&
      rawFrom !== '/register'
    ) {
      return rawFrom;
    }
    return '/';
  };

  // Allow a logged-in student who clicks the permanent Admin button (?role=admin)
  // to open the Admin sign-in form and authenticate with valid admin credentials.
  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to={getPostAuthDestination('admin')} replace />;
    }
    if (!requestedAdmin) {
      return <Navigate to={getPostAuthDestination('student')} replace />;
    }
  }

  const handleModeSwitch = (nextMode) => {
    setError('');
    setNotice('');
    setMode(nextMode);
    if (nextMode === 'register') {
      setRole('student');
    }
  };

  const handleRoleSelect = (nextRole) => {
    setError('');
    if (nextRole === 'admin' && mode === 'register') {
      setMode('login');
      setRole('admin');
      setNotice('Admin accounts are managed by the system. Please sign in with your administrator credentials.');
      return;
    }
    setNotice('');
    setRole(nextRole);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !validateEmail(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login({ email: email.trim(), password, role });
      const actualRole = res?.user?.role;
      if (actualRole !== role) {
        logout();
        const actualLabel = actualRole === 'admin' ? 'Admin' : 'Student';
        setError(
          `This account is registered as ${actualLabel}. Please select the ${actualLabel} role to sign in.`
        );
        return;
      }
      navigate(getPostAuthDestination(actualRole), { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanPhone = formData.phone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    const cleanSchool = formData.institution.trim();
    const cleanGrade = formData.yearOfStudy.trim();

    if (!cleanName || cleanName.length < 2) {
      setError('Student Name is required (at least 2 characters).');
      return;
    }

    if (!cleanEmail || !validateEmail(cleanEmail)) {
      setError('Please provide a valid email address.');
      return;
    }

    if (!cleanPhone || !PHONE_RE.test(cleanPhone) || digitsOnly.length < 7 || digitsOnly.length > 15) {
      setError('Please provide a valid phone number (7 to 15 digits).');
      return;
    }

    if (!cleanSchool) {
      setError('School Name is required.');
      return;
    }

    if (!cleanGrade) {
      setError('Grade / Class is required.');
      return;
    }

    if (!formData.password || formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        institution: cleanSchool,
        yearOfStudy: cleanGrade,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      navigate(getPostAuthDestination(res?.user?.role || 'student'), { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isAdminRole = role === 'admin';

  return (
    <div className="min-h-screen bg-electric-dark flex items-center justify-center py-10 px-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`w-full relative z-10 ${mode === 'register' ? 'max-w-lg' : 'max-w-md'}`}
      >
        <GlassCard className="p-8 sm:p-10 border-cyan-500/30 shadow-neon-blue">
          {/* Brand Header */}
          <div className="text-center mb-6">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 border transition-colors ${
                isAdminRole && mode === 'login'
                  ? 'bg-purple-500/15 border-purple-400/40 text-purple-300 shadow-neon-blue'
                  : 'bg-cyan-500/10 border-cyan-400/30 text-electric-cyan shadow-neon-cyan'
              }`}
            >
              {isAdminRole && mode === 'login' ? <Shield size={32} /> : <Bot size={32} />}
            </div>
            <div className="font-display font-extrabold text-xs tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 uppercase mb-1">
              ROBOLEARN
            </div>
            <h1 className="font-display font-black text-2xl text-white">
              {mode === 'register'
                ? 'Create Student Account'
                : isAdminRole
                ? 'Administrator Sign In'
                : 'Welcome Back'}
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              {mode === 'register'
                ? 'Register once to unlock all robotics projects, simulator, quizzes, and certificates.'
                : isAdminRole
                ? 'Sign in with valid admin credentials to open the Admin Dashboard.'
                : 'Sign in once to access projects, simulator, components, quizzes, and certifications.'}
            </p>
          </div>

          {/* Login / Create Account Switcher */}
          <div
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 mb-5"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => handleModeSwitch('login')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => handleModeSwitch('register')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Role Selector (Student / Admin) */}
          <div className="mb-5">
            <span className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-2">
              Select Role
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={role === 'student'}
                onClick={() => handleRoleSelect('student')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  role === 'student'
                    ? 'bg-cyan-500/15 border-cyan-400/60 text-electric-cyan shadow-neon-cyan'
                    : 'bg-black/30 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                }`}
              >
                <GraduationCap size={16} />
                <span>Student</span>
              </button>
              <button
                type="button"
                aria-pressed={role === 'admin'}
                onClick={() => handleRoleSelect('admin')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  role === 'admin'
                    ? 'bg-purple-500/20 border-purple-400/60 text-purple-200 shadow-neon-blue'
                    : 'bg-black/30 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                }`}
              >
                <Shield size={16} />
                <span>Admin</span>
              </button>
            </div>
          </div>

          {notice && (
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 text-xs mb-5 flex items-start gap-2">
              <Info size={15} className="shrink-0 mt-0.5 text-cyan-400" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs mb-5 flex items-start gap-2"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder={isAdminRole ? 'Enter admin email' : 'student@school.edu'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full shadow-neon-cyan"
                  disabled={loading}
                >
                  <LogIn size={16} />
                  <span>
                    {loading
                      ? 'Authenticating...'
                      : isAdminRole
                      ? 'Sign In as Admin'
                      : 'Sign In as Student'}
                  </span>
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* 1. Student Name */}
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                >
                  Student Name *
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Jordan Lee"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* 2. Email Address & 3. Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="register-email"
                    className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                  >
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      placeholder="student@school.edu"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="register-phone"
                    className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                  >
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      id="register-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

              {/* 4. School Name & 5. Grade / Class */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="register-school"
                    className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                  >
                    School Name *
                  </label>
                  <div className="relative">
                    <School size={16} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      id="register-school"
                      type="text"
                      placeholder="STEM Academy"
                      value={formData.institution}
                      onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="register-grade"
                    className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                  >
                    Grade / Class *
                  </label>
                  <div className="relative">
                    <GraduationCap size={16} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      id="register-grade"
                      type="text"
                      placeholder="Grade 10 / Class 10"
                      value={formData.yearOfStudy}
                      onChange={(e) => setFormData({ ...formData, yearOfStudy: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

              {/* 6. Password & 7. Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="register-password"
                    className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                  >
                    Password *
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min 8 characters"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-10 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="register-confirm-password"
                    className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1"
                  >
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-3 text-gray-400" />
                    <input
                      id="register-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, confirmPassword: e.target.value })
                      }
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full shadow-neon-cyan"
                  disabled={loading}
                >
                  <Sparkles size={16} />
                  <span>{loading ? 'Creating Account...' : 'Create Student Account'}</span>
                </Button>
              </div>
            </form>
          )}

          {/* Footer helper toggle */}
          <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-gray-400 space-y-2">
            {mode === 'login' ? (
              role === 'student' ? (
                <div>
                  <span>New robotics student? </span>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('register')}
                    className="text-electric-cyan font-semibold hover:underline"
                  >
                    Create Account &rarr;
                  </button>
                </div>
              ) : (
                <div>Administrator access only. Students can switch to the Student role above.</div>
              )
            ) : (
              <div>
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('login')}
                  className="text-electric-cyan font-semibold hover:underline"
                >
                  Sign In &rarr;
                </button>
              </div>
            )}

            {isAuthenticated && user?.role === 'student' && requestedAdmin && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 text-gray-400 hover:text-cyan-300 transition-colors"
                >
                  <ArrowLeft size={13} />
                  <span>Back to Student Home</span>
                </button>
              </div>
            )}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
