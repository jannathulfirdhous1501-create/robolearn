import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MessageSquare,
  Bot,
  ArrowRight,
  Home as HomeIcon,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import StarRating from '../components/ui/StarRating';
import { projects } from '../data/projects';
import { feedbackQuestions } from '../data/feedbackQuestions';
import feedbackService from '../services/feedbackService';
import { useProject } from '../contexts/ProjectContext';

export default function Feedback() {
  const { slug } = useParams();
  const { markStageComplete } = useProject();

  const project = projects.find((p) => p.slug === slug || p.id === slug);

  // Ratings map: { [questionId]: ratingNumber }
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
    setErrorMessage('');

    // Validate that all 10 questions have ratings
    const answeredCount = Object.keys(ratings).filter((k) => ratings[k] > 0).length;
    if (answeredCount < feedbackQuestions.length) {
      setErrorMessage(
        `Please provide a star rating for all ${feedbackQuestions.length} questions (${answeredCount}/${feedbackQuestions.length} answered).`
      );
      return;
    }

    const responses = feedbackQuestions.map((q) => ({
      questionId: q.id,
      question: q.question,
      rating: ratings[q.id],
      comment: (comments[q.id] || '').trim(),
    }));

    setSubmitting(true);
    try {
      await feedbackService.submitFeedback({
        projectSlug: project.slug,
        projectTitle: project.title,
        ratings,
        comments,
        responses,
      });

      markStageComplete(slug, 'feedback');
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      setErrorMessage(err.message || 'Could not save your feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-4xl mx-auto relative overflow-x-hidden">
      {/* Progress Tracker (Final Stage) */}
      <ProgressTracker currentStage="feedback" />

      {/* Stable Section Heading (preserves design without viewport-triggered movement) */}
      <div className="mt-8 flex flex-col gap-3 mb-10 text-center items-center">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">
          <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
            SHARE YOUR LEARNING EXPERIENCE
          </span>
        </h2>
        <div className="flex items-center gap-2 justify-center">
          <span className="block w-8 h-px bg-gradient-to-r from-transparent to-cyan-500" />
          <span className="block w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,212,255,0.6)]" />
          <span className="block w-16 h-px bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500" />
          <span className="block w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(123,47,255,0.6)]" />
          <span className="block w-8 h-px bg-gradient-to-l from-transparent to-purple-500" />
        </div>
        <p className="max-w-2xl text-sm md:text-base text-gray-400 leading-relaxed">
          Your insights empower us to optimize the next generation of interactive STEM courses for{' '}
          {project.title}.
        </p>
      </div>

      {!isSubmitted ? (
        <form onSubmit={handleSubmit} className="my-8 space-y-6">
          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs text-center font-semibold"
            >
              {errorMessage}
            </div>
          )}

          {feedbackQuestions.map((q, idx) => {
            const currentRating = ratings[q.id] || 0;

            return (
              <GlassCard
                key={q.id}
                hover={false}
                className="p-6 transition-colors duration-200 hover:border-cyan-500/30"
              >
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
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              disabled={submitting}
              className="w-full sm:w-auto shadow-neon-cyan"
            >
              <MessageSquare size={18} />
              <span>{submitting ? 'Submitting Feedback...' : 'Submit Evaluation Feedback'}</span>
            </Button>
          </div>
        </form>
      ) : (
        /* Stable Thank You Confirmation Screen (no continuous bouncing or screen shake) */
        <div className="my-12">
          <GlassCard
            hover={false}
            className="p-12 text-center relative overflow-hidden border-cyan-500/50 shadow-neon-blue max-w-2xl mx-auto"
          >
            <div className="w-24 h-24 rounded-3xl bg-cyan-500/10 border border-cyan-400/40 mx-auto flex items-center justify-center text-electric-cyan mb-6 shadow-neon-cyan">
              <Bot size={48} />
            </div>

            <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-400/10 text-electric-cyan border border-cyan-400/30 uppercase tracking-widest inline-block mb-3">
              Feedback Received
            </span>

            <h2 className="font-display font-black text-3xl sm:text-4xl text-white mb-4">
              THANK YOU FOR LEARNING WITH ROBOLEARN!
            </h2>

            <p className="text-gray-300 text-sm leading-relaxed mb-8">
              Your feedback has been saved and helps shape the future of STEM robotics education. You have completed the entire course lifecycle for{' '}
              <span className="text-cyan-300 font-bold">{project.title}</span>.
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
        </div>
      )}
    </div>
  );
}
