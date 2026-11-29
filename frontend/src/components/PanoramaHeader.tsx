import React, { useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  CornerLeftUp,
  FolderCog,
  FolderPlus,
  KeyRound,
  LogOut,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { collectDescendantIds, type FolderNode } from '../lib/format';
import type { AuthUser } from '../types/api';

interface PanoramaHeaderProps {
  user: AuthUser;
  activeFolderId: string | null;
  roots: FolderNode[];
  flatOrdered: FolderNode[];
  byId: Map<string, FolderNode>;
  breadcrumb: FolderNode[];
  activePanel: 'none' | 'upload' | 'admin';
  onSelectFolder: (folderId: string | null) => void;
  onToggleAdmin: () => void;
  onLogout: () => void;
  onCreateFolder: (name: string, parentId: string | null) => Promise<void>;
  onUpdateFolder: (id: string, payload: { name?: string; parentId?: string | null }) => Promise<void>;
  onRequestDeleteFolder: (folder: FolderNode) => void;
}

export const PanoramaHeader: React.FC<PanoramaHeaderProps> = ({
  user,
  activeFolderId,
  roots,
  flatOrdered,
  byId,
  breadcrumb,
  activePanel,
  onSelectFolder,
  onToggleAdmin,
  onLogout,
  onCreateFolder,
  onUpdateFolder,
  onRequestDeleteFolder,
}) => {
  const [drawerMode, setDrawerMode] = useState<'none' | 'create' | 'manage'>('none');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderParent, setNewFolderParent] = useState<string>('current');
  const [editName, setEditName] = useState('');
  const [editParentId, setEditParentId] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const activeNode = activeFolderId ? byId.get(activeFolderId) || null : null;

  // Panoramic pivot items: show root folders when at root, or siblings/children when inside a folder
  const pivotFolders: FolderNode[] = activeNode
    ? activeNode.children.length > 0
      ? activeNode.children
      : activeNode.parentId && byId.get(activeNode.parentId)
        ? byId.get(activeNode.parentId)!.children
        : roots
    : roots;

  const openManageDrawer = () => {
    if (!activeNode) return;
    if (drawerMode === 'manage') {
      setDrawerMode('none');
      return;
    }
    setEditName(activeNode.name);
    setEditParentId(activeNode.parentId || '__ROOT__');
    setDrawerMode('manage');
  };

  const openCreateDrawer = () => {
    if (drawerMode === 'create') {
      setDrawerMode('none');
      return;
    }
    setNewFolderName('');
    setNewFolderParent(activeFolderId ? 'current' : 'root');
    setDrawerMode('create');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setBusy(true);
    try {
      const targetParent =
        newFolderParent === 'current'
          ? activeFolderId
          : newFolderParent === 'root'
            ? null
            : newFolderParent;
      await onCreateFolder(newFolderName.trim(), targetParent);
      setNewFolderName('');
      setDrawerMode('none');
    } finally {
      setBusy(false);
    }
  };

  const handleManageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNode || !editName.trim()) return;
    setBusy(true);
    try {
      const nextParent = editParentId === '__ROOT__' ? null : editParentId;
      const payload: { name?: string; parentId?: string | null } = {};
      if (editName.trim() !== activeNode.name) {
        payload.name = editName.trim();
      }
      if (nextParent !== activeNode.parentId) {
        payload.parentId = nextParent;
      }
      if (Object.keys(payload).length > 0) {
        await onUpdateFolder(activeNode.id, payload);
      }
      setDrawerMode('none');
    } finally {
      setBusy(false);
    }
  };

  const forbiddenMoveTargets = activeNode
    ? collectDescendantIds(activeNode.id, byId)
    : new Set<string>();

  return (
    <header className="w-full border-b border-[#2E2720] bg-[#141210]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 pt-5 pb-6">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#26201A]">
          <button
            type="button"
            onClick={() => onSelectFolder(null)}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-8 h-8 bg-[#1E5B42] flex items-center justify-center text-[#F5EFE6]">
              <BookOpen className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-xl font-semibold tracking-[-0.03em] lowercase text-[#F5EFE6]">
              uninotes
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {user.isAdmin && (
              <button
                type="button"
                onClick={onToggleAdmin}
                className={`metro-tile px-3.5 py-2 text-sm font-semibold flex items-center gap-2 cursor-pointer border ${
                  activePanel === 'admin'
                    ? 'bg-[#D8973C] text-[#141210] border-[#D8973C]'
                    : 'bg-[#1F1B17] text-[#F5EFE6] border-[#463D34] hover:border-[#D8973C]'
                }`}
              >
                <KeyRound className="w-4 h-4" strokeWidth={1.75} />
                <span>Davet Kodları</span>
              </button>
            )}

            <div className="flex items-center gap-2 bg-[#1F1B17] border border-[#342C24] px-3 py-1.5 text-xs text-[#CBBBA6]">
              {user.isAdmin && (
                <span className="inline-flex items-center gap-1 bg-[#1E5B42] text-[#F5EFE6] px-2 py-0.5 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Yönetici
                </span>
              )}
              <span className="truncate max-w-[200px]">{user.email}</span>
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Oturumu kapat"
              className="px-3 py-2 bg-[#1F1B17] hover:bg-[#7F2323] border border-[#342C24] hover:border-[#7F2323] text-sm text-[#CBBBA6] hover:text-[#F5EFE6] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>

        {/* Shelf Context & Folder Management Bar (keeps panorama strip 100% unobstructed) */}
        <div className="pt-3.5 flex flex-wrap items-center justify-between gap-3">
          {breadcrumb.length > 0 && activeNode ? (
            <nav
              aria-label="Klasör konumu"
              className="flex flex-wrap items-center gap-2 text-sm text-[#9C8D7B]"
            >
              <button
                type="button"
                onClick={() => onSelectFolder(activeNode.parentId)}
                title="Üst klasöre çık"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBBBA6] hover:text-[#F5EFE6] bg-[#1F1B17] border border-[#3E352C] px-2.5 py-1 mr-1 cursor-pointer"
              >
                <CornerLeftUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>üst raf</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectFolder(null)}
                className="hover:text-[#F5EFE6] transition-colors cursor-pointer lowercase"
              >
                tüm arşiv
              </button>
              {breadcrumb.map((node) => (
                <React.Fragment key={node.id}>
                  <ChevronRight className="w-3.5 h-3.5 text-[#6E6256]" strokeWidth={1.75} />
                  <button
                    type="button"
                    onClick={() => onSelectFolder(node.id)}
                    className={`transition-colors cursor-pointer lowercase ${
                      node.id === activeFolderId
                        ? 'text-[#D8973C] font-semibold'
                        : 'hover:text-[#F5EFE6]'
                    }`}
                  >
                    {node.name}
                  </button>
                </React.Fragment>
              ))}
            </nav>
          ) : (
            <span className="text-xs text-[#9C8D7B] lowercase">
              kök arşiv · ortak klasör rafları
            </span>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openCreateDrawer}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-colors cursor-pointer ${
                drawerMode === 'create'
                  ? 'bg-[#EFE7DA] text-[#161412] border-[#EFE7DA]'
                  : 'bg-[#1F1B17] text-[#CBBBA6] hover:text-[#F5EFE6] border-[#3E352C]'
              }`}
            >
              <FolderPlus className="w-4 h-4" strokeWidth={1.75} />
              <span>{activeFolderId ? 'Alt Klasör' : 'Yeni Klasör'}</span>
            </button>

            {activeNode && (
              <button
                type="button"
                onClick={openManageDrawer}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-colors cursor-pointer ${
                  drawerMode === 'manage'
                    ? 'bg-[#EFE7DA] text-[#161412] border-[#EFE7DA]'
                    : 'bg-[#1F1B17] text-[#CBBBA6] hover:text-[#F5EFE6] border-[#3E352C]'
                }`}
              >
                <FolderCog className="w-4 h-4" strokeWidth={1.75} />
                <span>Klasörü Düzenle</span>
              </button>
            )}
          </div>
        </div>

        {/* Full-Width Unobstructed Metro Panoramic Lowercase Folder Pivot Strip */}
        <div className="pt-3 w-full">
          <div className="panorama-strip w-full flex items-baseline gap-7 sm:gap-11 overflow-x-auto pb-1 pr-12">
            {activeNode ? (
              <h1 className="shrink-0 text-[2.1rem] sm:text-5xl lg:text-[3.65rem] font-light tracking-[-0.04em] leading-none lowercase text-[#F5EFE6]">
                {activeNode.name}
              </h1>
            ) : (
              <button
                type="button"
                onClick={() => onSelectFolder(null)}
                className="shrink-0 text-[2.1rem] sm:text-5xl lg:text-[3.65rem] font-light tracking-[-0.04em] leading-none lowercase text-[#F5EFE6] cursor-pointer"
              >
                tüm arşiv
              </button>
            )}

            {pivotFolders
              .filter((f) => f.id !== activeFolderId)
              .map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onSelectFolder(folder.id)}
                  className="shrink-0 text-2xl sm:text-4xl lg:text-[2.9rem] font-light tracking-[-0.04em] leading-none lowercase text-[#6E6256] hover:text-[#CBBBA6] transition-colors cursor-pointer"
                >
                  {folder.name}
                </button>
              ))}
          </div>
        </div>

        {/* Inline Folder Creation Sheet */}
        {drawerMode === 'create' && (
          <form
            onSubmit={handleCreateSubmit}
            className="mt-5 bg-[#1F1B17] border-2 border-[#463D34] p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-5">
              <label
                htmlFor="new-folder-name"
                className="block text-xs font-semibold text-[#CBBBA6] mb-1.5"
              >
                Yeni Klasör Adı
              </label>
              <input
                id="new-folder-name"
                type="text"
                required
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Örn: Veri Yapıları veya Güz 2026"
                className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#7D7061] outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="new-folder-parent"
                className="block text-xs font-semibold text-[#CBBBA6] mb-1.5"
              >
                Konum (Üst Klasör)
              </label>
              <select
                id="new-folder-parent"
                value={newFolderParent}
                onChange={(e) => setNewFolderParent(e.target.value)}
                className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-3.5 py-2.5 text-sm text-[#F5EFE6] outline-none"
              >
                {activeNode && (
                  <option value="current">Mevcut klasörün içine ({activeNode.name})</option>
                )}
                <option value="root">Kök Arşiv (En üst raf)</option>
                {flatOrdered
                  .filter((f) => f.id !== activeFolderId)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.pathLabel}
                    </option>
                  ))}
              </select>
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 bg-[#1E5B42] hover:bg-[#246B4E] disabled:opacity-60 text-[#F5EFE6] px-4 py-2.5 text-sm font-semibold cursor-pointer"
              >
                {busy ? 'Oluşturuluyor...' : 'Oluştur'}
              </button>
              <button
                type="button"
                onClick={() => setDrawerMode('none')}
                aria-label="Kapat"
                className="p-2.5 bg-[#141210] border border-[#463D34] text-[#CBBBA6] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </form>
        )}

        {/* Inline Active Folder Rename / Reparent / Delete Sheet */}
        {drawerMode === 'manage' && activeNode && (
          <form
            onSubmit={handleManageSubmit}
            className="mt-5 bg-[#1F1B17] border-2 border-[#463D34] p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-4">
              <label
                htmlFor="edit-folder-name"
                className="block text-xs font-semibold text-[#CBBBA6] mb-1.5"
              >
                Klasör Adını Güncelle
              </label>
              <input
                id="edit-folder-name"
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-3.5 py-2.5 text-sm text-[#F5EFE6] outline-none"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="edit-folder-parent"
                className="block text-xs font-semibold text-[#CBBBA6] mb-1.5"
              >
                Başka Klasöre Taşı (Döngü Korumalı)
              </label>
              <select
                id="edit-folder-parent"
                value={editParentId}
                onChange={(e) => setEditParentId(e.target.value)}
                className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-3.5 py-2.5 text-sm text-[#F5EFE6] outline-none"
              >
                <option value="__ROOT__">Kök Arşiv (En üst raf)</option>
                {flatOrdered
                  .filter((f) => !forbiddenMoveTargets.has(f.id))
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.pathLabel}
                    </option>
                  ))}
              </select>
            </div>

            <div className="md:col-span-4 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 bg-[#1E5B42] hover:bg-[#246B4E] disabled:opacity-60 text-[#F5EFE6] px-4 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Kaydet</span>
              </button>
              <button
                type="button"
                onClick={() => onRequestDeleteFolder(activeNode)}
                className="bg-[#7F2323] hover:bg-[#962B2B] text-[#F5EFE6] px-3.5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Klasörü Sil</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerMode('none')}
                aria-label="Kapat"
                className="p-2.5 bg-[#141210] border border-[#463D34] text-[#CBBBA6] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </form>
        )}
      </div>
    </header>
  );
};
