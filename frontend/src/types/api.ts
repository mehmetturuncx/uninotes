export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface AuthUser {
  id: string;
  email: string;
  isAdmin?: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
  message?: string;
}

export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  url: string | null;
  hash?: string;
  size?: number;
  mimeType: string;
  textContent?: string | null;
  summary?: string | null;
  status: DocumentStatus;
  userId?: string;
  folderId?: string | null;
  isLocked?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SummaryResponse {
  summary: string;
  cached: boolean;
}

export interface InviteCodeItem {
  id: string;
  code: string;
  isUsed: boolean;
  usedById: string | null;
  createdAt: string;
  updatedAt?: string;
}
