import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Search,
  Filter,
  Calendar,
  Award,
  Users,
  School,
  LogOut,
  RefreshCw,
  Eye,
  CheckCircle,
  Clock,
  BookOpen,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Mail,
  GraduationCap,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import adminService from '../../services/adminService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { projects } from '../../data/projects';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [stats, setStats] = useState({
    totalCerts: 0,
    uniqueStudents: 0,
    uniqueSchools: 0,
    totalProjects: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  // Student Details Modal state
  const [selectedCert, setSelectedCert] = useState(null);
  const [studentCertHistory, setStudentCertHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Check Authentication & Verify Admin Role
  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      const verified = await adminService.verifySession();
      if (!isMounted) return;

      if (!verified) {
        navigate('/admin/login', { replace: true });
        return;
      }
      setAdmin(verified);
      loadDashboardData();
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // Fetch Dashboard Stats & Certificates
  const loadDashboardData = useCallback(async (page = currentPage) => {
    setLoading(true);
    setError('');

    try {
      // 1. Fetch aggregate metrics
      const statsData = await adminService.getStats();
      setStats(statsData);

      // 2. Fetch paginated records matching active filters
      const recordsData = await adminService.getCertificates({
        search: searchTerm,
        project: selectedProject,
        date: selectedDate,
        page,
        limit: pageSize,
      });

      setCertificates(recordsData.certificates || []);
      setTotalCount(recordsData.totalCount || 0);
      setTotalPages(recordsData.totalPages || 1);
      setCurrentPage(recordsData.page || 1);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setError(err.message || 'Failed to load records from Supabase database.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, selectedProject, selectedDate]);

  // Trigger search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (adminService.isAuthenticated()) {
        loadDashboardData(1);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedProject, selectedDate]);

  // Handle Logout
  const handleLogout = async () => {
    await adminService.logout();
    navigate('/admin/login');
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedProject('All');
    setSelectedDate('');
    setCurrentPage(1);
  };

  // Open Student Details Modal & Fetch Student Multi-Project History
  const handleInspectCertificate = async (cert) => {
    setSelectedCert(cert);
    setStudentCertHistory([]);

    const studentEmail = cert.studentEmail || cert.email;
    if (studentEmail) {
      setLoadingHistory(true);
      try {
        const history = await adminService.getCertificatesByStudentEmail(studentEmail);
        setStudentCertHistory(history);
      } catch (e) {
        console.warn('Failed to load student history:', e);
      } finally {
        setLoadingHistory(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-white">
      {/* ── Admin Header Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-electric-cyan shadow-neon-cyan">
            <Shield size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-black text-2xl text-white">
                Admin Certificate Management
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                SUPABASE SYNCED
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono">
              Signed in as <span className="text-white font-semibold">{admin?.email || 'Administrator'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadDashboardData(currentPage)}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors border border-white/10 flex items-center gap-2 text-xs font-mono"
            title="Refresh database records"
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin text-cyan-400' : ''} />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>

          <Button variant="danger" size="sm" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* ── Supabase Configuration Warning Banner if Missing ── */}
      {!isSupabaseConfigured() && (
        <div className="p-4 mb-6 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 text-amber-400 mt-0.5" />
          <div>
            <div className="font-bold text-sm text-amber-300 mb-0.5">
              Supabase Environment Variables Required
            </div>
            <p>
              Please add <code className="bg-black/40 px-1 py-0.5 rounded text-amber-200">VITE_SUPABASE_URL</code> and{' '}
              <code className="bg-black/40 px-1 py-0.5 rounded text-amber-200">VITE_SUPABASE_ANON_KEY</code> to your{' '}
              <code className="bg-black/40 px-1 py-0.5 rounded text-amber-200">.env</code> file to enable live database queries.
            </p>
          </div>
        </div>
      )}

      {/* ── Error Notification Banner ── */}
      {error && (
        <div className="p-4 mb-6 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-200 text-xs flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="shrink-0 text-red-400 mt-0.5" />
            <div>
              <div className="font-bold text-sm text-red-300 mb-0.5">Database Query Error</div>
              <p>{error}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => loadDashboardData(currentPage)}>
            Retry
          </Button>
        </div>
      )}

      {/* ── 4 Key Analytics Metric Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Total Certificates Generated */}
        <GlassCard className="p-5 flex items-center gap-4 border-cyan-500/20 hover:border-cyan-500/40 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-electric-cyan shadow-neon-cyan">
            <Award size={24} />
          </div>
          <div>
            <div className="font-display font-black text-3xl text-white">
              {stats.totalCerts}
            </div>
            <div className="text-[11px] text-gray-400 font-mono uppercase tracking-wider">
              Total Certificates Generated
            </div>
          </div>
        </GlassCard>

        {/* Total Unique Students Certified */}
        <GlassCard className="p-5 flex items-center gap-4 border-purple-500/20 hover:border-purple-500/40 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-neon-blue">
            <Users size={24} />
          </div>
          <div>
            <div className="font-display font-black text-3xl text-white">
              {stats.uniqueStudents}
            </div>
            <div className="text-[11px] text-gray-400 font-mono uppercase tracking-wider">
              Unique Certified Students
            </div>
          </div>
        </GlassCard>

        {/* Total Schools / Institutions */}
        <GlassCard className="p-5 flex items-center gap-4 border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-neon-green">
            <School size={24} />
          </div>
          <div>
            <div className="font-display font-black text-3xl text-white">
              {stats.uniqueSchools}
            </div>
            <div className="text-[11px] text-gray-400 font-mono uppercase tracking-wider">
              Schools / Institutions
            </div>
          </div>
        </GlassCard>

        {/* Total Projects Completed */}
        <GlassCard className="p-5 flex items-center gap-4 border-yellow-500/20 hover:border-yellow-500/40 transition-colors">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="font-display font-black text-3xl text-white">
              {stats.totalProjects}
            </div>
            <div className="text-[11px] text-gray-400 font-mono uppercase tracking-wider">
              Projects Completed
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ── Search & Filter Controls ── */}
      <div className="bg-electric-navy/80 border border-white/10 rounded-2xl p-5 mb-6 backdrop-blur-md shadow-glass flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Multi-Search Input (Student Name, Email ID, Certificate ID, Institution) */}
        <div className="relative w-full lg:w-96">
          <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, school, or cert ID…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-mono"
          />
        </div>

        {/* Project & Date Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Project Filter */}
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-gray-400 hidden sm:inline" />
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Robotics Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.title}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-2">
            <Calendar size={15} className="text-gray-400 hidden sm:inline" />
            <input
              type="text"
              placeholder="Filter by date (DD/MM/YYYY)"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 w-44 font-mono"
            />
          </div>

          {(searchTerm || selectedProject !== 'All' || selectedDate) && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-cyan-400 hover:text-cyan-300 underline font-mono px-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ── Student Certificate Records Table ── */}
      <GlassCard className="overflow-hidden p-0 border-white/10 mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-black/40 text-[11px] font-mono uppercase text-gray-400 tracking-wider">
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Student Email</th>
                <th className="py-3.5 px-4">Institution / School</th>
                <th className="py-3.5 px-4">Class / Grade</th>
                <th className="py-3.5 px-4">Completed Project</th>
                <th className="py-3.5 px-4">Certificate ID</th>
                <th className="py-3.5 px-4">Generation Date</th>
                <th className="py-3.5 px-4">Generation Time</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-14 text-center">
                    <LoadingSpinner size="md" label="Loading Supabase records…" />
                  </td>
                </tr>
              ) : certificates.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-14 text-center text-gray-400">
                    <Award size={40} className="mx-auto text-gray-600 mb-3" />
                    <p className="font-semibold text-white text-sm">No Certificate Records Found</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {searchTerm || selectedProject !== 'All' || selectedDate
                        ? 'No records match the active search or filters.'
                        : 'Certificates will be recorded automatically when students complete their projects.'}
                    </p>
                    {(searchTerm || selectedProject !== 'All' || selectedDate) && (
                      <button
                        onClick={handleResetFilters}
                        className="mt-3 text-xs text-cyan-400 hover:underline"
                      >
                        Clear filters to see all records
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                certificates.map((cert) => (
                  <tr
                    key={cert.id || cert.certificateId}
                    className="hover:bg-white/5 transition-colors"
                  >
                    {/* Student Name */}
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {cert.studentName}
                    </td>

                    {/* Student Email */}
                    <td className="py-3.5 px-4 font-mono text-cyan-300">
                      {cert.studentEmail || cert.email}
                    </td>

                    {/* Institution */}
                    <td className="py-3.5 px-4 text-gray-300">
                      {cert.institution}
                    </td>

                    {/* Grade */}
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 font-mono text-[11px] text-gray-300">
                        {cert.grade}
                      </span>
                    </td>

                    {/* Completed Project */}
                    <td className="py-3.5 px-4 text-purple-300 font-medium">
                      {cert.projectTitle}
                    </td>

                    {/* Certificate ID */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-gray-400">
                      {cert.certificateId}
                    </td>

                    {/* Generation Date */}
                    <td className="py-3.5 px-4 font-mono text-gray-300">
                      {cert.generationDate}
                    </td>

                    {/* Generation Time */}
                    <td className="py-3.5 px-4 font-mono text-electric-cyan font-semibold">
                      {cert.generationTime}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleInspectCertificate(cert)}
                        className="p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-electric-cyan text-xs font-semibold inline-flex items-center gap-1 transition-colors border border-cyan-500/30"
                        title="View Full Student Certificate Details"
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Controls ── */}
        {!loading && totalCount > 0 && (
          <div className="p-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400 font-mono">
            <div>
              Showing{' '}
              <span className="text-white font-semibold">
                {Math.min((currentPage - 1) * pageSize + 1, totalCount)}
              </span>{' '}
              to{' '}
              <span className="text-white font-semibold">
                {Math.min(currentPage * pageSize, totalCount)}
              </span>{' '}
              of <span className="text-white font-semibold">{totalCount}</span> student records
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => loadDashboardData(currentPage - 1)}
                disabled={currentPage <= 1 || loading}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none text-white border border-white/10 flex items-center gap-1 transition-colors"
              >
                <ChevronLeft size={14} />
                <span>Previous</span>
              </button>

              <span className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-cyan-300 font-bold">
                {currentPage} / {totalPages}
              </span>

              <button
                onClick={() => loadDashboardData(currentPage + 1)}
                disabled={currentPage >= totalPages || loading}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none text-white border border-white/10 flex items-center gap-1 transition-colors"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </GlassCard>

      {/* ── Student Details View Modal ── */}
      <AnimatePresence>
        {selectedCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCert(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-2xl bg-electric-navy/95 border border-cyan-500/30 rounded-2xl p-6 shadow-neon-cyan text-white z-10 max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-electric-cyan">
                    <Award size={22} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">
                      Student Certificate Profile
                    </h3>
                    <p className="text-xs text-gray-400 font-mono">
                      Database Record ID: {selectedCert.id || selectedCert._id || 'Verified'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Main Certificate Information */}
              <div className="space-y-4 text-xs">
                {/* Student Full Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-1">
                      Student Full Name
                    </span>
                    <div className="font-display font-bold text-base text-cyan-300">
                      {selectedCert.studentName}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-1">
                      Student Email Address
                    </span>
                    <div className="font-mono text-sm text-white flex items-center gap-1.5">
                      <Mail size={13} className="text-electric-cyan" />
                      <span>{selectedCert.studentEmail || selectedCert.email}</span>
                    </div>
                  </div>
                </div>

                {/* Institution & Grade */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-1">
                      Institution / School
                    </span>
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <School size={14} className="text-purple-400" />
                      <span>{selectedCert.institution}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-1">
                      Class / Grade
                    </span>
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <GraduationCap size={14} className="text-neon-green" />
                      <span>{selectedCert.grade}</span>
                    </div>
                  </div>
                </div>

                {/* Completed Project */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-[10px] font-mono uppercase text-gray-400 block mb-1">
                    Accredited Robotics Project
                  </span>
                  <div className="font-display font-bold text-sm text-purple-300 flex items-center gap-2">
                    <BookOpen size={16} className="text-purple-400" />
                    <span>{selectedCert.projectTitle}</span>
                    {selectedCert.projectSlug && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-gray-400">
                        slug: {selectedCert.projectSlug}
                      </span>
                    )}
                  </div>
                </div>

                {/* Metadata Row: ID, Date, Time */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-0.5">
                      Certificate ID
                    </span>
                    <div className="font-mono text-xs text-cyan-300 truncate font-semibold">
                      {selectedCert.certificateId}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-0.5">
                      Generation Date
                    </span>
                    <div className="font-mono text-xs text-white">
                      {selectedCert.generationDate}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-black/40 border border-white/5">
                    <span className="text-[10px] font-mono uppercase text-gray-400 block mb-0.5">
                      Generation Time
                    </span>
                    <div className="font-mono text-xs text-neon-green font-semibold">
                      {selectedCert.generationTime}
                    </div>
                  </div>
                </div>

                {/* ── Multi-Project Certificates for this Student ── */}
                <div className="mt-5 pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={15} className="text-yellow-400" />
                      <h4 className="font-display font-bold text-sm text-white">
                        All Projects Completed by this Student
                      </h4>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10">
                      {loadingHistory ? 'Checking…' : `${studentCertHistory.length} Certificate(s)`}
                    </span>
                  </div>

                  {loadingHistory ? (
                    <div className="py-4 text-center">
                      <LoadingSpinner size="sm" label="Querying student project records…" />
                    </div>
                  ) : studentCertHistory.length <= 1 ? (
                    <div className="p-3 rounded-xl bg-black/20 border border-white/5 text-gray-400 text-xs">
                      This student currently has 1 registered certificate ({selectedCert.projectTitle}).
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {studentCertHistory.map((hist) => (
                        <div
                          key={hist.id || hist.certificateId}
                          className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                            hist.certificateId === selectedCert.certificateId
                              ? 'bg-cyan-500/10 border-cyan-400/40'
                              : 'bg-black/30 border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              <span>{hist.projectTitle}</span>
                              {hist.certificateId === selectedCert.certificateId && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                                  CURRENT
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-gray-400 mt-0.5">
                              ID: {hist.certificateId} • {hist.generationDate} at {hist.generationTime}
                            </div>
                          </div>

                          {hist.certificateId !== selectedCert.certificateId && (
                            <button
                              onClick={() => setSelectedCert(hist)}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 underline font-mono ml-2 shrink-0"
                            >
                              Inspect this
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
                <Button variant="primary" size="sm" onClick={() => setSelectedCert(null)}>
                  Close Inspection
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
