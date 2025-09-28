import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MEMBER';
  tenantId: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tenantId: string;
  userId: string;
  user?: User;
}

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  plan: 'FREE' | 'PRO';
  noteLimit: number | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CreateNoteData {
  title: string;
  content: string;
}

export interface UpdateNoteData {
  title: string;
  content: string;
}

export const authAPI = {
  login: async (credentials: LoginCredentials) => {
    const response = await api.post('/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/logout');
    return response.data;
  },
  
  // check current session
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const notesAPI = {
  getAllNotes: async () => {
    const response = await api.get('/notes');
    return response.data;
  },
  
  getNote: async (id: string) => {
    const response = await api.get(`/notes/${id}`);
    return response.data;
  },
  
  createNote: async (data: CreateNoteData) => {
    const response = await api.post('/notes', data);
    return response.data;
  },
  
  updateNote: async (id: string, data: UpdateNoteData) => {
    const response = await api.put(`/notes/${id}`, data);
    return response.data;
  },
  
  deleteNote: async (id: string) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },
};

export const tenantAPI = {
  upgradeTenant: async (slug: string) => {
    const response = await api.post(`/tenants/${slug}/upgrade`);
    return response.data;
  },
};

export default api;
