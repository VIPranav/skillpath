import { auth } from '../auth/neon';
import { mockApi } from './mock';
import { streamSSE } from './sse';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 30000;
const AI_REQUEST_TIMEOUT_MS = 120000;

export const USE_MOCK = import.meta.env.USE_MOCK === 'true';

function normalizeGamification(data) {
  const progress = data?.daily_goal_progress;
  const goal = Number(progress?.goal);
  const activitiesToday = Number(progress?.activities_today);
  const rawPercent = typeof progress === 'number'
    ? progress
    : goal > 0
      ? (activitiesToday / goal) * 100
      : progress?.completed ? 100 : 0;

  return {
    ...data,
    daily_goal_percent: Number.isFinite(rawPercent) ? Math.min(100, Math.max(0, rawPercent)) : 0,
  };
}

async function getAuthToken() {
  if (!auth) return null;
  // Neon Auth issues a short-lived JWT for authenticated API calls.
  if (typeof auth.getJWTToken === 'function') {
    const jwt = await auth.getJWTToken().catch(() => null);
    if (jwt) return jwt;
  }
  const { data } = await auth.getSession().catch(() => ({ data: null }));
  return data?.session?.access_token || data?.session?.token || null;
}

async function request(path, { method = 'GET', body, headers = {}, isFormData = false, timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new Error(`The request timed out after ${Math.ceil(timeoutMs / 1000)} seconds. Please retry.`));
    }, timeoutMs);
  });

  try {
    const token = await Promise.race([getAuthToken(), timeout]);
    const reqHeaders = { ...headers };
    if (token) reqHeaders.Authorization = `Bearer ${token}`;
    if (!isFormData && body !== undefined) {
      reqHeaders['Content-Type'] = 'application/json';
    }

    const url = path.startsWith('/health') ? `${API_BASE}${path}` : `${API_BASE}/api${path}`;
    const response = await Promise.race([fetch(url, {
      method,
      headers: reqHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal: controller.signal,
    }), timeout]);

    if (!response.ok) {
      let detail = `Request failed (${response.status})`;
      try {
        const errJson = await response.json();
        detail = errJson.detail || errJson.message || detail;
      } catch {
        // ignore parse error
      }
      throw new Error(detail);
    }

    if (response.status === 204) return null;
    return await Promise.race([response.json(), timeout]);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(`The request timed out after ${Math.ceil(timeoutMs / 1000)} seconds. Please retry.`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  isMock: USE_MOCK,

  health() {
    return USE_MOCK ? mockApi.health() : request('/health');
  },

  getMe() {
    return USE_MOCK ? mockApi.getMe() : request('/me');
  },

  updateProfile(data) {
    return USE_MOCK ? mockApi.updateProfile(data) : request('/me/profile', { method: 'PUT', body: data });
  },

  setGoal({ target_role, goal_role, company, goal_company }) {
    const roleVal = target_role || goal_role;
    const compVal = company ?? goal_company ?? null;
    if (USE_MOCK) return mockApi.setGoal({ target_role: roleVal, company: compVal });
    return request('/me/goal', {
      method: 'POST',
      body: { target_role: roleVal, goal_role: roleVal, company: compVal, goal_company: compVal },
    });
  },

  uploadResume(file) {
    if (USE_MOCK) return mockApi.uploadResume(file);
    const fd = new FormData();
    fd.append('file', file);
    return request('/me/resume', { method: 'POST', body: fd, isFormData: true, timeoutMs: AI_REQUEST_TIMEOUT_MS });
  },

  getSkills() {
    return USE_MOCK ? mockApi.getSkills() : request('/me/skills');
  },

  addSkill(skill) {
    return USE_MOCK ? mockApi.addSkill(skill) : request('/me/skills', { method: 'POST', body: skill });
  },

  getCertifications() {
    return USE_MOCK ? mockApi.getCertifications() : request('/me/certifications');
  },

  addCertification(cert) {
    return USE_MOCK ? mockApi.addCertification(cert) : request('/me/certifications', { method: 'POST', body: cert });
  },

  getCatalog(params = {}) {
    if (USE_MOCK) return mockApi.getCatalog(params);
    return request('/catalog').then((result) => {
      if (!Array.isArray(result)) return result?.items || [];

      const items = result.map((entry, index) => {
        const topic = String(entry.topic || '').toLowerCase();
        const skillName = entry.skill_name || entry.title || 'Learning path';
        const name = skillName.toLowerCase();
        let category = 'Engineering';
        if (/data|machine learning|\bai\b|sql/.test(name)) category = 'Data & AI';
        else if (/devops|cloud|infrastructure|docker|kubernetes/.test(name)) category = 'Infrastructure';
        else if (/design/.test(name)) category = 'Design';
        else if (/product/.test(name)) category = 'Product';
        else if (/manager|management/.test(name)) category = 'Management';

        const difficulty = Number(entry.difficulty) || 3;
        const difficultyLabel = difficulty <= 2 ? 'Beginner' : difficulty === 3 ? 'Intermediate' : difficulty === 4 ? 'Advanced' : 'Expert';
        const minutes = Number(entry.estimated_minutes) || 0;
        return {
          ...entry,
          id: `${topic}:${name}:${difficulty}:${index}`,
          type: topic.includes('career') ? 'career' : 'skill',
          target_role: topic.includes('career') ? skillName : undefined,
          title: topic.includes('career') ? skillName : (entry.title || skillName),
          description: topic.includes('career') ? `Career path toward ${skillName}.` : `Build your ${skillName} skills with guided lessons and practice.`,
          category,
          skills: topic.includes('career') ? [] : [skillName],
          difficulty: difficultyLabel,
          estimated_hours: minutes ? Math.max(1, Math.round(minutes / 60)) : undefined,
        };
      });

      const query = String(params.q || '').trim().toLowerCase();
      return items.filter((item) =>
        (params.type === undefined || params.type === 'all' || item.type === params.type)
        && (params.category === undefined || params.category === 'All' || item.category === params.category)
        && (!query || `${item.title} ${item.description} ${item.skills.join(' ')}`.toLowerCase().includes(query))
      );
    });
  },

  getCatalogItem(id) {
    return USE_MOCK ? mockApi.getCatalogItem(id) : request(`/catalog/${encodeURIComponent(id)}`);
  },

  startAssessment(payload) {
    return USE_MOCK ? mockApi.startAssessment(payload) : request('/assessment/start', { method: 'POST', body: payload, timeoutMs: AI_REQUEST_TIMEOUT_MS });
  },

  answerAssessment(payload) {
    return USE_MOCK
      ? mockApi.answerAssessment({ ...payload, answer: payload.answer ?? payload.user_answer })
      : request('/assessment/answer', { method: 'POST', body: payload });
  },

  getAssessmentResult(id) {
    return USE_MOCK ? mockApi.getAssessmentResult(id) : request(`/assessment/${encodeURIComponent(id)}/result`);
  },

  getNextLesson(skill = '') {
    if (USE_MOCK) return mockApi.getNextLesson(skill);
    const qs = skill ? `?skill=${encodeURIComponent(skill)}` : '';
    return request(`/learning/lessons/next${qs}`, { timeoutMs: AI_REQUEST_TIMEOUT_MS }).then((result) => {
      if (!result?.lesson) return { ...result, questions: [] };

      const lesson = result.lesson;
      const practiceItems = Array.isArray(lesson.practice_items) ? lesson.practice_items : [];
      const questions = practiceItems.map((item, index) => {
        const practiceItem = typeof item === 'string' ? { question: item, type: 'exercise' } : item || {};
        const prompt = practiceItem.question || practiceItem.question_text || practiceItem.query || practiceItem.instruction;
        let options = practiceItem.options || [];
        if (typeof options === 'string') {
          try {
            options = JSON.parse(options);
          } catch {
            options = [];
          }
        }
        if (practiceItem.type === 'quiz' || practiceItem.type === 'multiple_choice') {
          return {
            id: `${lesson.id || lesson.skill_name}-${index}`,
            type: 'multiple_choice',
            prompt,
            options: Array.isArray(options) ? options : [],
            correct_answer: practiceItem.answer ?? practiceItem.correct_answer,
            explanation: practiceItem.explanation || '',
          };
        }
        return {
          id: `${lesson.id || lesson.skill_name}-${index}`,
          type: 'exercise',
          prompt,
          hint: practiceItem.hint || '',
          correct_answer: 'completed',
        };
      }).filter((item) => item.prompt);

      return {
        ...lesson,
        lesson_id: lesson.id,
        skill: lesson.skill_name,
        xp_reward: lesson.xp_reward || 60,
        questions,
        recommendation: result.reasoning,
        recommended_skills: result.recommended_skills || [],
      };
    });
  },

  submitGame(payload) {
    if (USE_MOCK) return mockApi.submitGame(payload);
    return request('/learning/games/submit', {
      method: 'POST',
      body: { ...payload, game_type: payload.game_type === 'lesson' ? 'quiz' : payload.game_type },
    }).then((result) => ({
      ...result,
      streak: result.current_streak ?? 0,
      hearts: result.hearts_remaining,
    }));
  },

  getRoadmap() {
    return USE_MOCK ? mockApi.getRoadmap() : request('/roadmap');
  },

  regenerateRoadmap() {
    return USE_MOCK ? mockApi.regenerateRoadmap() : request('/roadmap/regenerate', { method: 'POST', timeoutMs: AI_REQUEST_TIMEOUT_MS });
  },

  updateRoadmapStepTasks(stepId, tasks) {
    return USE_MOCK
      ? mockApi.updateRoadmapStepTasks(stepId, tasks)
      : request(`/roadmap/steps/${encodeURIComponent(stepId)}/tasks`, { method: 'PATCH', body: { tasks } });
  },

  researchJob(payload) {
    return USE_MOCK ? mockApi.researchJob(payload) : request('/jobs/research', { method: 'POST', body: payload, timeoutMs: AI_REQUEST_TIMEOUT_MS });
  },

  getMatch({ role = '', company = '' } = {}) {
    if (USE_MOCK) return mockApi.getMatch({ role, company });
    const qs = new URLSearchParams({ role, company }).toString();
    return request(`/match?${qs}`);
  },

  async streamMentorChat(payload, callbacks) {
    if (USE_MOCK) return mockApi.streamMentorChat(payload, callbacks);
    const token = await getAuthToken();
    return streamSSE(`${API_BASE}/api/mentor/chat`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: payload,
      ...callbacks,
    });
  },

  getMentorHistory() {
    return USE_MOCK ? mockApi.getMentorHistory() : request('/mentor/history');
  },

  startInterview(payload) {
    return USE_MOCK ? mockApi.startInterview(payload) : request('/interview/start', { method: 'POST', body: payload, timeoutMs: AI_REQUEST_TIMEOUT_MS });
  },

  answerInterview(payload) {
    return USE_MOCK ? mockApi.answerInterview(payload) : request('/interview/answer', { method: 'POST', body: payload, timeoutMs: AI_REQUEST_TIMEOUT_MS });
  },

  getAgentLog(params = {}) {
    if (USE_MOCK) return mockApi.getAgentLog(params);
    const qs = new URLSearchParams(params).toString();
    return request(`/agent-log${qs ? `?${qs}` : ''}`);
  },

  getGamification() {
    const result = USE_MOCK ? mockApi.getGamification() : request('/gamification');
    return Promise.resolve(result).then(normalizeGamification);
  },

  getNotifications() {
    return USE_MOCK ? mockApi.getNotifications() : request('/notifications');
  },

  markNotificationRead(id) {
    return USE_MOCK
      ? mockApi.markNotificationRead(id)
      : request(`/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
  },

  getPublicProfile(slug) {
    return USE_MOCK ? mockApi.getPublicProfile(slug) : request(`/public/profile/${encodeURIComponent(slug)}`);
  },
};
