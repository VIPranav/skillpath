import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CircleHelp, Target } from 'lucide-react';
import { Badge, Button, Card, LoadingState, ProgressBar, useToast } from '../../design';
import { api } from '../../api';

const SUPPORTED_SKILLS = ['python', 'sql', 'react'];

function normalizeQuestion(question) {
  if (!question) return null;
  let options = question.options;
  if (typeof options === 'string') {
    try {
      options = JSON.parse(options);
    } catch {
      options = [];
    }
  }
  return {
    ...question,
    question_id: question.question_id ?? question.id,
    question_text: question.question_text ?? question.prompt ?? question.question ?? '',
    question_type: question.question_type ?? question.type ?? 'multiple_choice',
    options: Array.isArray(options) ? options : [],
  };
}

export function AssessmentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [skills, setSkills] = useState([]);
  const [topic, setTopic] = useState(searchParams.get('skill') || '');
  const [assessmentId, setAssessmentId] = useState('');
  const [mockQuestions, setMockQuestions] = useState(null);
  const [question, setQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const [assessmentComplete, setAssessmentComplete] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadSkills() {
      try {
        const profileSkills = await api.getSkills();
        const availableSkills = profileSkills || [];
        setSkills(availableSkills);
        setTopic((current) => {
          if (current) return current;
          const seededSkill = availableSkills.find((skill) => SUPPORTED_SKILLS.includes(skill.name.toLowerCase()));
          return seededSkill?.name || availableSkills[0]?.name || 'Python';
        });
      } catch {
        setTopic((current) => current || 'Python');
      } finally {
        setLoadingProfile(false);
      }
    }
    loadSkills();
  }, []);

  const startAssessment = async () => {
    setStarting(true);
    setError('');
    try {
      const result = await api.startAssessment({ topic, total_questions: 5, difficulty: 2 });
      setAssessmentId(result.assessment_id);
      setTotalQuestions(result.total_questions || result.questions?.length || 0);
      if (Array.isArray(result.questions)) {
        setMockQuestions(result.questions.map(normalizeQuestion));
        setQuestion(normalizeQuestion(result.questions[0]));
        setTotalQuestions(result.questions.length);
        setQuestionNumber(1);
      } else {
        setMockQuestions(null);
        setQuestion(normalizeQuestion(result.question));
        setQuestionNumber(result.question_number || 1);
      }
      setAnswer('');
      setFeedback(null);
      setPendingQuestion(null);
      setAssessmentComplete(false);
    } catch (requestError) {
      setError(requestError.message || 'Could not start this assessment.');
    } finally {
      setStarting(false);
    }
  };

  const finishAssessment = async () => {
    setFinalizing(true);
    setError('');
    try {
      await api.getAssessmentResult(assessmentId);
      await api.regenerateRoadmap();
      toast.success(`${topic} skill level saved. Your roadmap is ready.`);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Assessment saved, but roadmap generation failed.');
      setFinalizing(false);
    }
  };

  const submitAnswer = async () => {
    if (!question || !String(answer).trim() || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await api.answerAssessment({
        assessment_id: assessmentId,
        question_id: question.question_id,
        user_answer: Array.isArray(answer) ? JSON.stringify(answer) : String(answer),
      });
      const correct = result.correct ?? result.is_correct ?? false;
      setFeedback({ correct, explanation: result.explanation || '' });
      setAssessmentComplete(Boolean(result.assessment_complete));
      if (result.next_question) setPendingQuestion(normalizeQuestion(result.next_question));
    } catch (requestError) {
      setError(requestError.message || 'Could not submit your answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const continueAssessment = async () => {
    if (assessmentComplete) {
      await finishAssessment();
      return;
    }
    if (mockQuestions) {
      const nextQuestion = mockQuestions[questionNumber];
      if (!nextQuestion) {
        await finishAssessment();
        return;
      }
      setQuestion(nextQuestion);
    } else if (pendingQuestion) {
      setQuestion(pendingQuestion);
    } else {
      await finishAssessment();
      return;
    }
    setQuestionNumber((current) => current + 1);
    setAnswer('');
    setFeedback(null);
    setPendingQuestion(null);
  };

  if (loadingProfile) return <LoadingState message="Preparing your skill check..." />;

  const options = question?.options || [];
  const optionLabels = options.map((option) => typeof option === 'string' ? option : option?.text || option?.label || String(option));
  const progress = totalQuestions ? Math.min((questionNumber / totalQuestions) * 100, 100) : 0;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-8 text-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 sm:px-6">
      <main className="mx-auto w-full max-w-2xl">
        <header className="mb-7">
          <Badge variant="info">Skill assessment</Badge>
          <h1 className="mt-3 text-2xl font-semibold text-zinc-900 dark:text-zinc-50 sm:text-3xl">Measure your starting point</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">A short check calibrates your skill profile so the roadmap focuses on what you need next.</p>
        </header>

        {!question ? (
          <Card className="p-5 sm:p-6">
            <label htmlFor="assessment-topic" className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Choose a skill to assess</label>
            <select id="assessment-topic" value={topic} onChange={(event) => setTopic(event.target.value)} className="field">
              {[...new Map([...skills.map((skill) => skill.name), 'Python', 'SQL', 'React'].map((name) => [name.toLowerCase(), name])).values()].map((skill) => (
                <option key={skill} value={skill}>{skill}</option>
              ))}
            </select>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Your assessment result will update this skill and inform your roadmap.</p>
            {error && <p role="alert" className="mt-4 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
            <Button className="mt-5" size="lg" loading={starting} onClick={startAssessment}>
              <Target className="h-4 w-4" />
              Start skill check
            </Button>
          </Card>
        ) : (
          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{topic}</p>
                <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">Question {questionNumber} of {totalQuestions}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"><CircleHelp className="h-5 w-5" /></span>
            </div>
            <ProgressBar value={progress} className="mb-6" />
            <h2 className="text-lg font-semibold leading-7 text-zinc-900 dark:text-zinc-50">{question.question_text}</h2>

            {optionLabels.length ? (
              <div className="mt-5 grid gap-2">
                {optionLabels.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setAnswer(option)}
                    className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${answer === option ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100' : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              <input
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && !feedback && submitAnswer()}
                placeholder="Type your answer"
                className="field mt-5"
              />
            )}

            {feedback && (
              <div className={`mt-5 rounded-lg border p-3 text-sm ${feedback.correct ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200' : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200'}`}>
                <p className="font-medium">{feedback.correct ? 'Correct' : 'Keep practicing'}</p>
                {feedback.explanation && <p className="mt-1">{feedback.explanation}</p>}
              </div>
            )}
            {error && <p role="alert" className="mt-4 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
            <div className="mt-6 flex justify-end">
              {!feedback ? (
                <Button size="lg" loading={submitting} disabled={!String(answer).trim()} onClick={submitAnswer}>Check answer</Button>
              ) : (
                <Button size="lg" loading={finalizing} onClick={continueAssessment}>
                  {finalizing ? 'Building your personalized roadmap...' : assessmentComplete ? 'Build my roadmap' : 'Continue'}
                  {!assessmentComplete && <ArrowRight className="h-4 w-4" />}
                </Button>
              )}
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
