import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
  School,
  Mail,
  Phone,
  Calendar,
} from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import { projects } from '../data/projects';
import { useAuth } from '../contexts/AuthContext';
import { useProject } from '../contexts/ProjectContext';
import certificateService from '../services/certificateService';

export default function Dashboard() {
  const { user } = useAuth();
  const { projectProgress, getProgressPercentage } = useProject();

  const [certificates, setCertificates] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('robolearn_certificates') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    certificateService
      .getCertificates()
      .then((list) => {
        if (active && Array.isArray(list)) {
          setCertificates(list);
        }
      })
      .catch(() => {
        // Keep cached certificates if backend is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const displayName = user?.name || 'Explorer Student';
  const displayEmail = user?.email || 'Not provided';
  const displayPhone = user?.phone || 'Not provided';
  const displayInstitution = user?.institution || 'Not provided';
  const displayGrade = user?.yearOfStudy || user?.grade || 'Not provided';
  const registrationDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString()
    : null;

  return (
    <div className="min-h-screen bg-electric-dark py-12 px-4 max-w-7xl mx-auto">
      <SectionHeading
        title="MY ACCOUNT & LEARNING DASHBOARD"
        subtitle="View your saved student profile and track robotics milestones, simulations, assessments, and earned certificates."
      />

      {/* Top Profile Summary Card */}
      <div className="my-8 rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-electric-navy via-[#10173D] to-electric-navy border border-white/10 shadow-glass space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center font-display font-black text-2xl text-white shadow-neon-blue">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="font-display font-bold text-2xl text-white">{displayName}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-electric-cyan border border-cyan-400/30">
                  STUDENT ACCOUNT
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 font-mono">
                <span className="flex items-center gap-1">
                  <School size={14} className="text-cyan-400" />
                  {displayInstitution}
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap size={14} className="text-purple-400" />
                  {displayGrade}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex items-center gap-4 w-full md:w-auto justify-around md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-white/10">
            <div className="text-center px-4">
              <div className="font-display font-black text-2xl text-electric-cyan">
                {certificates.length}
              </div>
              <div className="text-[10px] text-gray-400 font-mono">CERTIFICATES</div>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div className="text-center px-4">
              <div className="font-display font-black text-2xl text-neon-green">
                {Object.keys(projectProgress).length}
              </div>
              <div className="text-[10px] text-gray-400 font-mono">IN PROGRESS</div>
            </div>
          </div>
        </div>

        {/* Saved Student Account Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-5 border-t border-white/10 text-xs">
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <div className="text-[10px] font-mono uppercase text-gray-400 mb-1 flex items-center gap-1.5">
              <Mail size={12} className="text-cyan-400" />
              <span>Email Address</span>
            </div>
            <div className="text-white font-medium truncate" title={displayEmail}>
              {displayEmail}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <div className="text-[10px] font-mono uppercase text-gray-400 mb-1 flex items-center gap-1.5">
              <Phone size={12} className="text-cyan-400" />
              <span>Phone Number</span>
            </div>
            <div className="text-white font-medium">{displayPhone}</div>
          </div>
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <div className="text-[10px] font-mono uppercase text-gray-400 mb-1 flex items-center gap-1.5">
              <School size={12} className="text-cyan-400" />
              <span>School Name</span>
            </div>
            <div className="text-white font-medium truncate" title={displayInstitution}>
              {displayInstitution}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-black/30 border border-white/5">
            <div className="text-[10px] font-mono uppercase text-gray-400 mb-1 flex items-center gap-1.5">
              <GraduationCap size={12} className="text-cyan-400" />
              <span>Grade / Class</span>
            </div>
            <div className="text-white font-medium flex items-center justify-between gap-2">
              <span>{displayGrade}</span>
              {registrationDate && (
                <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                  <Calendar size={11} />
                  {registrationDate}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Course Progress & Earned Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Active Project Progress (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <BookOpen size={20} className="text-electric-cyan" />
              <span>Project Course Progress</span>
            </h3>
            <Link to="/projects" className="text-xs text-cyan-400 hover:underline">
              Browse All Projects &rarr;
            </Link>
          </div>

          <div className="space-y-4">
            {projects.map((proj) => {
              const pct = getProgressPercentage(proj.slug);
              const isStarted = pct > 0;

              return (
                <GlassCard key={proj.id} className="p-5 transition-all hover:border-cyan-500/40">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-display font-bold text-base text-white hover:text-electric-cyan transition-colors">
                          <Link to={`/project/${proj.slug}`}>{proj.title}</Link>
                        </h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-gray-400">
                          {proj.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-1">{proj.description}</p>
                    </div>

                    <Link to={`/project/${proj.slug}`}>
                      <Button
                        variant={isStarted ? 'primary' : 'secondary'}
                        size="sm"
                        className="whitespace-nowrap"
                      >
                        <span>{isStarted ? 'Continue' : 'Start'}</span>
                        <ArrowRight size={14} />
                      </Button>
                    </Link>
                  </div>

                  <div className="flex items-center gap-3">
                    <ProgressBar progress={pct} className="flex-1" />
                    <span className="text-xs font-mono font-bold text-cyan-300 w-10 text-right">
                      {pct}%
                    </span>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* Right: Earned Certificates & Achievements (1 col) */}
        <div className="space-y-6">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Award size={18} className="text-neon-purple" />
                <h3 className="font-display font-bold text-base text-white">Earned Certificates</h3>
              </div>
              <span className="text-xs font-mono text-cyan-300">{certificates.length}</span>
            </div>

            {certificates.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-2xl bg-white/5 mx-auto flex items-center justify-center text-gray-500 mb-3">
                  <Award size={24} />
                </div>
                <h4 className="text-xs font-semibold text-gray-300 mb-1">No Certificates Yet</h4>
                <p className="text-[11px] text-gray-500 leading-relaxed mb-4">
                  Complete your first project quiz and verify your wiring to generate an accredited completion certificate.
                </p>
                <Link to="/project/smart-obstacle-avoiding-robot">
                  <Button variant="secondary" size="sm" className="w-full">
                    Start Project 01 &rarr;
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {certificates.map((cert) => (
                  <div
                    key={cert.certificateId || cert.id}
                    className="p-3.5 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-400/30 transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="font-display font-bold text-xs text-white">
                        {cert.projectTitle}
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono">
                        {cert.generationDate || cert.date || '-'} &bull; {cert.certificateId || cert.id}
                      </div>
                    </div>
                    {cert.projectSlug && (
                      <Link to={`/project/${cert.projectSlug}/certificate`}>
                        <button className="p-1.5 rounded-lg bg-cyan-500/10 text-electric-cyan hover:bg-cyan-500/20 text-xs font-semibold transition-colors">
                          View
                        </button>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Quick Learning Tip */}
          <GlassCard className="p-6 border-cyan-500/20 bg-gradient-to-b from-cyan-950/20 to-transparent">
            <div className="flex items-center gap-2 mb-2 text-electric-cyan">
              <Sparkles size={16} />
              <h4 className="font-display font-bold text-xs uppercase tracking-wider">
                Maker Recommendation
              </h4>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Before constructing physical hardware on your workbench, always run the simulation in the circuit workspace first to catch inverted motor polarity.
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
