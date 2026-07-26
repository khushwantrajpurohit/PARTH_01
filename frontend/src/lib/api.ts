const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('eduos_token');
}

function setToken(token: string): void {
  localStorage.setItem('eduos_token', token);
}

function clearToken(): void {
  localStorage.removeItem('eduos_token');
}

const MOCK_PREFIX = 'eduos_mock_';

function getMockUser() {
  const raw = localStorage.getItem(MOCK_PREFIX + 'user');
  return raw ? JSON.parse(raw) : null;
}

const MOCK_RESPONSES: Record<string, (data?: unknown) => unknown> = {
  'POST /auth/login': (data: any) => {
    const user = {
      id: 'mock_' + Date.now(),
      name: data.email.split('@')[0],
      email: data.email,
      onboarding_complete: false,
      streak_count: 0,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(MOCK_PREFIX + 'user', JSON.stringify(user));
    return { access_token: 'mock_token_' + Date.now(), user };
  },
  'POST /auth/signup': (data: any) => {
    const user = {
      id: 'mock_' + Date.now(),
      name: data.name,
      email: data.email,
      onboarding_complete: false,
      streak_count: 0,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(MOCK_PREFIX + 'user', JSON.stringify(user));
    return { access_token: 'mock_token_' + Date.now(), user };
  },
  'GET /auth/me': () => {
    return getMockUser() ?? { id: '', name: '', email: '', onboarding_complete: false, streak_count: 0, created_at: '' };
  },
  'POST /onboarding': (data: any) => {
    const user = getMockUser();
    if (user) {
      user.onboarding_complete = true;
      localStorage.setItem(MOCK_PREFIX + 'user', JSON.stringify(user));
    }
    return { success: true, message: 'Onboarding complete' };
  },
  'GET /dashboard': () => ({
    message: 'Welcome to Parth!',
    stats: { total_study_hours: 0, total_quizzes: 0, streak: 0 },
  }),
  'GET /diagnostic/questions': () => ({
    questions: [
      { id: 'q1', question: 'Which of the following is a vector quantity?', options: ['Speed', 'Velocity', 'Distance', 'Time'], subject: 'Physics', topic: 'Kinematics' },
      { id: 'q2', question: 'What is the chemical formula of water?', options: ['H2O', 'CO2', 'NaCl', 'HCl'], subject: 'Chemistry', topic: 'Basic Concepts' },
      { id: 'q3', question: 'What is the value of sin(90°)?', options: ['0', '1', '-1', '0.5'], subject: 'Mathematics', topic: 'Trigonometry' },
    ],
  }),
  'POST /diagnostic/submit': () => ({
    score: 2,
    total: 3,
    percentage: 66.67,
    subject_breakdown: [
      { subject: 'Physics', score: 1, total: 1 },
      { subject: 'Chemistry', score: 0, total: 1 },
      { subject: 'Mathematics', score: 1, total: 1 },
    ],
  }),
};

async function request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { skipAuth, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((fetchOptions.headers as Record<string, string>) || {}),
  };

  if (!skipAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...fetchOptions,
      headers,
    });
  } catch {
    // Mock data is only for an unavailable development server.  Do not hide
    // HTTP errors (especially auth/CORS failures) with a fake local session.
    const method = options.method || 'GET';
    const key = `${method} ${endpoint}`;
    const mock = MOCK_RESPONSES[key];
    if (mock) {
      return mock(fetchOptions.body ? JSON.parse(fetchOptions.body as string) : undefined) as T;
    }
    throw new Error('Unable to reach the API server');
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      clearToken();
    }
    const body = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(body.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  getToken,
  setToken,
  clearToken,

  get: <T>(endpoint: string, options?: FetchOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body: data ? JSON.stringify(data) : undefined }),

  put: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    request<T>(endpoint, { ...options, method: 'PUT', body: data ? JSON.stringify(data) : undefined }),
};

export { clearToken };
