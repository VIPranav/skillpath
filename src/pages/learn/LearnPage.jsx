import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  X,
  ChevronRight,
  Heart,
  Zap,
  Trophy,
  ArrowLeft,
  Target,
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

const PHASES = { loading: 'loading', playing: 'playing', feedback: 'feedback', complete: 'complete', error: 'error' };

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
  const hasAnswer = Array.isArray(answer)
    ? answer.length > 0
    : answer && typeof answer === 'object'
      ? Object.keys(answer).length > 0
      : answer !== '' && answer !== null && answer !== undefined;

  useEffect(() => {
    loadLesson();
  }, [skill]);

  const loadLesson = async () => {
    try {
      setError(null);
      setPhase(PHASES.loading);
      setCurrentIndex(0);
      setResults([]);
      setHearts(5);
      setCompletionData(null);
      setSubmitting(false);
      resetQuestion();
      const data = await api.getNextLesson(skill);
      if (!data?.questions?.length) {
        throw new Error(data?.reasoning || 'No practice activities are available for this skill yet.');
      }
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
    } else if (currentQuestion.type === 'exercise') {
      isCorrect = answer === 'completed';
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

  const handleSubmitLesson = useCallback(async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const data = await api.submitGame({
        game_type: 'lesson',
        skill: skill || lesson?.skill || lesson?.skill_name || 'General',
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
      toast?.error(err?.message || 'Failed to submit results. You can retry.');
      setPhase(PHASES.feedback);
    } finally {
      setSubmitting(false);
    }
  }, [lesson, results, skill, submitting, toast]);

  const handleContinue = useCallback(() => {
    if (currentIndex + 1 >= totalQuestions) {
      handleSubmitLesson();
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    resetQuestion();
    setPhase(PHASES.playing);
  }, [currentIndex, totalQuestions, handleSubmitLesson]);

  useEffect(() => {
    if (phase !== PHASES.playing && phase !== PHASES.feedback) return;
    const handleKeyDown = (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      if (phase === PHASES.playing && hasAnswer) handleCheck();
      else if (phase === PHASES.feedback) handleContinue();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, hasAnswer, handleCheck, handleContinue]);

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
      case 'exercise':
        return (
          <div className="space-y-4">
            <p className="text-base font-medium leading-7 text-zinc-800 dark:text-zinc-100">{currentQuestion.prompt}</p>
            {currentQuestion.hint && (
              <p className="text-sm leading-6 text-zinc-500 dark:text-zinc-400">Hint: {currentQuestion.hint}</p>
            )}
            <Button
              variant={answer === 'completed' ? 'secondary' : 'outline'}
              onClick={() => setAnswer(answer === 'completed' ? '' : 'completed')}
              disabled={phase !== PHASES.playing}
            >
              {answer === 'completed' ? <Check className="h-4 w-4" /> : <Target className="h-4 w-4" />}
              {answer === 'completed' ? 'Exercise completed' : 'Mark exercise complete'}
            </Button>
          </div>
        );
      default:
        return (
          <div className="text-center py-8">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Unknown question type: {currentQuestion.type}</p>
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
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="space-y-4"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-zinc-900 shadow-sm">
            <Trophy className="h-10 w-10 text-zinc-100" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Lesson complete!
          </h1>

          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {lesson?.title || 'Great work!'}
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 w-full max-w-sm"
        >
          <Card variant="elevated" className="space-y-4 py-6 text-center">
            <XPCounter value={completionData.xp_gained || 0} size="lg" />

            <div className="flex justify-center gap-6 text-sm">
              <div className="text-center">
                <p className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{correctCount}/{totalQuestions}</p>
                <p className="mt-0.5 text-xs font-medium text-zinc-500">Correct</p>
              </div>
              <div className="text-center">
                <StreakFlame streak={completionData.streak || 0} />
                <p className="mt-1 text-xs font-medium text-zinc-500">Streak</p>
              </div>
            </div>

            {completionData.new_badges && completionData.new_badges.length > 0 && (
              <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">New badges earned!</p>
                <div className="flex justify-center gap-2 flex-wrap">
                  {completionData.new_badges.map((badge, idx) => (
                    <Badge key={idx} variant="gold">{badge}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card className="text-center space-y-4 py-6">
            <Mascot message="Great job! You're making solid progress!" />
          </Card>

          <Button fullWidth size="lg" onClick={() => navigate('/dashboard')}>
            Continue
            <ChevronRight className="h-5 w-5" />
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f7] dark:bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-3">
          {/* Top row: Back, Skill, Hearts, XP */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Exit
            </button>

            <div className="flex items-center gap-2">
              {lesson?.skill && <Badge variant="green">{lesson.skill}</Badge>}
            </div>

            <div className="flex items-center gap-3">
              <HeartsBar hearts={hearts} max={5} compact />
              <Zap className="h-4 w-4 text-amber-600" />
              <span className="text-sm font-medium text-amber-600">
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
            color={phase === PHASES.feedback ? (feedback?.isCorrect ? 'green' : 'red') : 'green'}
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
                  <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl leading-snug">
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
                  className={`mt-4 rounded-xl border px-5 py-4 ${
                    feedback.isCorrect
                      ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40'
                      : 'border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        feedback.isCorrect ? 'bg-emerald-600' : 'bg-rose-600'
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
                        className={`text-sm font-semibold mb-1 ${
                          feedback.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {feedback.isCorrect ? 'Correct!' : 'Not quite right'}
                      </p>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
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
      <footer className="sticky bottom-0 z-30 border-t border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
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
                  loading={submitting}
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
          <p className="font-semibold text-zinc-600 dark:text-zinc-300">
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
