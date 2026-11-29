/**
 * API client for SwarmOS backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const KEY_STORAGE = 'swarmos_project_key';
const SESSION_STORAGE = 'swarmos_session_token';

export interface TraceEvent {
  id: string;
  trace_id: string;
  timestamp: string;
  event_type: string;
  agent: string | null;
  data: Record<string, any>;
  parent_event_id: string | null;
}

export interface ValidationResult {
  id: string;
  trace_id: string;
  validation_type: string;
  passed: boolean;
  message: string;
  details: Record<string, any>;
  timestamp: string;
}

export interface Trace {
  id: string;
  test_id: string | null;
  workflow_id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
  input_data: Record<string, any>;
  output_data: Record<string, any> | null;
  metadata: Record<string, any>;
  events?: TraceEvent[];
  validation_results?: ValidationResult[];
}

export interface Project {
  id: string;
  name: string;
  api_key?: string;
  created_at?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResult {
  token: string;
  user: User;
}

export class ProjectKeyError extends Error {
  constructor(message = 'Project key was rejected') {
    super(message);
    this.name = 'ProjectKeyError';
  }
}

export function getProjectKey(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEY_STORAGE);
}

export function setProjectKey(key: string) {
  localStorage.setItem(KEY_STORAGE, key);
}

export function clearProjectKey() {
  localStorage.removeItem(KEY_STORAGE);
}

export function getSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(SESSION_STORAGE);
}

export function setSessionToken(token: string) {
  localStorage.setItem(SESSION_STORAGE, token);
}

export function clearSessionToken() {
  localStorage.removeItem(SESSION_STORAGE);
}

export function hasAccountSession(): boolean {
  return Boolean(getSessionToken());
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  const session = getSessionToken();
  const key = session ? null : getProjectKey();
  const credential = session || key;
  if (credential) headers.set('Authorization', `Bearer ${credential}`);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (response.status === 401) {
    if (session) clearSessionToken();
    else clearProjectKey();
    throw new ProjectKeyError(session ? 'Account session expired' : 'Project key was rejected');
  }
  return response;
}

async function authRequest(path: string, body: Record<string, string>): Promise<AuthResult> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || 'Could not reach SwarmOS');
  }
  const result = (await response.json()) as AuthResult;
  setSessionToken(result.token);
  return result;
}

async function accountRequest(path: string, init?: RequestInit): Promise<Response> {
  const token = getSessionToken();
  const headers = new Headers(init?.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (response.status === 401) {
    clearSessionToken();
    throw new ProjectKeyError('Account session expired');
  }
  return response;
}

export const api = {
  async signup(name: string, email: string, password: string): Promise<AuthResult> {
    return authRequest('/auth/signup', { name, email, password });
  },

  async login(email: string, password: string): Promise<AuthResult> {
    return authRequest('/auth/login', { email, password });
  },

  async me(): Promise<User> {
    const response = await accountRequest('/auth/me');
    if (!response.ok) throw new Error('Account session expired');
    return response.json();
  },

  async logout(): Promise<void> {
    try {
      await accountRequest('/auth/logout', { method: 'POST' });
    } finally {
      clearSessionToken();
    }
  },

  async listAccountProjects(): Promise<Project[]> {
    const response = await accountRequest('/account/projects');
    if (!response.ok) throw new Error('Failed to load projects');
    return response.json();
  },

  async createAccountProject(name: string): Promise<Project> {
    const response = await accountRequest('/account/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.detail || 'Failed to create project');
    }
    return response.json();
  },

  async rotateProjectKey(projectId: string): Promise<Project> {
    const response = await accountRequest(`/account/projects/${projectId}/rotate-key`, {
      method: 'POST',
    });
    if (!response.ok) throw new Error('Failed to create a new project key');
    return response.json();
  },

  async claimProject(apiKey: string): Promise<Project> {
    const response = await accountRequest('/account/projects/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.detail || 'Failed to link project');
    }
    return response.json();
  },

  async confirmProjectKey(key: string): Promise<Project> {
    const response = await fetch(`${API_BASE_URL}/projects/current`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!response.ok) throw new Error('That project key was not recognized');
    return response.json();
  },

  async listTraces(params?: {
    workflow_id?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<Trace[]> {
    const query = new URLSearchParams();
    if (params?.workflow_id) query.set('workflow_id', params.workflow_id);
    if (params?.status) query.set('status', params.status);
    if (params?.limit) query.set('limit', params.limit.toString());
    if (params?.offset) query.set('offset', params.offset.toString());

    const response = await request(`/traces?${query}`);
    if (!response.ok) throw new Error('Failed to fetch traces');
    return response.json();
  },

  async getTrace(id: string): Promise<Trace> {
    const response = await request(`/traces/${id}`);
    if (!response.ok) throw new Error('Failed to fetch trace');
    return response.json();
  },

  async deleteTrace(id: string): Promise<void> {
    const response = await request(`/traces/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete trace');
  },

  async importLangSmith(apiKey: string, url: string): Promise<Trace> {
    const response = await request('/langsmith/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey, url }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.detail || 'Could not read that LangSmith trace');
    }
    return response.json();
  },

  async health(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error('Backend unhealthy');
    return response.json();
  },
};
