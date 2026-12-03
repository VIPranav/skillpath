import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  X,
  ChevronRight,
  Heart,
  Zap,
  Trophy,
  Flame,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  Button,
  Card,
  ProgressBar,
  Badge,
  Modal,
  Mascot,
  Confetti,
  XPCounter,
  HeartsBar,
  StreakFlame,
  LoadingState,
  EmptyState,
  ErrorState,
  useToast,
  usePrefersReducedMotion,
  sound,
} from '../../design';
import { api } from '../../api';
import { MultipleChoiceGame } from '../../components/games/MultipleChoiceGame';
import { MatchPairsGame } from '../../components/games/MatchPairsGame';
import { FillBlankGame } from '../../components/games/FillBlankGame';
import { OrderStepsGame } from '../../components/games/OrderStepsGame';

const PHASES = { loading: 'loading', playing: 'playing', feedback: 'feedback', complete: 'complete' };

export function LearnPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const skill = searchParams.get('skill') || '';
  const reducedMotion = usePrefersReducedMotion();
  const toast = useToast();

  const [phase, setPhase] = useState(PHASES.loading);
  const [lesson, setLesson] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [results, setResults] = useState([]);
  const [hearts, setHearts] = useState(5);
  const [showHeartsModal, setShowHeartsModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completionData, setCompletionData] = useState(null);
  const [error, setError] = useState(null);

  const currentQuestion = lesson?.questions?.[currentIndex];
  const totalQuestions = lesson?.questions?.length || 0;
  const progress = totalQuestions > 0 ? (currentIndex / totalQuestions) * 100 : 0;
  const hasAnswer = answer !== '' && answer !== null && answer !== undefined;
  if (Array.isArray(answer) && answer.length === 0) {
    // For order_steps, empty array means no answer
  }

  useEffect(() => {
    loadLesson();
  }, [skill]);

  useEffect(() => {
    if (phase !== PHASES.playing) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (phase === PHASES.playing && hasAnswer) {
          handleCheck();
        } else if (phase === PHASES.feedback) {
          handleContinue();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, hasAnswer, currentQuestion]);

  const loadLesson = async () => {
    try {
      setError(null);
      setPhase(PHASES.loading);
      const data = await api.getNextLesson(skill);
      setLesson(data);
      setPhase(PHASES.playing);
      resetQuestion();
    } catch (err) {
      setError(err.message || 'Failed to load lesson');
      setPhase(PHASES.error);
    }
  };

  const resetQuestion = () => {
    setAnswer('');
    setFeedback(null);
  };

  const handleCheck = useCallback(async () => {
    if (!hasAnswer || phase !== PHASES.playing || !currentQuestion) return;

    let isCorrect = false;
    const correctAns = currentQuestion.correct_answer;

    if (currentQuestion.type === 'multiple_choice') {
      isCorrect = String(answer).trim().toLowerCase() === String(correctAns).trim().toLowerCase();
    } else if (currentQuestion.type === 'fill_blank') {
      isCorrect = String(answer).trim().toLowerCase() === String(correctAns).trim().toLowerCase();
    } else if (currentQuestion.type === 'match_pairs') {
      const ansMap = answer || {};
      const correctMap = correctAns || {};
      isCorrect =
        Object.keys(correctMap).every((k) => ansMap[k] === correctMap[k]) &&
        Object.keys(ansMap).length === Object.keys(correctMap).length;
    } else if (currentQuestion.type === 'order_steps') {
      const arr = answer || [];
      const correctArr = correctAns || [];
      isCorrect = arr.length === correctArr.length && arr.every((item, idx) => item === correctArr[idx]);
    }

    const feedbackData = {
      isCorrect,
      correctAnswer: correctAns,
    };
    setFeedback(feedbackData);

    const result = {
      question_id: currentQuestion.id,
      answer,
      is_correct: isCorrect,
    };
    setResults((prev) => [...prev, result]);

    if (isCorrect) {
      sound.success?.() || sound.click();
    } else {
      sound.wrong?.() || sound.click();
      setHearts((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          setTimeout(() => setShowHeartsModal(true), 500);
        }
        return Math.max(0, next);
      });
    }

    setPhase(PHASES.feedback);
  }, [answer, phase, currentQuestion, hasAnswer]);

  const handleContinue = useCallback(() => {
    if (currentIndex + 1 >= totalQuestions) {
      handleSubmitLesson();
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    resetQuestion();
    setPhase(PHASES.playing);
  }, [currentIndex, totalQuestions]);

  const handleSubmitLesson = async () => {
    try {
      setSubmitting(true);
      const data = await api.submitGame({
        game_type: 'lesson',
        skill,
        results: results.map((r) => ({
          question_id: r.question_id,
          answer: r.answer,
          is_correct: r.is_correct,
        })),
      });
      setCompletionData(data);
      setPhase(PHASES.complete);
      sound.complete?.() || sound.click();
    } catch (err) {
      toast?.error('Failed to submit results');
      setPhase(PHASES.complete);
      setCompletionData({
        xp_gained: lesson?.xp_reward || 10,
        hearts: hearts,
        streak: 1,
        total_xp: 0,
        new_badges: [],
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderGame = () => {
    if (!currentQuestion) return null;

    const commonProps = {
      question: currentQuestion,
      value: answer,
      onChange: setAnswer,
      disabled: phase !== PHASES.playing,
      feedback: feedback,
    };

    switch (currentQuestion.type) {
      case 'multiple_choice':
        return <MultipleChoiceGame {...commonProps} />;
      case 'match_pairs':
        return <MatchPairsGame {...commonProps} />;
      case 'fill_blank':
        return <FillBlankGame {...commonProps} />;
      case 'order_steps':
        return <OrderStepsGame {...commonProps} />;
      default:
        return (
          <div className="text-center py-8">
            <p className="text-slate-500 dark:text-slate-400 font-bold">Unknown question type: {currentQuestion.type}</p>
          </div>
        );
    }
  };

  if (phase === PHASES.loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingState message="Loading your lesson..." />
      </div>
    );
  }

  if (phase === PHASES.error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <ErrorState
          title="Couldn't Load Lesson"
          message={error || 'Something went wrong. Please try again.'}
          actionLabel="Try Again"
          onAction={loadLesson}
        />
      </div>
    );
  }

  if (phase === PHASES.complete && completionData) {
    const correctCount = results.filter((r) => r.is_correct).length;
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center space-y-6">
        <Confetti active={true} />

        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-gradient-to-br from-brand-navy to-teal-500 shadow-chunky-navy">
            <Trophy className="h-12 w-12 text-white" />
          </div>

          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100">
            Lesson Complete!
          </h1>

          <p className="text-lg font-bold text-slate-500 dark:text-slate-400">
            {lesson?.title || 'Great work!'}
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 w-full max-w-sm"
        >
          <Card variant="elevated" className="text-center space-y-4 py-6">
            <XPCounter value={completionData.xp_gained || 0} size="lg" />

            <div className="flex justify-center gap-6 text-sm font-bold">
              <div className="text-center">
                <p className="text-2xl font-black text-brand-navy">{correctCount}/{totalQuestions}</p>
                <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Correct</p>
              </div>
              <div className="text-center">
                <StreakFlame streak={completionData.streak || 0} />
                <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">Streak</p>
              </div>
            </div>

            {completionData.new_badges && completionData.new_badges.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  New Badges Earned!
                </p>
                <div className="flex justify-center gap-2 flex-wrap">
                  {completionData.new_badges.map((badge, idx) => (
                    <Badge key={idx} variant="gold">{badge}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Mascot mood="happy" message="Amazing work! You're making great progress!" />

          <Button fullWidth size="lg" onClick={() => navigate('/dashboard')}>
            Continue
            <ChevronRight className="h-5 w-5" />
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-3">
          {/* Top row: Back, Skill, Hearts, XP */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Exit
            </button>

            <div className="flex items-center gap-2">
              {lesson?.skill && <Badge variant="blue">{lesson.skill}</Badge>}
            </div>

            <div className="flex items-center gap-3">
              <HeartsBar hearts={hearts} max={5} compact />
              <Zap className="h-4 w-4 text-brand-amber-dark" />
              <span className="text-sm font-extrabold text-brand-amber-dark">
                +{lesson?.xp_reward || 0}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <ProgressBar
            value={currentIndex}
            max={totalQuestions}
            showLabel
            label={`${currentIndex + 1} of ${totalQuestions}`}
            color={phase === PHASES.feedback ? (feedback?.isCorrect ? 'green' : 'red') : 'blue'}
          />
        </div>
      </header>

      {/* Question Area */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion?.id || 'empty'}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Question Prompt */}
              {currentQuestion?.prompt && currentQuestion.type !== 'fill_blank' && (
                <div className="mb-6 text-center">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 leading-snug">
                    {currentQuestion.prompt}
                  </h2>
                </div>
              )}

              {/* Game Component */}
              <Card variant="default" padding="lg">
                {renderGame()}
              </Card>

              {/* Feedback Explanation */}
              {phase === PHASES.feedback && feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-4 rounded-2xl border-2 px-5 py-4 ${
                    feedback.isCorrect
                      ? 'border-brand-navy/40 bg-emerald-50 dark:bg-emerald-950/30'
                      : 'border-brand-red/40 bg-rose-50 dark:bg-rose-950/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        feedback.isCorrect ? 'bg-brand-navy' : 'bg-brand-red'
                      } text-white mt-0.5`}
                    >
                      {feedback.isCorrect ? (
                        <Check className="h-5 w-5 stroke-[3]" />
                      ) : (
                        <X className="h-5 w-5 stroke-[3]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-extrabold text-sm mb-1 ${
                          feedback.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {feedback.isCorrect ? 'Correct!' : 'Not quite right'}
                      </p>
                      <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                        {currentQuestion?.explanation || (feedback.isCorrect ? 'Great job!' : 'Keep practicing!')}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Sticky Footer */}
      <footer className="sticky bottom-0 z-30 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-700">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <AnimatePresence mode="wait">
            {phase === PHASES.playing && (
              <motion.div
                key="check-btn"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
              >
                <Button
                  fullWidth
                  size="lg"
                  disabled={!hasAnswer}
                  onClick={handleCheck}
                >
                  Check
                </Button>
              </motion.div>
            )}

            {phase === PHASES.feedback && (
              <motion.div
                key="continue-btn"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
              >
                <Button
                  fullWidth
                  size="lg"
                  variant={feedback?.isCorrect ? 'primary' : 'secondary'}
                  onClick={handleContinue}
                >
                  {currentIndex + 1 >= totalQuestions ? 'See Results' : 'Continue'}
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </footer>

      {/* Hearts Depleted Modal */}
      <Modal
        open={showHeartsModal}
        onClose={() => {}}
        title="Out of Hearts!"
        showClose={false}
      >
        <div className="space-y-4 text-center">
          <div className="py-4">
            <Heart className="h-16 w-16 mx-auto text-brand-red opacity-50" />
          </div>
          <p className="font-bold text-slate-600 dark:text-slate-300">
            You've run out of hearts! Take a break and come back refreshed.
          </p>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" fullWidth onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
            <Button
              fullWidth
              onClick={() => {
                setHearts(5);
                setShowHeartsModal(false);
                loadLesson();
              }}
            >
              Refill & Retry
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
