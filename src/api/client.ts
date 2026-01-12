const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }

  return (await res.json()) as T;
}

export type Idea = {
  id: string; // mongo id
  legacyId?: number;
  title: string;
  description: string;
  author: string;
  authorRole: string;
  votes: number;
  comments: number;
  status: string;
  tags: string[];
  category: string;
  submittedDate: string;
  priority: string;
  image: string;
};

export type Category = { name: string; count: number };

export type Comment = { id: string; ideaId: string; text: string; author: string; createdAt: string };

export const api = {
  health: () => request<{ ok: boolean }>(`/api/health`),

  bootstrap: (payload: unknown) =>
    request<{ ok: boolean; skipped?: boolean }>(`/api/bootstrap`, { method: 'POST', body: JSON.stringify(payload) }),

  getIdeas: () => request<Idea[]>(`/api/ideas`),
  getIdea: (id: string) => request<Idea>(`/api/ideas/${id}`),
  createIdea: (payload: Partial<Idea> & { title: string; description: string }) =>
    request<Idea>(`/api/ideas`, { method: 'POST', body: JSON.stringify(payload) }),
  voteIdea: (id: string) => request<{ id: string; votes: number }>(`/api/ideas/${id}/vote`, { method: 'POST' }),

  getComments: (ideaId: string) => request<Comment[]>(`/api/ideas/${ideaId}/comments`),
  addComment: (ideaId: string, payload: { text: string; author?: string }) =>
    request<Comment>(`/api/ideas/${ideaId}/comments`, { method: 'POST', body: JSON.stringify(payload) }),

  getCategories: () => request<Category[]>(`/api/categories`),

  getMe: () => request<any>(`/api/me`),

  getNotifications: () => request<any[]>(`/api/notifications`),
  markNotificationRead: (id: string) => request(`/api/notifications/${id}/read`, { method: 'POST' }),
};
