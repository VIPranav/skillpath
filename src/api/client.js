import { supabase } from '../auth/supabase';
import { mockApi } from './mock';
import { streamSSE } from './sse';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

export const USE_MOCK = import.meta.env.USE_MOCK === 'true';

async function getAuthToken() {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.access_token) return data.session.access_token;
  }
  return null;
}

async function request(path, { method = 'GET', body, headers = {}, isFormData = false } = {}) {
  const token = await getAuthToken();
  const reqHeaders = { ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const url = path.startsWith('/health') ? `${API_BASE}${path}` : `${API_BASE}/api${path}`;
  const response = await fetch(url, {
    method,
    headers: reqHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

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
  return response.json();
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
    return request('/me/resume', { method: 'POST', body: fd, isFormData: true });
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
    const qs = new URLSearchParams(params).toString();
    return request(`/catalog${qs ? `?${qs}` : ''}`);
  },

  getCatalogItem(id) {
    return USE_MOCK ? mockApi.getCatalogItem(id) : request(`/catalog/${encodeURIComponent(id)}`);
  },

  startAssessment(payload) {
    return USE_MOCK ? mockApi.startAssessment(payload) : request('/assessment/start', { method: 'POST', body: payload });
  },

  answerAssessment(payload) {
    return USE_MOCK ? mockApi.answerAssessment(payload) : request('/assessment/answer', { method: 'POST', body: payload });
  },

  getAssessmentResult(id) {
    return USE_MOCK ? mockApi.getAssessmentResult(id) : request(`/assessment/${encodeURIComponent(id)}/result`);
  },

  getNextLesson(skill = '') {
    if (USE_MOCK) return mockApi.getNextLesson(skill);
    const qs = skill ? `?skill=${encodeURIComponent(skill)}` : '';
    return request(`/lessons/next${qs}`);
  },

  submitGame(payload) {
    return USE_MOCK ? mockApi.submitGame(payload) : request('/games/submit', { method: 'POST', body: payload });
  },

  getRoadmap() {
    return USE_MOCK ? mockApi.getRoadmap() : request('/roadmap');
  },

  regenerateRoadmap() {
    return USE_MOCK ? mockApi.regenerateRoadmap() : request('/roadmap/regenerate', { method: 'POST' });
  },

  updateRoadmapStepTasks(stepId, tasks) {
    return USE_MOCK
      ? mockApi.updateRoadmapStepTasks(stepId, tasks)
      : request(`/roadmap/steps/${encodeURIComponent(stepId)}/tasks`, { method: 'PATCH', body: { tasks } });
  },

  researchJob(payload) {
    return USE_MOCK ? mockApi.researchJob(payload) : request('/jobs/research', { method: 'POST', body: payload });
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
    return USE_MOCK ? mockApi.startInterview(payload) : request('/interview/start', { method: 'POST', body: payload });
  },

  answerInterview(payload) {
    return USE_MOCK ? mockApi.answerInterview(payload) : request('/interview/answer', { method: 'POST', body: payload });
  },

  getAgentLog(params = {}) {
    if (USE_MOCK) return mockApi.getAgentLog(params);
    const qs = new URLSearchParams(params).toString();
    return request(`/agent-log${qs ? `?${qs}` : ''}`);
  },

  getGamification() {
    return USE_MOCK ? mockApi.getGamification() : request('/gamification');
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
