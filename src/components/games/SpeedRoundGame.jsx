import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Zap, Trophy, Target, Play, RotateCcw, Check, X, Flame, Star } from 'lucide-react';
import { sound, usePrefersReducedMotion } from '../../design';
import MultipleChoiceGame from './MultipleChoiceGame';

const TIME_BONUS_THRESHOLDS = [
  { maxSec: 3, multiplier: 3, label: 'BLAZING!' },
  { maxSec: 6, multiplier: 2, label: 'GREAT!' },
  { maxSec: 10, multiplier: 1.5, label: 'GOOD' },
  { maxSec: Infinity, multiplier: 1, label: '' },
];

export function SpeedRoundGame({
  questions = [],
  onComplete,
  duration = 30,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [state, setState] = useState('idle');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [results, setResults] = useState([]);
  const [questionStartTime, setQuestionStartTime] = useState(null);
  const tickSoundRef = useRef(false);
  const timerRef = useRef(null);

  const currentQuestion = questions[currentIndex] || null;
  const totalQuestions = questions.length;
  const isComplete = currentIndex >= totalQuestions;
  const timePercent = Math.max(0, (timeLeft / duration) * 100);

  const getTimerColor = () => {
    if (timePercent > 50) return 'bg-brand-navy ;
    if (timePercent > 25) return 'bg-brand-amber';
    return 'bg-brand-red';
  };

  const getTimerPulse = () => {
    return timePercent <= 20 && !reducedMotion;
  };

  useEffect(() => {
    if (state !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 0.1;
        if (next <= 0) {
          clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        if (Math.floor(next) !== Math.floor(prev) && Math.floor(next) <= 5 && Math.floor(next) > 0) {
          sound.tick?.() || sound.click();
        }
        return Math.max(0, next);
      });
    }, 100);
    return () => clearInterval(timerRef.current);
  }, [state]);

  const handleTimeUp = useCallback(() => {
    if (currentQuestion && !feedback) {
      const result = {
        question_id: currentQuestion.id,
        answer: selectedAnswer || '',
        is_correct: false,
        time_spent: duration - timeLeft,
        skipped: true,
      };
      setResults((prev) => [...prev, result]);
      setFeedback({ isCorrect: false, correctAnswer: currentQuestion.correct_answer });
      sound.wrong?.() || sound.click();
    }
  }, [currentQuestion, selectedAnswer, feedback, duration, timeLeft]);

  const startGame = () => {
    setState('playing');
    setCurrentIndex(0);
    setSelectedAnswer('');
    setFeedback(null);
    setTimeLeft(duration);
    setResults([]);
    setQuestionStartTime(Date.now());
    sound.click();
  };

  const handleAnswerSelect = (answer) => {
    if (feedback || state !== 'playing') return;
    setSelectedAnswer(answer);
  };

  const submitAnswer = () => {
    if (!selectedAnswer || feedback || state !== 'playing') return;
    const timeSpent = (Date.now() - questionStartTime) / 1000;
    const isCorrect = String(selectedAnswer).trim().toLowerCase() === String(currentQuestion.correct_answer).trim().toLowerCase();

    const result = {
      question_id: currentQuestion.id,
      answer: selectedAnswer,
      is_correct: isCorrect,
      time_spent: timeSpent,
    };
    setResults((prev) => [...prev, result]);
    setFeedback({ isCorrect, correctAnswer: currentQuestion.correct_answer });

    if (isCorrect) {
      sound.success?.() || sound.click();
    } else {
      sound.wrong?.() || sound.click();
    }
  };

  const nextQuestion = () => {
    if (currentIndex + 1 >= totalQuestions) {
      setState('complete');
      const finalScore = calculateScore(results);
      onComplete?.({
        score: finalScore,
        total: totalQuestions,
        correct: results.filter((r) => r.is_correct).length,
        results,
        time_bonus: calculateTimeBonus(results),
      });
      sound.complete?.() || sound.click();
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedAnswer('');
    setFeedback(null);
    setQuestionStartTime(Date.now());
  };

  const calculateScore = (res) => {
    return res.reduce((sum, r) => sum + (r.is_correct ? 1 : 0), 0);
  };

  const calculateTimeBonus = (res) => {
    return res
      .filter((r) => r.is_correct)
      .reduce((sum, r) => {
        const threshold = TIME_BONUS_THRESHOLDS.find((t) => r.time_spent <= t.maxSec);
        return sum + (threshold?.multiplier || 1);
      }, 0);
  };

  const getTimeBonusLabel = (timeSpent) => {
    const threshold = TIME_BONUS_THRESHOLDS.find((t) => timeSpent <= t.maxSec);
    return threshold?.label || '';
  };

  const totalScore = calculateScore(results);
  const timeBonus = calculateTimeBonus(results);
  const accuracy = results.length > 0 ? Math.round((totalScore / results.length) * 100) : 0;

  if (state === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-brand-amber to-red-500 shadow-chunky-amber">
            <Flame className="h-12 w-12 text-white" />
          </div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="absolute -top-1 -right-1"
          >
            <Star className="h-8 w-8 fill-brand-gold text-brand-amber" />
          </motion.div>
        </motion.div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">Speed Round!</h2>
          <p className="text-slate-500 dark:text-slate-400 font-bold">
            Answer {totalQuestions} questions as fast as you can!
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-brand-teal" />
            <span>{duration}s</span>
          </div>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-brand-navy-light" />
            <span>{totalQuestions} Qs</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-brand-amber-dark" />
            <span>Time Bonus</span>
          </div>
        </div>

        <Button onClick={startGame} size="lg" variant="accent">
          <Play className="h-5 w-5" />
          Start Round
        </Button>
      </div>
    );
  }

  if (state === 'complete') {
    return (
      <div className="space-y-6">
        <Confetti active={true} count={48} />

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-br from-brand-amber to-orange-400 shadow-chunky-amber">
            <Trophy className="h-10 w-10 text-white" />
          </div>

          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">
            Round Complete!
          </h2>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border-2 border-slate-200 dark:border-slate-700 p-4">
              <p className="text-3xl font-black text-brand-teal">{totalScore}</p>
              <p className="text-xs font-extrabold uppercase text-slate-500 dark:text-slate-400">Correct</p>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border-2 border-slate-200 dark:border-slate-700 p-4">
              <p className="text-3xl font-black text-brand-navy-light">{accuracy}%</p>
              <p className="text-xs font-extrabold uppercase text-slate-500 dark:text-slate-400">Accuracy</p>
            </div>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-200 dark:border-amber-800 p-4">
              <p className="text-3xl font-black text-brand-amber-dark">+{timeBonus.toFixed(1)}</p>
              <p className="text-xs font-extrabold uppercase text-amber-600 dark:text-amber-400">Time Bonus</p>
            </div>
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Review:</p>
            {results.map((r, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-2.5 ${
                  r.is_correct
                    ? 'border-brand-navy/30 bg-emerald-50 dark:bg-emerald-950/20'
                    : 'border-brand-red/30 bg-rose-50 dark:bg-rose-950/20'
                }`}
              >
                {r.is_correct ? (
                  <Check className="h-5 w-5 shrink-0 text-brand-navy" />
                ) : (
                  <X className="h-5 w-5 shrink-0 text-brand-red" />
                )}
                <span className="flex-1 text-sm font-bold text-slate-700 dark:text-slate-300 truncate">
                  Q{idx + 1}
                </span>
                {!r.skipped && (
                  <span className="text-xs font-extrabold text-slate-400">
                    {r.time_spent.toFixed(1)}s
                    {r.is_correct && (
                      <span className="ml-1 text-brand-amber-dark">{getTimeBonusLabel(r.time_spent)}</span>
                    )}
                  </span>
                )}
                {r.skipped && (
                  <span className="text-xs font-extrabold text-brand-red">Timed out</span>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-center pt-4">
          <Button onClick={startGame} variant="secondary" size="md">
            <RotateCcw className="h-4 w-4" />
            Play Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Timer Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-extrabold">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Timer className={`h-5 w-5 ${timePercent <= 20 ? 'text-brand-red animate-pulse' : ''}`} />
            <span className={timePercent <= 20 ? 'text-brand-red' : ''}>
              {Math.ceil(timeLeft)}s
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span>{currentIndex + 1} / {totalQuestions}</span>
            <Zap className="h-4 w-4 text-brand-amber-dark" />
            <span className="text-brand-amber-dark font-black">{totalScore}</span>
          </div>
        </div>
        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <motion.div
            className={`h-full rounded-full ${getTimerColor()} ${
              getTimerPulse() ? 'animate-pulse' : ''
            }`}
            style={{ width: `${timePercent}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        {currentQuestion && (
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-center mb-4">
              <p className="text-xl font-black text-slate-800 dark:text-slate-100">
                {currentQuestion.prompt}
              </p>
            </div>

            <MultipleChoiceGame
              question={currentQuestion}
              value={selectedAnswer}
              onChange={handleAnswerSelect}
              disabled={!!feedback}
              feedback={feedback}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Button */}
      <div className="pt-2">
        {!feedback ? (
          <Button
            fullWidth
            size="lg"
            disabled={!selectedAnswer}
            onClick={submitAnswer}
          >
            <Zap className="h-5 w-5" />
            Submit
          </Button>
        ) : (
          <Button
            fullWidth
            size="lg"
            variant={feedback.isCorrect ? 'primary' : 'danger'}
            onClick={nextQuestion}
          >
            {isComplete ? 'See Results' : 'Next Question'}
            <ChevronRight className="h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  );
}

function Button({ children, onClick, variant = 'primary', size = 'md', fullWidth, disabled, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();
  const variants = {
    primary: 'bg-brand-navy hover:bg-brand-navy-light text-white border-brand-navy-dark shadow-chunky-navy',
    secondary: 'bg-brand-teal hover:bg-cyan-400 text-white border-brand-teal-dark shadow-chunky-teal',
    accent: 'bg-brand-amber hover:bg-amber-400 text-slate-900 border-brand-amber-dark shadow-chunky-amber',
    danger: 'bg-brand-red hover:bg-red-400 text-white border-brand-red-dark shadow-chunky-red',
  };
  const sizes = {
    sm: 'px-3.5 py-2 text-sm rounded-xl',
    md: 'px-5 py-3 text-base rounded-2xl',
    lg: 'px-7 py-4 text-lg rounded-2xl',
  };

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={() => {
        sound.click();
        onClick?.();
      }}
      whileTap={!disabled && !reducedMotion ? { y: 3 } : undefined}
      className={[
        'inline-flex items-center justify-center gap-2 font-extrabold tracking-wide uppercase select-none',
        'transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40',
        'disabled:opacity-50 disabled:cursor-not-allowed border-b-4',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
    >
      {children}
    </motion.button>
  );
}

function Confetti({ active }) {
  // Re-use the design system's Confetti would be ideal, but we inline a simple version here
  // In production, import from '../../design'
  const reducedMotion = usePrefersReducedMotion();
  if (reducedMotion || !active) return null;

  const colors = ['#58CC02', '#1CB0F6', '#FFC800', '#FF9600', '#CE82FF', '#FF4B4B'];
  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <motion.span
          key={i}
          initial={{ y: -24, opacity: 1 }}
          animate={{ y: '105vh', opacity: 0, rotate: 360 }}
          transition={{
            duration: 1.8 + (i % 5) * 0.25,
            delay: (i % 8) * 0.05,
            ease: 'easeOut',
          }}
          style={{
            left: `${(i * 97) % 100}%`,
            backgroundColor: colors[i % colors.length],
            width: i % 3 === 0 ? 10 : 8,
            height: (i % 3 === 0 ? 10 : 8) * 1.4,
          }}
          className="absolute top-0 rounded-sm"
        />
      ))}
    </div>
  );
}

function ChevronRight({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}
