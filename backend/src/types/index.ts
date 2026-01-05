export interface Project {
  id: string;
  name: string;
  description: string;
}

export interface Cluster {
  id: string;
  projectId: string;
  name: string;
  region: string;
  version: string;
  nodeCount: number;
  status: 'running' | 'pending' | 'error';
  labels?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  email: string;
  password: string;
  role: string;
  name: string;
}

export interface Region {
  id: string;
  name: string;
  code: string;
}

export interface Version {
  version: string;
  isDefault: boolean;
  supportStatus: string;
}

export interface Database {
  projects: Project[];
  clusters: Cluster[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    email: string;
    name: string;
    role: string;
  };
}

export interface CreateClusterRequest {
  name: string;
  region: string;
  version: string;
  nodeCount: number;
  labels?: Record<string, string>;
}

export interface UpdateClusterRequest {
  version?: string;
  nodeCount?: number;
  labels?: Record<string, string>;
  status?: 'running' | 'pending' | 'error';
}


