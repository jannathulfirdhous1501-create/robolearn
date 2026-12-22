import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Bot,
  Frown,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import SectionHeading from '../components/ui/SectionHeading';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import Confetti from '../components/Confetti/Confetti';
import { projects } from '../data/projects';
import { quizData } from '../data/quizData';
import { useProject } from '../contexts/ProjectContext';

export default function Quiz() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { markStageComplete } = useProject();

  const project = projects.find((p) => p.slug === slug || p.id === slug);
  const questions = quizData[slug] || quizData['smart-obstacle-avoiding-robot'] || [];

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [score, setScore] = useState(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);

  if (!project || questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <p className="text-white">Quiz questions not found.</p>
        <Link to="/projects" className="text-cyan-400 mt-2">Back to Projects</Link>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];
  const progressPercent = Math.round(((currentQuestionIndex) / questions.length) * 100);

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;

    setIsSubmitted(true);
    const correct = selectedOption === currentQ.correctAnswer;
    setIsCorrect(correct);

    if (correct) {
      if (attempts === 0) {
        setScore((s) => s + 1);
      }
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((idx) => idx + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setIsCorrect(false);
      setAttempts(0);
    } else {
      setIsQuizCompleted(true);
      markStageComplete(slug, 'quiz');
    }
  };

  const handleTryAgain = () => {
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsCorrect(false);
    setAttempts((a) => a + 1);
  };

  const finalPercentage = Math.round((score / questions.length) * 100);

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-4xl mx-auto relative">
      {/* Confetti on correct answer or final completion */}
      <Confetti active={isCorrect || isQuizCompleted} duration={2500} />

      {/* Progress Tracker (Stage 7) */}
      <ProgressTracker currentStep={7} projectSlug={project.slug} />

      <div className="mt-8 text-center">
        <SectionHeading
          title="TEST YOUR ROBOTICS KNOWLEDGE"
          subtitle={`Mastery assessment for ${project.title}. Prove your understanding of circuit laws, pins, and control logic.`}
        />
      </div>

      {!isQuizCompleted ? (
        <div className="mt-8">
          {/* Quiz Progress & Question Tracker */}
          <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-2">
            <span>
              QUESTION <span className="text-electric-cyan font-bold">{currentQuestionIndex + 1}</span> OF {questions.length}
            </span>
            <span>SCORE: <span className="text-neon-green font-bold">{score}</span></span>
          </div>
          <ProgressBar progress={progressPercent} className="mb-8" />

          {/* Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard
                className={`p-8 relative overflow-hidden transition-all duration-300 ${
                  isSubmitted
                    ? isCorrect
                      ? 'border-emerald-500/60 shadow-neon-blue bg-emerald-950/20'
                      : 'border-red-500/60 shadow-red-500/20 bg-red-950/20 animate-shake'
                    : ''
                }`}
              >
                {/* Robot Reaction Mascot Header */}
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                      isSubmitted
                        ? isCorrect
                          ? 'bg-emerald-500/20 text-neon-green border border-emerald-500/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-cyan-500/10 text-electric-cyan border border-cyan-500/20'
                    }`}
                  >
                    {isSubmitted ? (
                      isCorrect ? <Bot size={28} className="animate-bounce" /> : <Frown size={28} />
                    ) : (
                      <Bot size={28} />
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
                      RoboTutor Feedback
                    </span>
                    <h4 className="text-xs font-semibold text-white">
                      {isSubmitted
                        ? isCorrect
                          ? '🎉 Amazing! Correct Answer!'
                          : '❌ Oops! Try again to lock in the concept.'
                        : 'Select the most accurate engineering answer below:'}
                    </h4>
                  </div>
                </div>

                {/* Question Text */}
                <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-6 leading-relaxed">
                  {currentQ.question}
                </h3>

                {/* 4 Options Grid */}
                <div className="space-y-3 mb-8">
                  {currentQ.options.map((opt, i) => {
                    const isSelected = selectedOption === i;
                    const isAnswerCorrect = isSubmitted && i === currentQ.correctAnswer;
                    const isWrongSelection = isSubmitted && isSelected && !isCorrect;

                    let optionStyle = 'bg-white/5 border-white/10 hover:border-cyan-400/50 text-gray-200';
                    if (isSelected && !isSubmitted) {
                      optionStyle = 'bg-cyan-500/20 border-cyan-400 text-white shadow-neon-cyan';
                    } else if (isAnswerCorrect) {
                      optionStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-neon-blue';
                    } else if (isWrongSelection) {
                      optionStyle = 'bg-red-500/20 border-red-400 text-red-200';
                    }

                    return (
                      <button
                        key={i}
                        onClick={() => !isSubmitted && setSelectedOption(i)}
                        disabled={isSubmitted}
                        className={`w-full p-4 rounded-xl border text-left flex items-center justify-between text-xs sm:text-sm transition-all duration-200 ${optionStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center font-mono font-bold text-xs">
                            {String.fromCharCode(65 + i)}
                          </span>
                          <span>{opt}</span>
                        </div>

                        {isAnswerCorrect && <CheckCircle2 size={18} className="text-neon-green" />}
                        {isWrongSelection && <XCircle size={18} className="text-red-400" />}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                {isSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-black/50 border border-white/10 mb-6 text-xs text-gray-300 leading-relaxed"
                  >
                    <span className="font-bold text-cyan-300 block mb-1">
                      💡 Scientific Explanation:
                    </span>
                    {currentQ.explanation}
                  </motion.div>
                )}

                {/* Action Controls */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  {!isSubmitted ? (
                    <Button
                      variant="primary"
                      onClick={handleSubmitAnswer}
                      disabled={selectedOption === null}
                      className="shadow-neon-cyan"
                    >
                      <span>Submit Answer</span>
                    </Button>
                  ) : isCorrect ? (
                    <Button
                      variant="primary"
                      onClick={handleNextQuestion}
                      className="shadow-neon-cyan bg-emerald-600 hover:bg-emerald-500"
                    >
                      <span>
                        {currentQuestionIndex === questions.length - 1
                          ? 'Complete Assessment'
                          : 'Next Question'}
                      </span>
                      <ArrowRight size={16} />
                    </Button>
                  ) : (
                    <Button variant="secondary" onClick={handleTryAgain}>
                      <RotateCcw size={16} />
                      <span>Try Again</span>
                    </Button>
                  )}
                </div>
              </GlassCard>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        /* Quiz Completion Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-12"
        >
          <GlassCard className="p-10 text-center relative overflow-hidden border-cyan-500/40 shadow-neon-cyan">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-cyan-500 to-purple-600 mx-auto flex items-center justify-center text-white mb-6 shadow-neon-blue">
              <Award size={42} />
            </div>

            <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-400/10 text-electric-cyan border border-cyan-400/30 uppercase tracking-widest inline-block mb-3">
              Assessment Completed
            </span>

            <h2 className="font-display font-black text-3xl sm:text-4xl text-white mb-2">
              {finalPercentage >= 80 ? 'Outstanding STEM Mastery!' : 'Knowledge Assessment Passed!'}
            </h2>

            <p className="text-gray-300 text-sm max-w-md mx-auto mb-8">
              You scored <span className="text-electric-cyan font-bold">{score} out of {questions.length}</span> ({finalPercentage}%) on the {project.title} quiz.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate(`/project/${project.slug}/certificate`)}
                className="shadow-neon-cyan"
              >
                <span>Generate Your Certificate</span>
                <ArrowRight size={18} />
              </Button>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}
