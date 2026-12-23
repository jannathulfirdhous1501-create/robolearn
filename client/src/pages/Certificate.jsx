import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  Download,
  Printer,
  Award,
  Sparkles,
  ArrowRight,
  School,
  User,
  Mail,
  GraduationCap,
  Trophy,
  Eye,
  Edit3,
  RotateCcw,
  Cpu,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import SectionHeading from '../components/ui/SectionHeading';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Confetti from '../components/Confetti/Confetti';
import { projects, getProjectBySlug } from '../data/projects';
import { generateCertificateId, validateEmail } from '../utils/helpers';
import { useProject } from '../contexts/ProjectContext';
import { useAuth } from '../contexts/AuthContext';
import certificateService from '../services/certificateService';

const SAMPLE_STUDENT = {
  studentName: 'ALEX MERCER',
  email: 'alex.mercer@example.com',
  institution: 'Cambridge STEM School',
  grade: 'Grade 10',
  projectTitle: 'RobiGuard',
};

function formatDisplayDate(date = new Date()) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function Certificate() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { markStageComplete } = useProject();
  const { user } = useAuth();

  const project = getProjectBySlug(slug) || projects.find((p) => p.slug === slug || p.id === slug) || projects[0];
  const certificateRef = useRef(null);

  // Student Form State — loaded from localStorage if student entered it previously, else blank
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem(`robolearn_cert_form_${slug}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      studentName: user?.name || '',
      email: user?.email || '',
      institution: user?.institution || '',
      grade: user?.yearOfStudy || '',
      projectTitle: project?.title || 'Robotics Project',
    };
  });

  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem(`robolearn_cert_meta_${slug}`);
    return saved ? 'preview' : 'form';
  });
  const [errors, setErrors] = useState({});
  const [isGenerated, setIsGenerated] = useState(() => {
    return !!localStorage.getItem(`robolearn_cert_meta_${slug}`);
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Certificate Metadata (ID, Date, Time)
  const [certificateMeta, setCertificateMeta] = useState(() => {
    const savedCert = localStorage.getItem(`robolearn_cert_meta_${slug}`);
    if (savedCert) {
      try {
        const parsed = JSON.parse(savedCert);
        if (parsed) return parsed;
      } catch {
        // fallback
      }
    }
    const now = new Date();
    return {
      certificateId: generateCertificateId('RL'),
      studentName: 'YOUR NAME',
      institution: 'YOUR INSTITUTION',
      grade: 'GRADE',
      projectTitle: project?.title || 'Robotics Project',
      projectSlug: slug,
      generationDate: formatDisplayDate(now),
      generationTime: now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }),
    };
  });

  // Keep meta synced with form data for live preview
  useEffect(() => {
    if (!isGenerated) {
      setCertificateMeta((prev) => ({
        ...prev,
        studentName: formData.studentName || 'YOUR NAME',
        institution: formData.institution || 'YOUR INSTITUTION',
        grade: formData.grade || 'GRADE',
        projectTitle: formData.projectTitle || project?.title || 'Robotics Project',
      }));
    }
  }, [formData, isGenerated, project]);

  if (!project) return null;

  const validate = () => {
    const errs = {};
    if (!formData.studentName.trim() || formData.studentName.trim().length < 2) {
      errs.studentName = 'Student Full Name is required.';
    }
    if (!formData.email?.trim() || !validateEmail(formData.email.trim())) {
      errs.email = 'Valid Student Email / Mail ID is required.';
    }
    if (!formData.institution.trim()) {
      errs.institution = 'School / Institute Name is required.';
    }
    if (!formData.grade.trim()) {
      errs.grade = 'Class / Grade level is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFillSample = () => {
    setFormData({
      ...SAMPLE_STUDENT,
      projectTitle: project?.title || SAMPLE_STUDENT.projectTitle,
    });
    setErrors({});
  };

  const handlePreview = () => {
    setActiveTab('preview');
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!validate()) return;

    const certId = generateCertificateId('RL');
    const now = new Date();
    const dateStr = formatDisplayDate(now);
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    const meta = {
      certificateId: certId,
      studentName: formData.studentName.trim(),
      email: formData.email.trim(),
      studentEmail: formData.email.trim(),
      institution: formData.institution.trim(),
      grade: formData.grade.trim(),
      projectTitle: formData.projectTitle.trim() || project.title,
      projectSlug: project.slug,
      generationDate: dateStr,
      generationTime: timeStr,
    };

    setCertificateMeta(meta);
    setIsGenerated(true);
    setActiveTab('preview');
    setShowSuccessModal(true);
    markStageComplete(slug, 'certificate');

    localStorage.setItem(`robolearn_cert_form_${slug}`, JSON.stringify(formData));
    localStorage.setItem(`robolearn_cert_meta_${slug}`, JSON.stringify(meta));

    setIsSaving(true);
    setSaveError('');
    setSaveSuccess(false);

    try {
      const saved = await certificateService.saveCertificate(meta);
      if (saved?.certificate?.certificateId) {
        const syncedMeta = {
          ...meta,
          certificateId: saved.certificate.certificateId,
          generationDate: saved.certificate.generationDate || meta.generationDate,
          generationTime: saved.certificate.generationTime || meta.generationTime,
        };
        setCertificateMeta(syncedMeta);
        localStorage.setItem(`robolearn_cert_meta_${slug}`, JSON.stringify(syncedMeta));
      }
      setSaveSuccess(true);
    } catch (err) {
      console.warn('Certificate persistence warning:', err);
      setSaveError(err.message || 'Saved locally; database unreachable.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!certificateRef.current) return;
    setIsDownloading(true);

    try {
      const element = certificateRef.current;
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#FFFFFF',
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Proportional fit centered on landscape A4
      const margin = 8;
      const printWidth = pdfWidth - margin * 2;
      const printHeight = (canvas.height * printWidth) / canvas.width;
      const yOffset = printHeight < pdfHeight ? (pdfHeight - printHeight) / 2 : margin;

      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');
      pdf.addImage(imgData, 'PNG', margin, yOffset, printWidth, printHeight);

      const fileName = `Certificate_${(certificateMeta?.studentName || 'Student').replace(/\s+/g, '_')}_${(certificateMeta?.projectTitle || project.slug).replace(/\s+/g, '_')}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currentStudentName = certificateMeta?.studentName || formData.studentName || 'STUDENT NAME';
  const currentProjectName = formData.projectTitle || certificateMeta?.projectTitle || project.title || 'RobiGuard';

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-5xl mx-auto relative text-white">
      {/* Print Stylesheet to print strictly the Certificate */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #certificate-content, #certificate-content * {
            visibility: visible !important;
          }
          #certificate-content {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 100vw !important;
            max-width: 297mm !important;
            height: auto !important;
            aspect-ratio: 1024 / 723 !important;
            margin: 0 !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Celebration Confetti */}
      <Confetti active={isGenerated} duration={4500} />

      {/* Progress Tracker (Stage 8) */}
      <ProgressTracker currentStep={8} projectSlug={project.slug} />

      <div className="mt-8 text-center">
        <SectionHeading
          title="CERTIFICATE OF APPRECIATION"
          subtitle={`Claim your verified robotics certificate for successfully completing ${project.title}.`}
        />
      </div>

      {/* View Switcher: Preview Certificate vs Edit Information */}
      <div className="flex justify-center items-center gap-3 my-6">
        <button
          onClick={handlePreview}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'preview'
              ? 'bg-electric-cyan text-black shadow-neon-cyan font-bold'
              : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          <Eye size={15} />
          <span>Certificate Preview</span>
        </button>

        <button
          onClick={() => setActiveTab('form')}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'form'
              ? 'bg-electric-cyan text-black shadow-neon-cyan font-bold'
              : 'bg-white/5 text-gray-300 hover:bg-white/10'
          }`}
        >
          <Edit3 size={15} />
          <span>Edit Student Details</span>
        </button>
      </div>

      {/* ── Student Details Form ── */}
      {activeTab === 'form' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto my-6"
        >
          <GlassCard className="p-8 border-cyan-500/30 shadow-neon-blue">
            <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <Award size={26} className="text-electric-cyan" />
                <div>
                  <h3 className="font-display font-bold text-lg text-white">
                    Certificate Information
                  </h3>
                  <p className="text-xs text-gray-400">
                    Enter student credentials below to personalize the certificate.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFillSample}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-electric-cyan border border-cyan-500/30 text-xs font-mono transition-colors"
                title="Populate with reference sample data"
              >
                <RotateCcw size={13} />
                <span>Reset Sample</span>
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              {/* Student Name */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <User size={13} className="text-electric-cyan" />
                  <span>Student Full Name *</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. ALEX MERCER"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-sans"
                />
                {errors.studentName && (
                  <p className="text-xs text-red-400 mt-1 font-mono">{errors.studentName}</p>
                )}
              </div>

              {/* Student Mail ID */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <Mail size={13} className="text-electric-cyan" />
                  <span>Mail ID / Email Address *</span>
                </label>
                <input
                  type="email"
                  placeholder="e.g. alex.mercer@example.com"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-sans"
                />
                {errors.email && (
                  <p className="text-xs text-red-400 mt-1 font-mono">{errors.email}</p>
                )}
              </div>

              {/* Class / Grade */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <GraduationCap size={13} className="text-electric-cyan" />
                  <span>Class *</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Grade 10"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-sans"
                />
                {errors.grade && (
                  <p className="text-xs text-red-400 mt-1 font-mono">{errors.grade}</p>
                )}
              </div>

              {/* School / Institute Name */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <School size={13} className="text-electric-cyan" />
                  <span>School / Institute Name *</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cambridge STEM School"
                  value={formData.institution}
                  onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-sans"
                />
                {errors.institution && (
                  <p className="text-xs text-red-400 mt-1 font-mono">{errors.institution}</p>
                )}
              </div>

              {/* Project Name */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 mb-1.5 flex items-center gap-1.5">
                  <Cpu size={13} className="text-electric-cyan" />
                  <span>Project Name</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. RobiGuard"
                  value={formData.projectTitle}
                  onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-sans"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={handlePreview}
                >
                  <Eye size={16} />
                  <span>Preview Certificate</span>
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1 shadow-neon-cyan"
                >
                  <Sparkles size={16} />
                  <span>Generate Certificate</span>
                </Button>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      )}

      {/* ── Certificate Preview & Actions (Aligned Pixel-Perfect) ── */}
      {activeTab === 'preview' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          className="my-6"
        >
          {/* Centered Responsive Certificate Frame with Exact Aspect Ratio (1024 / 723) */}
          <div className="w-full flex justify-center py-2">
            <div
              className="w-full max-w-[960px] relative select-none rounded-xl shadow-2xl overflow-hidden bg-white"
              style={{
                aspectRatio: '1024 / 723',
              }}
            >
              <div
                ref={certificateRef}
                id="certificate-content"
                className="relative w-full h-full bg-white overflow-hidden"
              >
                {/* Authentic Certificate Base Template */}
                <img
                  src="/assets/certificate_base_clean.png"
                  alt="Certificate of Appreciation"
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
                />

                {/* ── 1. Student Full Name (Centered horizontally above line y=348) ── */}
                <div
                  className="absolute flex items-end justify-center pointer-events-none"
                  style={{
                    top: '39.0%',
                    bottom: '52.3%',
                    left: '21.0%',
                    right: '21.0%',
                  }}
                >
                  <span
                    className="font-serif font-black tracking-wider text-[#0A1931] text-center truncate px-2"
                    style={{
                      fontSize:
                        currentStudentName.length > 25
                          ? '1.25rem'
                          : currentStudentName.length > 18
                          ? '1.5rem'
                          : '1.875rem',
                      lineHeight: 1.1,
                    }}
                  >
                    {currentStudentName}
                  </span>
                </div>

                {/* ── 2. Unified Row: Class / Grade & School / Institute Name ── */}
                {/* Locked on the exact same baseline (y=390) */}
                <div
                  className="absolute pointer-events-none flex items-end text-[#0A1931] font-sans font-bold"
                  style={{
                    top: '50.0%',
                    bottom: '46.1%',
                    left: '0%',
                    right: '0%',
                  }}
                >
                  {/* Class Value (On the Class line: x=249 to 361) */}
                  <div
                    className="absolute flex items-end justify-center"
                    style={{
                      left: '24.3%',
                      width: '11.0%',
                      bottom: '2px',
                    }}
                  >
                    <span className="text-xs sm:text-sm tracking-tight truncate whitespace-nowrap">
                      {certificateMeta?.grade || formData.grade || 'Grade 10'}
                    </span>
                  </div>

                  {/* School / Institute Name Value (On the School line: x=586 to 835) */}
                  <div
                    className="absolute flex items-end justify-center"
                    style={{
                      left: '57.4%',
                      width: '24.2%',
                      bottom: '2px',
                    }}
                  >
                    <span className="text-xs sm:text-sm tracking-tight truncate whitespace-nowrap">
                      {certificateMeta?.institution || formData.institution || 'Cambridge STEM School'}
                    </span>
                  </div>
                </div>

                {/* ── 3. Project Name (Immediately after 'Project Name:', never overflowed) ── */}
                <div
                  className="absolute flex items-center pointer-events-none"
                  style={{
                    top: '56.6%',
                    height: '4.2%',
                    left: '51.5%',
                    maxWidth: '30.0%',
                  }}
                >
                  <span
                    className="font-sans font-extrabold text-[#E67E22] tracking-wide whitespace-nowrap"
                    style={{
                      fontSize:
                        currentProjectName.length > 28
                          ? '0.8rem'
                          : currentProjectName.length > 20
                          ? '0.95rem'
                          : currentProjectName.length > 14
                          ? '1.05rem'
                          : '1.2rem',
                      lineHeight: 1,
                    }}
                    title={currentProjectName}
                  >
                    {currentProjectName}
                  </span>
                </div>

                {/* ── 4. Unified Footer Row: Completion Date & Certificate ID ── */}
                {/* Locked on the exact same baseline (y=633) with zero unwanted wrapping */}
                <div
                  className="absolute pointer-events-none flex items-end text-[#0A1931]"
                  style={{
                    top: '84.0%',
                    bottom: '12.5%',
                    left: '0%',
                    right: '0%',
                  }}
                >
                  {/* Completion Date (On Date line: x=425 to 525) */}
                  <div
                    className="absolute flex items-end justify-center"
                    style={{
                      left: '42.0%',
                      width: '10.5%',
                      bottom: '2px',
                    }}
                  >
                    <span className="font-sans font-bold text-[11px] sm:text-xs whitespace-nowrap tracking-tight">
                      {certificateMeta?.generationDate}
                    </span>
                  </div>

                  {/* Certificate ID (On ID line: x=650 to 760, kept well within border) */}
                  <div
                    className="absolute flex items-end justify-center"
                    style={{
                      left: '64.8%',
                      width: '10.8%',
                      bottom: '2px',
                    }}
                  >
                    <span className="font-mono font-bold text-[10px] sm:text-[11px] whitespace-nowrap tracking-tight">
                      {certificateMeta?.certificateId}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons Below Certificate */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-8 bg-electric-navy/80 p-5 rounded-2xl border border-white/10 shadow-glass">
            <div className="flex items-center flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="shadow-neon-cyan"
              >
                <Download size={16} />
                <span>{isDownloading ? 'Generating PDF…' : 'Download Certificate as PDF'}</span>
              </Button>

              <Button variant="secondary" onClick={handlePrint}>
                <Printer size={16} />
                <span>Print Certificate</span>
              </Button>

              <Button
                variant="secondary"
                onClick={() => setActiveTab('form')}
              >
                <Edit3 size={15} />
                <span>Edit Details</span>
              </Button>
            </div>

            <Button
              variant="primary"
              onClick={() => navigate(`/project/${project.slug}/feedback`)}
              className="bg-purple-600 hover:bg-purple-500 shadow-neon-purple"
            >
              <span>Next: Project Feedback & Rating</span>
              <ArrowRight size={16} />
            </Button>
          </div>
        </motion.div>
      )}

      {/* ── Animated Success Popup Modal ── */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSuccessModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              className="relative w-full max-w-md bg-electric-navy/95 border border-cyan-500/40 rounded-3xl p-8 shadow-neon-cyan text-center z-10"
            >
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-cyan-500 mx-auto flex items-center justify-center text-white mb-5 shadow-neon-blue">
                <Trophy size={42} />
              </div>

              <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-400/10 text-electric-cyan border border-cyan-400/30 uppercase tracking-widest inline-block mb-3">
                Certificate Generated
              </span>

              <h3 className="font-display font-black text-2xl text-white mb-2">
                CONGRATULATIONS, {currentStudentName}!
              </h3>

              <p className="text-gray-300 text-xs leading-relaxed mb-4">
                Your certificate for <span className="text-cyan-300 font-semibold">{currentProjectName}</span> has been created with Certificate ID <span className="text-amber-300 font-mono font-bold">{certificateMeta.certificateId}</span> and registered to <span className="text-cyan-300 font-mono">{formData.email}</span>.
              </p>

              {saveSuccess && (
                <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-neon-green text-[11px] font-mono mb-6">
                  <CheckCircle size={14} className="shrink-0" />
                  <span>Saved to RoboLearn Database</span>
                </div>
              )}

              {saveError && (
                <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-mono mb-6">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <Button
                  variant="primary"
                  className="w-full shadow-neon-cyan"
                  onClick={() => setShowSuccessModal(false)}
                >
                  <Award size={16} />
                  <span>View Certificate</span>
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
