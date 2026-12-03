import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mic,
  Send,
  Check,
  X,
  ChevronRight,
  ChevronLeft,
  Trophy,
  Star,
  Target,
  Lightbulb,
  AlertCircle,
  RotateCcw,
  Home,
  Loader2,
  FileText,
  Sparkles,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import {
  Button,
  Card,
  Badge,
  Modal,
  Mascot,
  Confetti,
  XPCounter,
  LoadingState,
  EmptyState,
  ErrorState,
  useToast,
  usePrefersReducedMotion,
  sound,
} from '../../design';
import { api } from '../../api';

const STAGES = { setup: 'setup', question: 'question', feedback: 'feedback', complete: 'complete' };

const FOCUS_COLORS = {
  behavioral: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-200 dark:border-emerald-900', text: 'text-emerald-700 dark:text-emerald-400', label: 'Behavioral' },
  technical: { bg: 'bg-zinc-50 dark:bg-zinc-900/60', border: 'border-zinc-300 dark:border-zinc-700', text: 'text-zinc-700 dark:text-zinc-300', label: 'Technical' },
  situational: { bg: 'bg-amber-50 dark:bg-amber-950/40', border: 'border-amber-200 dark:border-amber-900', text: 'text-amber-700 dark:text-amber-400', label: 'Situational' },
  general: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', border: 'border-emerald-200 dark:border-emerald-900', text: 'text-emerald-700 dark:text-emerald-400', label: 'General' },
};

function ScoreGauge({ value = 0, size = 160, showLabel = true }) {
  const reducedMotion = usePrefersReducedMotion();
  const [animatedValue, setAnimatedValue] = useState(0);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, animatedValue)) / 100) * circumference;
  const center = size / 2;

  useEffect(() => {
    if (reducedMotion) {
      setAnimatedValue(value);
      return;
    }
    const start = animatedValue;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 800;
    const startTime = performance.now();
    let raf;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimatedValue(Math.round(start + diff * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reducedMotion]);

  const getColor = () => {
    if (animatedValue >= 80) return { stroke: '#059669', text: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-950/50' };
    if (animatedValue >= 60) return { stroke: '#d97706', text: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-50 dark:bg-amber-950/50' };
    return { stroke: '#dc2626', text: 'text-rose-700 dark:text-rose-300', bg: 'bg-rose-50 dark:bg-rose-950/50' };
  };

  const color = getColor();

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-zinc-100 dark:text-zinc-800"
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color.stroke}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="drop-shadow-sm"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size, marginTop: -(size + 8) }}>
        <span className={`text-3xl font-semibold ${color.text}`}>{animatedValue}</span>
        {showLabel && <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">Score</span>}
      </div>
    </div>
  );
}

