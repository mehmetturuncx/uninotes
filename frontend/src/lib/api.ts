import type {
  AuthResponse,
  AuthUser,
  DocumentItem,
  FolderItem,
  InviteCodeItem,
  SummaryResponse,
} from '../types/api';

const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

const TOKEN_KEY = 'uninotes_jwt_token';
const USER_KEY = 'uninotes_auth_user';

export class ApiClientError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const MESSAGE_MAP: Record<string, string> = {
  'Your informations are not correct.': 'Girdiğiniz e-posta veya şifre formatı geçersiz (şifre en az 6 karakter olmalıdır).',
  'Invalid or used invitation code.': 'Davet kodu geçersiz veya daha önce kullanılmış.',
  'This email is already used.': 'Bu e-posta adresiyle zaten kayıtlı bir hesap var.',
  'Incorrect email or password!': 'E-posta veya şifre hatalı.',
  'Unauthorized access, invalid format': 'Oturum bilgisi bulunamadı. Lütfen tekrar giriş yapın.',
  'Invalid token': 'Oturum süreniz (1 saat) doldu. Lütfen tekrar giriş yapın.',
  'Forbidden: Admin access required.': 'Bu işlem için yönetici yetkisi gerekiyor.',
  'File not found!': 'Yüklenecek dosya seçilmedi.',
  'Folder not found!': 'Seçilen klasör bulunamadı.',
  'Folder not found.': 'Klasör bulunamadı.',
  'Parent folder not found.': 'Üst klasör bulunamadı.',
  'Target parent folder not found!': 'Hedef üst klasör bulunamadı.',
  'Target folder not found.': 'Hedef klasör bulunamadı.',
  'Unsupported file type...': 'Desteklenmeyen dosya türü. Yalnızca PDF, JPG, PNG ve WebP yüklenebilir.',
  'This file already exists!': 'Bu ders notu (aynı SHA-256 içerik özetiyle) zaten arşivde mevcut.',
  'File size exceeds the 20MB limit.': 'Dosya boyutu 20 MB üst sınırını aşıyor.',
  'Search term is required!': 'Arama terimi boş bırakılamaz.',
  'Document not found!': 'Ders notu bulunamadı.',
  'You do not have permission to delete this file.': 'Bu dosyayı yalnızca yükleyen öğrenci veya yönetici silebilir.',
  'Document processing failed. Cannot summarize.': 'Bu belgenin OCR metin çıkarma işlemi başarısız olduğu için özetlenemiyor.',
  'Document is still processing. Please wait.': 'Belgenin metni hala arka planda okunuyor. Tamamlandığında özetleyebilirsiniz.',
  'Document has insufficient text to summarize.': 'Belgede özetlenecek kadar okunabilir metin bulunamadı (en az 20 karakter gerekir).',
  'Document text is too long to summarize.': 'Belge metni AI özetleme üst sınırını (100.000 karakter) aşıyor.',
  'Failed to generate summary.': 'Yapay zeka özeti üretilirken bir hata oluştu. Lütfen tekrar deneyin.',
  'Forbidden': 'Bu işlem için yetkiniz yok (belge kilitli veya başka bir kullanıcıya ait).',
  'Folder name is required and cannot be empty.': 'Klasör adı boş bırakılamaz.',
  'Invalid name.': 'Geçersiz klasör adı.',
  'Cannot move a folder into itself or its descendants.': 'Bir klasörü kendisinin veya kendi alt klasörlerinin içine taşıyamazsınız.',
  'Cannot delete folder containing locked documents.': 'Bu klasörün (veya alt klasörlerinin) içinde kilitli ders notları var; silinemez.',
  'Something went wrong.': 'Sunucuda beklenmeyen bir hata oluştu.',
  'Something went wrong!': 'Sunucuda beklenmeyen bir hata oluştu.',
};

export function translateApiError(rawMessage: string | undefined, status: number): string {
  if (!rawMessage) {
    if (status === 413) return 'Dosya boyutu 20 MB sınırını aşıyor.';
    if (status === 429) return 'Çok fazla istek gönderdiniz. Lütfen biraz bekleyip tekrar deneyin.';
    return 'İstek tamamlanamadı. Lütfen bağlantınızı kontrol edin.';
  }
  return MESSAGE_MAP[rawMessage] || rawMessage;
}

export function getStoredSession(): { token: string; user: AuthUser } | null {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;

  try {
    const parts = token.split('.');
    if (parts[1]) {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) {
        clearStoredSession();
        return null;
      }
    }
    const user = JSON.parse(rawUser) as AuthUser;
    return { token, user };
  } catch {
    clearStoredSession();
    return null;
  }
}

