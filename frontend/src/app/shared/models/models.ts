export interface AuthResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  token: string;
  message: string;
  createdAt: string;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  language: string;
  visibility: string;
  starsCount: number;
  forksCount: number;
  contributorsCount: number;
  parentProjectId: number | null;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMetrics {
  totalProjects: number;
  publicProjects: number;
  totalStarsReceived: number;
}

export interface CodeFile {
  id: number;
  name: string;
  content: string | null;
  projectId: number;
  parentFolderId: number | null;
  isFolder: boolean;
  createdAt: string;
  updatedAt: string;
  createdByUserId: number;
  children?: CodeFile[];
}

export interface ExecutionJob {
  id: number;
  code: string;
  language: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  output: string | null;
  errorOutput: string | null;
  userId: number;
  projectId: number;
  createdAt: string;
  executedAt: string | null;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  userId: number;
}

export interface Snapshot {
  id: number;
  fileId: number;
  content: string;
  timestamp: string;
  createdByUserId: number;
  message: string;
}

export interface CollaborationSession {
  sessionId: string;
  fileId: number;
  projectId: number;
  ownerId: number;
  createdAt: string;
  participants: number[];
}
