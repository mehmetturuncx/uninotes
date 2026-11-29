import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, ShieldAlert, X } from 'lucide-react';
import { AdminInvitesPanel } from './components/AdminInvitesPanel';
import { AuthGate } from './components/AuthGate';
import { DocumentTiles } from './components/DocumentTiles';
import { PanoramaHeader } from './components/PanoramaHeader';
import { ReaderWorkspace } from './components/ReaderWorkspace';
import { SearchCommandBar, type DocFilter } from './components/SearchCommandBar';
import { UploadPanel } from './components/UploadPanel';
import {
  api,
  ApiClientError,
  clearStoredSession,
  getStoredSession,
  onColdStartChange,
  saveStoredSession,
  setUnauthorizedHandler,
} from './lib/api';
import {
  buildFolderHierarchy,
  getBreadcrumbTrail,
  type FolderNode,
} from './lib/format';
import type { AuthUser, DocumentItem, FolderItem } from './types/api';

interface ToastNotice {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

type ConfirmModalState =
  | { type: 'none' }
  | { type: 'delete-doc'; doc: DocumentItem }
  | { type: 'delete-folder'; folder: FolderNode; lockedBlocked: boolean };

export function App() {
  const [session, setSession] = useState<{ token: string; user: AuthUser } | null>(() =>
    getStoredSession()
  );
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);
  const [isServerWakingUp, setIsServerWakingUp] = useState(false);

  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [searchResults, setSearchResults] = useState<DocumentItem[] | null>(null);

  const [loadingVault, setLoadingVault] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [activeFilter, setActiveFilter] = useState<DocFilter>('all');