export function InterviewPage() {
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const toast = useToast();

  const [stage, setStage] = useState(STAGES.setup);
  const [role, setRole] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [feedbackData, setFeedbackData] = useState(null);
  const [allResults, setAllResults] = useState([]);
  const [completeData, setCompleteData] = useState(null);

  const textareaRef = useRef(null);

  const currentQuestion = questions[currentQIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentQIndex >= totalQuestions - 1;

  const focusConfig = currentQuestion?.focus
    ? FOCUS_COLORS[currentQuestion.focus.toLowerCase()] || FOCUS_COLORS.general
    : FOCUS_COLORS.general;

  useEffect(() => {
    if (stage === STAGES.question && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [stage, currentQIndex]);

  const handleStartInterview = async () => {
    if (!role.trim()) {
      toast?.error('Please enter a role to practice');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await api.startInterview({ role: role.trim() });
      setSessionId(data.session_id);
      setQuestions(data.questions || []);
      setCurrentQIndex(data.current_question || 0);
      setStage(STAGES.question);
      sound.success?.() || sound.click();
    } catch (err) {
      setError(err.message || 'Failed to start interview');
      toast?.error('Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast?.error('Please write your answer');
      return;
    }
    try {
      setSubmitting(true);
      const data = await api.answerInterview({
        session_id: sessionId,
        question_index: currentQIndex,
        answer: answer.trim(),
      });

      setFeedbackData({
        score: data.score || 0,
        feedback: data.feedback || '',
        strengths: data.strengths || [],
        improvements: data.improvements || [],
        xp_gained: data.xp_gained || 0,
      });

      setAllResults((prev) => [
        ...prev,
        {
          question: currentQuestion,
          answer: answer.trim(),
          ...data,
        },
      ]);

      setStage(STAGES.feedback);
      sound.success?.() || sound.click();
    } catch (err) {
      toast?.error('Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (isLastQuestion || feedbackData?.completed) {
      setCompleteData({
        overallScore: Math.round(
          allResults.reduce((sum, r) => sum + (r.score || 0), 0) / (allResults.length || 1)
        ),
        totalXP: allResults.reduce((sum, r) => sum + (r.xp_gained || 0), 0),
        results: allResults,
      });
      setStage(STAGES.complete);
      sound.complete?.() || sound.click();
      return;
    }
    setCurrentQIndex((prev) => prev + 1);
    setAnswer('');
    setFeedbackData(null);
    setStage(STAGES.question);
  };

  const handlePracticeAgain = () => {
    setStage(STAGES.setup);
    setRole('');
    setSessionId(null);
    setQuestions([]);
    setCurrentQIndex(0);
    setAnswer('');
    setFeedbackData(null);
    setAllResults([]);
    setCompleteData(null);
  };

  if (stage === STAGES.setup) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg space-y-6"
        >
          <div className="text-center space-y-3">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-zinc-900 mx-auto"
            >
              <Mic className="h-8 w-8 text-zinc-100" />
            </motion.div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Interview Practice
            </h1>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
              Practice answering interview questions with AI feedback. Choose a role to get started.
            </p>
          </div>

          <Card variant="elevated" className="space-y-5">
            <div>
              <label
                htmlFor="role-input"
                className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Target Role
              </label>
              <input
                id="role-input"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStartInterview()}
                placeholder="e.g., Frontend Developer, Product Manager..."
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                autoComplete="off"
              />
            </div>

            <Button
              fullWidth
              size="lg"
              loading={loading}
              disabled={!role.trim()}
              onClick={handleStartInterview}
            >
              <Sparkles className="h-5 w-5" />
              Start Interview
            </Button>
          </Card>

          <Mascot message="I'll ask you realistic questions and give you detailed feedback on your answers!" />
        </motion.div>
      </div>
    );
  }

  if (stage === STAGES.question && currentQuestion) {
    return (
      <div className="min-h-screen flex flex-col bg-[#faf9f7] dark:bg-zinc-950">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to exit? Your progress will be lost.')) {
                    handlePracticeAgain();
                  }
                }}
                className="flex items-center gap-1 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                <ChevronLeft className="h-4 w-4" />
                Exit
              </button>

              <div className="flex items-center gap-3">
                <Badge variant="neutral">{role}</Badge>
                <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Q{currentQIndex + 1}/{totalQuestions}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Question */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            {/* Focus Tag */}
            <div className="flex justify-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-wide ${focusConfig.border} ${focusConfig.bg} ${focusConfig.text}`}
              >
                <Target className="h-3.5 w-3.5" />
                {focusConfig.label}
              </span>
            </div>

            {/* Question Card */}
            <Card variant="elevated" padding="lg" className="text-center space-y-4">
              <div className="flex items-center justify-center gap-3 mb-2">
                <FileText className="h-6 w-6 text-zinc-700" />
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                  Question {currentQIndex + 1}
                </span>
              </div>
              <p className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl leading-relaxed">
                {currentQuestion.question || currentQuestion.prompt}
              </p>
            </Card>

            {/* Answer Area */}
            <Card variant="default" padding="lg" className="space-y-4">
              <label
                htmlFor="answer-textarea"
                className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                <Mic className="h-4 w-4 text-zinc-700" />
                Your Answer
              </label>
              <textarea
                ref={textareaRef}
                id="answer-textarea"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here... Be detailed and specific with examples."
                rows={8}
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>{answer.split(/\s+/).filter(Boolean).length} words</span>
                <span>Press Ctrl+Enter to submit</span>
              </div>
            </Card>

            <Mascot message="Take your time! A good answer uses the STAR method: Situation, Task, Action, Result." />
          </div>
        </main>

        {/* Footer */}
        <footer className="sticky bottom-0 z-30 border-t border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <Button
              fullWidth
              size="lg"
              disabled={!answer.trim() || submitting}
              loading={submitting}
              onClick={handleSubmitAnswer}
            >
              <Send className="h-5 w-5" />
              Submit Answer
            </Button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === STAGES.feedback && feedbackData) {
    return (
      <div className="min-h-screen flex flex-col bg-[#faf9f7] dark:bg-zinc-950">
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Feedback for Q{currentQIndex + 1}
              </span>
              <Badge variant={feedbackData.score >= 70 ? 'success' : 'warning'}>
                Score: {feedbackData.score}/100
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            {/* Score Gauge */}
            <div className="flex justify-center py-4 relative">
              <ScoreGauge value={feedbackData.score} size={180} />
            </div>

            {/* AI Feedback */}
            <Card variant="default" padding="lg" className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-zinc-700" />
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">AI Feedback</h3>
              </div>
              <p className="text-base font-medium text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {feedbackData.feedback}
              </p>
            </Card>

            {/* Strengths */}
            {feedbackData.strengths && feedbackData.strengths.length > 0 && (
              <Card variant="success" padding="md" className="space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-zinc-700" />
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {feedbackData.strengths.map((strength, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-2.5"
                    >
                      <Check className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600" />
                      <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{strength}</span>
                    </motion.li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Improvements */}
            {feedbackData.improvements && feedbackData.improvements.length > 0 && (
              <Card variant="warning" padding="md" className="space-y-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Areas to Improve</h3>
                </div>
                <ul className="space-y-2">
                  {feedbackData.improvements.map((improvement, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 + 0.2 }}
                      className="flex items-start gap-2.5"
                    >
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
                      <span className="text-sm font-medium text-amber-700 dark:text-amber-300">{improvement}</span>
                    </motion.li>
                  ))}
                </ul>
              </Card>
            )}

            {/* XP Gained */}
            {feedbackData.xp_gained > 0 && (
              <div className="flex justify-center pt-2">
                <XPCounter value={feedbackData.xp_gained} label="XP Earned" size="lg" />
              </div>
            )}
          </div>
        </main>

        <footer className="sticky bottom-0 z-30 border-t border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <Button
              fullWidth
              size="lg"
              variant={isLastQuestion || feedbackData.completed ? 'accent' : 'secondary'}
              onClick={handleNextQuestion}
            >
              {isLastQuestion || feedbackData.completed ? (
                <>
                  <Trophy className="h-5 w-5" />
                  See Results
                </>
              ) : (
                <>
                  Next Question
                  <ChevronRight className="h-5 w-5" />
                </>
              )}
            </Button>
          </div>
        </footer>
      </div>
    );
  }

  if (stage === STAGES.complete && completeData) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 text-center space-y-6">
        <Confetti active={true} count={48} />

        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="space-y-4"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-zinc-900 shadow-sm">
            <Trophy className="h-10 w-10 text-zinc-100" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Interview Complete!
          </h1>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Great practice session for {role}
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-2xl space-y-6"
        >
          {/* Overall Stats */}
          <Card variant="elevated" className="py-6">
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
              <div className="relative">
                <ScoreGauge value={completeData.overallScore} size={140} />
              </div>
              <div className="space-y-3 text-left">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    Questions Answered
                  </p>
                  <p className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {completeData.results?.length || 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    Total XP Earned
                  </p>
                  <XPCounter value={completeData.totalXP || 0} size="md" />
                </div>
              </div>
            </div>
          </Card>

          {/* Answer Review */}
          <Card variant="default" padding="lg" className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              <Star className="h-5 w-5 text-amber-600" />
              Answer Review
            </h3>
            <div className="space-y-3 max-h-64 overflow-auto pr-2">
              {completeData.results?.map((result, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border-2 p-4 text-left ${
                    (result.score || 0) >= 70
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 line-clamp-2">
                      Q{idx + 1}: {result.question?.question || result.question?.prompt}
                    </p>
                    <span
                      className={`shrink-0 text-sm font-semibold ${
                        (result.score || 0) >= 70 ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {result.score}/100
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {result.answer}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Mascot
            mood="happy"
            message={
              completeData.overallScore >= 80
                ? "Incredible performance! You're interview-ready!"
                : completeData.overallScore >= 60
                ? "Good effort! Keep practicing to improve further."
                : "Great practice! Review the feedback and try again."
            }
          />

          <div className="flex gap-3">
            <Button variant="outline" size="lg" onClick={handlePracticeAgain}>
              <RotateCcw className="h-5 w-5" />
              Practice Again
            </Button>
            <Button size="lg" onClick={() => navigate('/dashboard')} className="flex-1">
              <Home className="h-5 w-5" />
              Dashboard
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}
