import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Sparkles,
  Bot,
  ArrowRight,
  Heart,
  Home as HomeIcon,
  CheckCircle2,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import SectionHeading from '../components/ui/SectionHeading';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import StarRating from '../components/ui/StarRating';
import Confetti from '../components/Confetti/Confetti';
import { projects } from '../data/projects';
import { feedbackQuestions } from '../data/feedbackQuestions';
import feedbackService from '../services/feedbackService';
import { useProject } from '../contexts/ProjectContext';

export default function Feedback() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { markStageComplete } = useProject();

  const project = projects.find((p) => p.slug === slug || p.id === slug);

  // Ratings map: { [questionId]: ratingNumber }
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!project) return null;

  const handleRatingChange = (qId, val) => {
    setRatings((prev) => ({ ...prev, [qId]: val }));
    setErrorMessage('');
  };

  const handleCommentChange = (qId, val) => {
    setComments((prev) => ({ ...prev, [qId]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate that all 10 questions have ratings
    const answeredCount = Object.keys(ratings).filter((k) => ratings[k] > 0).length;
    if (answeredCount < feedbackQuestions.length) {
      setErrorMessage(
        `Please provide a star rating for all ${feedbackQuestions.length} questions (${answeredCount}/${feedbackQuestions.length} answered).`
      );
      return;
    }

    await feedbackService.submitFeedback({
      projectSlug: project.slug,
      projectTitle: project.title,
      ratings,
      comments,
    });

    markStageComplete(slug, 'feedback');
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-4xl mx-auto relative">
      <Confetti active={isSubmitted} duration={5000} />

      {/* Progress Tracker (Final Stage 9) */}
      <ProgressTracker currentStep={9} projectSlug={project.slug} />

      <div className="mt-8 text-center">
        <SectionHeading
          title="SHARE YOUR LEARNING EXPERIENCE"
          subtitle={`Your insights empower us to optimize the next generation of interactive STEM courses for ${project.title}.`}
        />
      </div>

      {!isSubmitted ? (
        <form onSubmit={handleSubmit} className="my-10 space-y-6">
          {errorMessage && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs text-center font-semibold">
              {errorMessage}
            </div>
          )}

          {feedbackQuestions.map((q, idx) => {
            const currentRating = ratings[q.id] || 0;

            return (
              <GlassCard key={q.id} className="p-6 transition-all hover:border-cyan-500/30">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-electric-cyan flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                    </span>
                    <h3 className="font-display font-semibold text-sm sm:text-base text-white">
                      {q.question}
                    </h3>
                  </div>

                  {/* 5-Star Interactive Rating */}
                  <div className="flex-shrink-0">
                    <StarRating
                      value={currentRating}
                      onChange={(val) => handleRatingChange(q.id, val)}
                    />
                  </div>
                </div>

                {/* Optional Comment Input */}
                <input
                  type="text"
                  placeholder="Optional notes or feedback..."
                  value={comments[q.id] || ''}
                  onChange={(e) => handleCommentChange(q.id, e.target.value)}
                  className="w-full bg-black/30 border border-white/5 rounded-lg px-3.5 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                />
              </GlassCard>
            );
          })}

          <div className="pt-6 flex justify-end">
            <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-neon-cyan">
              <MessageSquare size={18} />
              <span>Submit Evaluation Feedback</span>
            </Button>
          </div>
        </form>
      ) : (
        /* Thank You Celebration Popup Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="my-16"
        >
          <GlassCard className="p-12 text-center relative overflow-hidden border-cyan-500/50 shadow-neon-blue max-w-2xl mx-auto">
            <div className="w-24 h-24 rounded-3xl bg-cyan-500/10 border border-cyan-400/40 mx-auto flex items-center justify-center text-electric-cyan mb-6 shadow-neon-cyan">
              <Bot size={48} className="animate-bounce" />
            </div>

            <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-400/10 text-electric-cyan border border-cyan-400/30 uppercase tracking-widest inline-block mb-3">
              Feedback Received
            </span>

            <h2 className="font-display font-black text-3xl sm:text-4xl text-white mb-4">
              THANK YOU FOR LEARNING WITH ROBOLEARN!
            </h2>

            <p className="text-gray-300 text-sm leading-relaxed mb-8">
              Your feedback helps shape the future of STEM robotics education. You have completed the entire course lifecycle for <span className="text-cyan-300 font-bold">{project.title}</span>.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/dashboard">
                <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-neon-cyan">
                  <span>View Student Dashboard</span>
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/projects">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  <HomeIcon size={16} />
                  <span>Explore Another Project</span>
                </Button>
              </Link>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}