export function saveStoredSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function buildDocumentFileUrl(documentId: string, token: string): string {
  return `${API_BASE_URL}/documents/${encodeURIComponent(documentId)}/file?token=${encodeURIComponent(token)}`;
}

type ColdStartListener = (isWakingUp: boolean) => void;
let coldStartListeners: ColdStartListener[] = [];
let activeSlowRequests = 0;

export function onColdStartChange(listener: ColdStartListener): () => void {
  coldStartListeners.push(listener);
  return () => {
    coldStartListeners = coldStartListeners.filter((l) => l !== listener);
  };
}

function notifyColdStart(): void {
  const waking = activeSlowRequests > 0;
  coldStartListeners.forEach((l) => l(waking));
}

let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const session = getStoredSession();
  const headers = new Headers(options.headers || undefined);

  if (!options.skipAuth && session?.token) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let markedSlow = false;
  const slowTimer = window.setTimeout(() => {
    markedSlow = true;
    activeSlowRequests += 1;
    notifyColdStart();
  }, 3200);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });

    let data: any = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => null);
    }

    if (!response.ok) {
      if (response.status === 401 && !options.skipAuth) {
        clearStoredSession();
        unauthorizedHandler?.();
      }
      const message = translateApiError(data?.message, response.status);
      throw new ApiClientError(message, response.status);
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    throw new ApiClientError(
      'Sunucuya ulaşılamadı. Backend uyanıyor olabilir veya yerel sunucu kapalı olabilir.',
      0
    );
  } finally {
    window.clearTimeout(slowTimer);
    if (markedSlow) {
      activeSlowRequests = Math.max(0, activeSlowRequests - 1);
      notifyColdStart();
    }
  }
}

export const api = {
  login(email: string, password: string) {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
  },

  register(email: string, password: string, inviteCode: string) {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email, password, inviteCode: inviteCode.trim() }),
    });
  },

  getFolders() {
    return apiRequest<{ folders: FolderItem[] }>('/folders');
  },

  createFolder(name: string, parentId: string | null) {
    return apiRequest<{ folder: FolderItem }>('/folders', {
      method: 'POST',
      body: JSON.stringify({ name: name.trim(), parentId }),
    });
  },

  updateFolder(id: string, payload: { name?: string; parentId?: string | null }) {
    return apiRequest<{ folder: FolderItem }>(`/folders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteFolder(id: string, force = false) {
    const query = force ? '?force=true' : '';
    return apiRequest<{ message: string }>(`/folders/${encodeURIComponent(id)}${query}`, {
      method: 'DELETE',
    });
  },

  getDocuments(folderId: string | null) {
    const param = folderId ? encodeURIComponent(folderId) : 'root';
    return apiRequest<{ documents: DocumentItem[] }>(`/documents?folderId=${param}`);
  },

  searchDocuments(query: string) {
    return apiRequest<{ results: DocumentItem[] }>(
      `/documents/search?q=${encodeURIComponent(query.trim())}`
    );
  },

  uploadDocument(file: File, folderId: string | null) {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) {
      formData.append('folderId', folderId);
    }
    return apiRequest<{ document: DocumentItem }>('/documents/upload', {
      method: 'POST',
      body: formData,
    });
  },

  summarizeDocument(id: string) {
    return apiRequest<SummaryResponse>(`/documents/${encodeURIComponent(id)}/summarize`, {
      method: 'POST',
    });
  },

  setDocumentLock(id: string, isLocked: boolean) {
    return apiRequest<{ document: DocumentItem }>(`/documents/${encodeURIComponent(id)}/lock`, {
      method: 'PATCH',
      body: JSON.stringify({ isLocked }),
    });
  },

  moveDocument(id: string, folderId: string | null) {
    return apiRequest<{ document: DocumentItem }>(`/documents/${encodeURIComponent(id)}/folder`, {
      method: 'PATCH',
      body: JSON.stringify({ folderId }),
    });
  },

  deleteDocument(id: string) {
    return apiRequest<{ message: string }>(`/documents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  getAdminInvites() {
    return apiRequest<{ invites: InviteCodeItem[] }>('/admin/invites');
  },

  createAdminInvites(count: number) {
    return apiRequest<{ count: number; invites: InviteCodeItem[] }>('/admin/invites', {
      method: 'POST',
      body: JSON.stringify({ count }),
    });
  },
};
