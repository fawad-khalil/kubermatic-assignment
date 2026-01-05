import axios, { AxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import type {
  Project,
  Cluster,
  Region,
  Version,
  LoginRequest,
  LoginResponse,
  CreateClusterRequest,
  UpdateClusterRequest
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  }
};

export const projectsApi = {
  getAll: async (): Promise<Project[]> => {
    const response = await api.get<Project[]>('/projects');
    return response.data;
  }
};

export const clustersApi = {
  getByProject: async (projectId: string): Promise<Cluster[]> => {
    const response = await api.get<Cluster[]>(`/projects/${projectId}/clusters`);
    return response.data;
  },
  getById: async (projectId: string, clusterId: string): Promise<Cluster> => {
    const response = await api.get<Cluster>(`/projects/${projectId}/clusters/${clusterId}`);
    return response.data;
  },
  create: async (projectId: string, data: CreateClusterRequest): Promise<Cluster> => {
    const response = await api.post<Cluster>(`/projects/${projectId}/clusters`, data);
    return response.data;
  },
  update: async (projectId: string, clusterId: string, data: UpdateClusterRequest): Promise<Cluster> => {
    const response = await api.put<Cluster>(`/projects/${projectId}/clusters/${clusterId}`, data);
    return response.data;
  },
  delete: async (projectId: string, clusterId: string): Promise<void> => {
    await api.delete(`/projects/${projectId}/clusters/${clusterId}`);
  }
};

export const metadataApi = {
  getRegions: async (): Promise<Region[]> => {
    const response = await api.get<Region[]>('/regions');
    return response.data;
  },
  getVersions: async (): Promise<Version[]> => {
    const response = await api.get<Version[]>('/versions');
    return response.data;
  }
};

export default api;