  const [activePanel, setActivePanel] = useState<'none' | 'upload' | 'admin'>('none');
  const [openedDocId, setOpenedDocId] = useState<string | null>(null);
  const [standaloneDoc, setStandaloneDoc] = useState<DocumentItem | null>(null);

  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({ type: 'none' });
  const [confirmBusy, setConfirmBusy] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const pushToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => {
      if (prev.some((t) => t.message === message)) return prev;
      return [...prev, { id, message, tone }];
    });
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    return onColdStartChange(setIsServerWakingUp);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      setOpenedDocId(null);
      setSessionExpiredNotice('Oturum süreniz sona erdi. Devam etmek için tekrar giriş yapın.');
    });
  }, []);

  const loadFoldersAndDocs = useCallback(
    async (folderId: string | null, silent = false) => {
      if (!session) return;
      if (!silent) setLoadingVault(true);
      try {
        const [foldersRes, docsRes] = await Promise.all([
          api.getFolders(),
          api.getDocuments(folderId),
        ]);
        setFolders(foldersRes.folders);
        setDocuments(docsRes.documents);
      } catch (err: any) {
        if (!silent) {
          pushToast(err?.message || 'Kütüphane verileri alınamadı.', 'error');
        }
      } finally {
        if (!silent) setLoadingVault(false);
      }
    },
    [session, pushToast]
  );

  useEffect(() => {
    if (session) {
      loadFoldersAndDocs(activeFolderId);
    }
  }, [session, activeFolderId, loadFoldersAndDocs]);

  // Poll OCR status automatically when any visible document is PENDING or PROCESSING
  useEffect(() => {
    if (!session) return;
    const listToCheck = searchResults ?? documents;
    const hasPendingOcr = listToCheck.some(
      (d) => d.status === 'PENDING' || d.status === 'PROCESSING'
    );
    if (!hasPendingOcr) return;

    const interval = window.setInterval(() => {
      loadFoldersAndDocs(activeFolderId, true);
      if (searchQuery.trim()) {
        api
          .searchDocuments(searchQuery)
          .then((res) => setSearchResults(res.results))
          .catch(() => {});
      }
    }, 3500);

    return () => window.clearInterval(interval);
  }, [session, documents, searchResults, activeFolderId, searchQuery, loadFoldersAndDocs]);

  // Debounced Typo-Tolerant Search
  useEffect(() => {
    if (!session) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await api.searchDocuments(trimmed);
        setSearchResults(res.results);
      } catch (err: any) {
        pushToast(err?.message || 'Arama sırasında bir hata oluştu.', 'error');
      } finally {
        setIsSearching(false);
      }
    }, 260);

    return () => window.clearTimeout(timer);
  }, [session, searchQuery, pushToast]);

  // Global keyboard shortcuts (/ or Ctrl+K focuses search, Esc clears/closes)
  useEffect(() => {
    if (!session) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenedDocId(null);
        searchInputRef.current?.focus();
        return;
      }

      if (!isInput && e.key === '/') {
        e.preventDefault();
        setOpenedDocId(null);
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session]);

  const { roots, flatOrdered, byId } = useMemo(
    () => buildFolderHierarchy(folders),
    [folders]
  );

  const breadcrumb = useMemo(
    () => getBreadcrumbTrail(activeFolderId, byId),
    [activeFolderId, byId]
  );

  const activeSubfolders = useMemo(() => {
    if (!activeFolderId) return roots;
    return byId.get(activeFolderId)?.children || [];
  }, [activeFolderId, roots, byId]);

  // Merge rich document fields when search returns compact rows
  const rawList = useMemo(() => {
    if (searchResults === null) return documents;
    const localMap = new Map(documents.map((d) => [d.id, d]));
    return searchResults.map((item) => ({
      ...item,
      ...localMap.get(item.id),
      status: item.status,
    }));
  }, [documents, searchResults]);

  const filteredDocuments = useMemo(() => {
    return rawList.filter((doc) => {
      if (activeFilter === 'pdf') return doc.mimeType === 'application/pdf';
      if (activeFilter === 'image') return doc.mimeType.startsWith('image/');
      if (activeFilter === 'summarized') return Boolean(doc.summary);
      if (activeFilter === 'locked') return Boolean(doc.isLocked);
      return true;
    });
  }, [rawList, activeFilter]);

  const openedDocument = useMemo(() => {
    if (!openedDocId) return null;
    return (
      documents.find((d) => d.id === openedDocId) ||
      standaloneDoc ||
      rawList.find((d) => d.id === openedDocId) ||
      null
    );
  }, [openedDocId, documents, standaloneDoc, rawList]);

  const handleAuthenticated = (token: string, user: AuthUser) => {
    saveStoredSession(token, user);
    setSessionExpiredNotice(null);
    setSession({ token, user });
  };

  const handleLogout = () => {
    clearStoredSession();
    setSession(null);
    setDocuments([]);
    setFolders([]);
    setSearchQuery('');
    setOpenedDocId(null);
    setActivePanel('none');
  };

  const handleSelectFolder = (folderId: string | null) => {
    setActiveFolderId(folderId);
    setSearchQuery('');
    setSearchResults(null);
    setOpenedDocId(null);
  };

  const handleCreateFolder = async (name: string, parentId: string | null) => {
    try {
      const res = await api.createFolder(name, parentId);
      setFolders((prev) => [...prev, res.folder]);
      pushToast(`"${res.folder.name}" klasörü oluşturuldu.`);
    } catch (err: any) {
      pushToast(err?.message || 'Klasör oluşturulamadı.', 'error');
      throw err;
    }
  };

  const handleUpdateFolder = async (
    id: string,
    payload: { name?: string; parentId?: string | null }
  ) => {
    try {
      const res = await api.updateFolder(id, payload);
      setFolders((prev) => prev.map((f) => (f.id === id ? res.folder : f)));
      pushToast('Klasör güncellendi.');
    } catch (err: any) {
      pushToast(err?.message || 'Klasör güncellenemedi.', 'error');
      throw err;
    }
  };

  const handleUploadDocument = async (file: File, folderId: string | null) => {
    const res = await api.uploadDocument(file, folderId);
    if (folderId === activeFolderId) {
      setDocuments((prev) => [res.document, ...prev]);
    } else {
      await loadFoldersAndDocs(activeFolderId, true);
    }
    pushToast(`"${res.document.title}" yüklendi ve OCR sırasına alındı.`);
  };

  const handleSummarize = async (docId: string) => {
    const res = await api.summarizeDocument(docId);
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, summary: res.summary } : d))
    );
    setStandaloneDoc((prev) =>
      prev && prev.id === docId ? { ...prev, summary: res.summary } : prev
    );
    return res;
  };

  const handleToggleLock = async (docId: string, nextLocked: boolean) => {
    try {
      const res = await api.setDocumentLock(docId, nextLocked);
      setDocuments((prev) => prev.map((d) => (d.id === docId ? res.document : d)));
      setStandaloneDoc((prev) => (prev && prev.id === docId ? res.document : prev));
      pushToast(nextLocked ? 'Belge kilitlendi.' : 'Belge kilidi kaldırıldı.');
    } catch (err: any) {
      pushToast(err?.message || 'Kilit durumu değiştirilemedi.', 'error');
    }
  };

  const handleMoveDocument = async (docId: string, targetFolderId: string | null) => {
    try {
      const res = await api.moveDocument(docId, targetFolderId);
      setStandaloneDoc(res.document);
      await loadFoldersAndDocs(activeFolderId, true);
      pushToast('Belgenin klasör konumu güncellendi.');
    } catch (err: any) {
      pushToast(err?.message || 'Belge taşınamadı.', 'error');
    }
  };

  const executeConfirmDeleteDocument = async (doc: DocumentItem) => {
    setConfirmBusy(true);
    try {
      await api.deleteDocument(doc.id);
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      setSearchResults((prev) => (prev ? prev.filter((d) => d.id !== doc.id) : null));
      if (openedDocId === doc.id) {
        setOpenedDocId(null);
        setStandaloneDoc(null);
      }
      setConfirmModal({ type: 'none' });
      pushToast(`"${doc.title}" kalıcı olarak silindi.`);
    } catch (err: any) {
      pushToast(err?.message || 'Belge silinemedi.', 'error');
    } finally {
      setConfirmBusy(false);
    }
  };

  const executeConfirmDeleteFolder = async (folder: FolderNode, force: boolean) => {
    setConfirmBusy(true);
    try {
      await api.deleteFolder(folder.id, force);
      setConfirmModal({ type: 'none' });
      const fallbackParent = folder.parentId || null;
      setActiveFolderId(fallbackParent);
      await loadFoldersAndDocs(fallbackParent);
      pushToast(`"${folder.name}" ve alt içeriği silindi.`);
    } catch (err: any) {
      if (
        err instanceof ApiClientError &&
        err.status === 400 &&
        session?.user.isAdmin &&
        !force
      ) {
        setConfirmModal({ type: 'delete-folder', folder, lockedBlocked: true });
      } else {
        setConfirmModal({ type: 'none' });
        pushToast(err?.message || 'Klasör silinemedi.', 'error');
      }
    } finally {
      setConfirmBusy(false);
    }
  };

  if (!session) {
    return (
      <AuthGate
        onAuthenticated={handleAuthenticated}
        isServerWakingUp={isServerWakingUp}
        sessionExpiredNotice={sessionExpiredNotice}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#141210] text-[#F5EFE6] flex flex-col">
      {isServerWakingUp && (
        <div
          role="status"
          className="bg-[#8A5614] text-[#F5EFE6] px-6 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-center gap-2.5"
        >
          <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} />
          <span>
            Kütüphane sunucusu uyandırılıyor (ücretsiz bulut uykusu nedeniyle ilk yanıt 30–50 sn
            sürebilir)...
          </span>
        </div>
      )}

      <PanoramaHeader
        user={session.user}
        activeFolderId={activeFolderId}
        roots={roots}
        flatOrdered={flatOrdered}
        byId={byId}
        breadcrumb={breadcrumb}
        activePanel={activePanel}
        onSelectFolder={handleSelectFolder}
        onToggleAdmin={() =>
          setActivePanel((prev) => (prev === 'admin' ? 'none' : 'admin'))
        }
        onLogout={handleLogout}
        onCreateFolder={handleCreateFolder}
        onUpdateFolder={handleUpdateFolder}
        onRequestDeleteFolder={(folder) =>
          setConfirmModal({ type: 'delete-folder', folder, lockedBlocked: false })
        }
      />

      <main className="flex-1">
        {openedDocument ? (
          <ReaderWorkspace
            document={openedDocument}
            token={session.token}
            user={session.user}
            flatOrderedFolders={flatOrdered}
            onClose={() => {
              setOpenedDocId(null);
              setStandaloneDoc(null);
            }}
            onSummarize={handleSummarize}
            onToggleLock={handleToggleLock}
            onMoveFolder={handleMoveDocument}
            onRequestDelete={(doc) => setConfirmModal({ type: 'delete-doc', doc })}
          />
        ) : (
          <div id="vault-main-thesis">
            <SearchCommandBar
              searchInputRef={searchInputRef}
              searchQuery={searchQuery}
              isSearching={isSearching}
              activeFilter={activeFilter}
              totalCount={filteredDocuments.length}
              uploadOpen={activePanel === 'upload'}
              onSearchChange={setSearchQuery}
              onClearSearch={() => setSearchQuery('')}
              onFilterChange={setActiveFilter}
              onToggleUpload={() =>
                setActivePanel((prev) => (prev === 'upload' ? 'none' : 'upload'))
              }
            />

            {activePanel === 'admin' && session.user.isAdmin && (
              <AdminInvitesPanel
                onClose={() => setActivePanel('none')}
                onNotify={pushToast}
              />
            )}

            {activePanel === 'upload' && (
              <UploadPanel
                activeFolderId={activeFolderId}
                flatOrderedFolders={flatOrdered}
                onUpload={handleUploadDocument}
                onClose={() => setActivePanel('none')}
              />
            )}

            <div key={activeFolderId || 'root'} className="panorama-stage">
              <DocumentTiles
                documents={filteredDocuments}
                subfolders={activeSubfolders}
                loading={loadingVault}
                isSearchMode={Boolean(searchQuery.trim())}
                searchQuery={searchQuery.trim()}
                onSelectFolder={(id) => handleSelectFolder(id)}
                onOpenDocument={(doc) => {
                  setActivePanel('none');
                  setStandaloneDoc(doc);
                  setOpenedDocId(doc.id);
                }}
                onOpenUpload={() => setActivePanel('upload')}
                onClearSearch={() => setSearchQuery('')}
              />
            </div>
          </div>
        )}
      </main>

      {/* Destructive Action Confirmation Overlay */}
      {confirmModal.type !== 'none' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="bg-[#1F1B17] border-2 border-[#7F2323] max-w-lg w-full p-6 sm:p-7 space-y-5">
            {confirmModal.type === 'delete-doc' ? (
              <>
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="w-6 h-6 text-[#D8973C] shrink-0 mt-1"
                    strokeWidth={1.75}
                  />
                  <div>
                    <h3 className="text-2xl font-light lowercase text-[#F5EFE6]">
                      ders notunu kalıcı olarak sil
                    </h3>
                    <p className="mt-2 text-sm text-[#CBBBA6] leading-relaxed">
                      <strong className="text-[#F5EFE6]">{confirmModal.doc.title}</strong> hem
                      veritabanından hem de bulut depodan kalıcı olarak silinecek. Bu işlem geri
                      alınamaz.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => setConfirmModal({ type: 'none' })}
                    className="px-4 py-2.5 bg-[#141210] border border-[#463D34] text-sm font-semibold text-[#CBBBA6] hover:text-[#F5EFE6] cursor-pointer"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => executeConfirmDeleteDocument(confirmModal.doc)}
                    className="px-5 py-2.5 bg-[#7F2323] hover:bg-[#962B2B] text-sm font-semibold text-[#F5EFE6] cursor-pointer"
                  >
                    {confirmBusy ? 'Siliniyor...' : 'Evet, Kalıcı Sil'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <ShieldAlert
                    className="w-6 h-6 text-[#D8973C] shrink-0 mt-1"
                    strokeWidth={1.75}
                  />
                  <div>
                    <h3 className="text-2xl font-light lowercase text-[#F5EFE6]">
                      {confirmModal.lockedBlocked
                        ? 'klasörde kilitli belgeler bulundu'
                        : 'klasörü ve alt ağacını sil'}
                    </h3>
                    <p className="mt-2 text-sm text-[#CBBBA6] leading-relaxed">
                      {confirmModal.lockedBlocked ? (
                        <>
                          <strong className="text-[#F5EFE6]">{confirmModal.folder.name}</strong>{' '}
                          klasörünün veya alt klasörlerinin içinde kilitli ders notları var.
                          Yönetici yetkinizle kilit korumasını aşarak tüm alt ağacı zorla silmek
                          ister misiniz?
                        </>
                      ) : (
                        <>
                          <strong className="text-[#F5EFE6]">{confirmModal.folder.name}</strong>{' '}
                          klasörü, tüm alt klasörleri ve içindeki kilitsiz ders notları atomik
                          olarak silinecek.
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => setConfirmModal({ type: 'none' })}
                    className="px-4 py-2.5 bg-[#141210] border border-[#463D34] text-sm font-semibold text-[#CBBBA6] hover:text-[#F5EFE6] cursor-pointer"
                  >
                    Vazgeç
                  </button>
                  {confirmModal.lockedBlocked ? (
                    <button
                      type="button"
                      disabled={confirmBusy}
                      onClick={() => executeConfirmDeleteFolder(confirmModal.folder, true)}
                      className="px-5 py-2.5 bg-[#7F2323] hover:bg-[#962B2B] text-sm font-semibold text-[#F5EFE6] cursor-pointer"
                    >
                      {confirmBusy
                        ? 'Zorla siliniyor...'
                        : 'Kilitli Belgelerle Birlikte Zorla Sil'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={confirmBusy}
                      onClick={() => executeConfirmDeleteFolder(confirmModal.folder, false)}
                      className="px-5 py-2.5 bg-[#7F2323] hover:bg-[#962B2B] text-sm font-semibold text-[#F5EFE6] cursor-pointer"
                    >
                      {confirmBusy ? 'Siliniyor...' : 'Klasörü Sil'}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 flex flex-col gap-2 sm:max-w-md"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3.5 border flex items-center justify-between gap-3 text-sm font-medium ${
                toast.tone === 'error'
                  ? 'bg-[#7F2323] border-[#A93838] text-[#F5EFE6]'
                  : 'bg-[#1E5B42] border-[#2E7D5B] text-[#F5EFE6]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.tone === 'error' ? (
                  <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                aria-label="Bildirimi kapat"
                className="opacity-80 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
