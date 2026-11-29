import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  FolderInput,
  Loader2,
  Lock,
  LockOpen,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { buildDocumentFileUrl } from '../lib/api';
import {
  formatBytes,
  formatDateTR,
  formatMimeBadge,
  parseSummaryMarkdown,
  type FolderNode,
} from '../lib/format';
import type { AuthUser, DocumentItem } from '../types/api';

interface ReaderWorkspaceProps {
  document: DocumentItem;
  token: string;
  user: AuthUser;
  flatOrderedFolders: FolderNode[];
  onClose: () => void;
  onSummarize: (docId: string) => Promise<{ summary: string; cached: boolean }>;
  onToggleLock: (docId: string, nextLocked: boolean) => Promise<void>;
  onMoveFolder: (docId: string, folderId: string | null) => Promise<void>;
  onRequestDelete: (doc: DocumentItem) => void;
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-[#141210]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const ReaderWorkspace: React.FC<ReaderWorkspaceProps> = ({
  document,
  token,
  user,
  flatOrderedFolders,
  onClose,
  onSummarize,
  onToggleLock,
  onMoveFolder,
  onRequestDelete,
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'ocr' | 'manage'>('summary');
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [cachedFlag, setCachedFlag] = useState<boolean | null>(
    document.summary ? true : null
  );
  const [copied, setCopied] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [targetFolder, setTargetFolder] = useState<string>(document.folderId || '__ROOT__');
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    setTargetFolder(document.folderId || '__ROOT__');
    setSummaryError(null);
    setCachedFlag(document.summary ? true : null);
  }, [document.id, document.folderId, document.summary]);

  const fileUrl = buildDocumentFileUrl(document.id, token);
  const isImage = document.mimeType.startsWith('image/');
  const isOwnerOrAdmin = Boolean(
    user.isAdmin || (document.userId && document.userId === user.id)
  );
  const canMove = Boolean(!document.isLocked || isOwnerOrAdmin);

  const handleGenerateSummary = async () => {
    setSummaryError(null);
    setSummarizing(true);
    try {
      const result = await onSummarize(document.id);
      setCachedFlag(result.cached);
    } catch (err: any) {
      setSummaryError(err?.message || 'Özet oluşturulamadı.');
    } finally {
      setSummarizing(false);
    }
  };

  const handleCopySummary = async () => {
    if (!document.summary) return;
    try {
      await navigator.clipboard.writeText(document.summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard refusal
    }
  };

  const handleFolderSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolved = targetFolder === '__ROOT__' ? null : targetFolder;
    if (resolved === (document.folderId || null)) return;
    setBusyAction(true);
    try {
      await onMoveFolder(document.id, resolved);
    } finally {
      setBusyAction(false);
    }
  };

  const handleLockClick = async () => {
    setBusyAction(true);
    try {
      await onToggleLock(document.id, !document.isLocked);
    } finally {
      setBusyAction(false);
    }
  };

  const summaryBlocks = document.summary ? parseSummaryMarkdown(document.summary) : [];

  return (
    <section
      aria-label="Belge Okuma ve Yapay Zeka Özetleme Masası"
      className="panorama-stage max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 py-6 space-y-5"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1F1B17] border border-[#3E352C] px-5 py-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 bg-[#141210] hover:bg-[#2A241E] border border-[#463D34] px-3.5 py-2 text-sm font-semibold text-[#F5EFE6] inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            <span>Arşive Dön</span>
          </button>

          <h2 className="text-xl sm:text-2xl font-semibold text-[#F5EFE6] truncate">
            {document.title}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isImage && (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="bg-[#141210] border border-[#463D34] px-3 py-2 text-xs font-semibold text-[#CBBBA6] hover:text-[#F5EFE6] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="w-4 h-4" strokeWidth={1.75} />
                  <span>Sığdır</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-4 h-4" strokeWidth={1.75} />
                  <span>Yakınlaştır</span>
                </>
              )}
            </button>
          )}

          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1E5B42] hover:bg-[#246B4E] text-[#F5EFE6] px-4 py-2 text-sm font-semibold inline-flex items-center gap-2"
          >
            <span>Tam Ekran Aç</span>
            <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
          </a>
        </div>
      </div>

      {/* Side-by-Side Study Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Document Viewer */}
        <div className="lg:col-span-7 bg-[#1A1714] border-2 border-[#3E352C] min-h-[540px] lg:min-h-[720px] flex flex-col overflow-hidden">
          {isImage ? (
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-[#100E0C]">
              <img
                src={fileUrl}
                alt={document.title}
                className={`transition-transform duration-200 ${
                  zoomed ? 'max-w-none w-[145%]' : 'max-h-[680px] w-auto object-contain'
                }`}
              />
            </div>
          ) : (
            <iframe
              src={fileUrl}
              title={document.title}
              className="w-full flex-1 min-h-[540px] lg:min-h-[720px] border-0 bg-[#EFE7DA]"
            />
          )}
        </div>

        {/* Right: Warm Parchment Study & AI Summary Sheet */}
        <aside className="lg:col-span-5 bg-[#EFE7DA] text-[#161412] flex flex-col justify-between min-h-[540px] lg:min-h-[720px]">
          <div className="flex flex-col flex-1">
            {/* Sheet Tabs */}
            <div className="grid grid-cols-3 border-b-2 border-[#CFC3B0] bg-[#E5DBCA]">
              <button
                type="button"
                onClick={() => setActiveTab('summary')}
                className={`py-3.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'summary'
                    ? 'bg-[#EFE7DA] text-[#161412]'
                    : 'text-[#5A4F43] hover:text-[#161412]'
                }`}
              >
                AI Özet
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ocr')}
                className={`py-3.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'ocr'
                    ? 'bg-[#EFE7DA] text-[#161412]'
                    : 'text-[#5A4F43] hover:text-[#161412]'
                }`}
              >
                Okunan Metin
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manage')}
                className={`py-3.5 px-3 text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'manage'
                    ? 'bg-[#EFE7DA] text-[#161412]'
                    : 'text-[#5A4F43] hover:text-[#161412]'
                }`}
              >
                Raf &amp; Kilit
              </button>
            </div>

            {/* Tab 1: AI Summary */}
            {activeTab === 'summary' && (
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6 overflow-y-auto max-h-[600px]">
                {document.summary ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D5C9B5]">
                      <h3 className="text-2xl font-light lowercase text-[#161412]">
                        akademik ders notu özeti
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-2.5 py-1 bg-[#1E5B42] text-[#F5EFE6]">
                          {cachedFlag === false ? 'Yeni Üretildi' : 'Önbellekten Anında'}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="px-2.5 py-1 bg-[#DDD2C0] hover:bg-[#CFC2AD] text-xs font-semibold text-[#161412] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>Kopyalandı</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>Kopyala</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 text-[15px] leading-relaxed text-[#26211C] max-w-[68ch]">
                      {summaryBlocks.map((block, idx) => {
                        if (block.type === 'heading') {
                          return (
                            <h4
                              key={idx}
                              className="text-lg font-bold text-[#141210] pt-3 first:pt-0"
                            >
                              {renderInlineBold(block.content)}
                            </h4>
                          );
                        }
                        if (block.type === 'bullet') {
                          return (
                            <div
                              key={idx}
                              className="bg-[#E6DCCA] p-3.5 border border-[#D4C7B2] flex items-start gap-2.5"
                            >
                              <span className="w-2 h-2 bg-[#1E5B42] shrink-0 mt-2" />
                              <span>{renderInlineBold(block.content)}</span>
                            </div>
                          );
                        }
                        return <p key={idx}>{renderInlineBold(block.content)}</p>;
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <h3 className="text-2xl sm:text-3xl font-light lowercase text-[#161412]">
                      bu ders notunu maddeler halinde özetle
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4C433A]">
                      Gemini Flash modeli yalnızca bu ders notundaki kavramlara, formüllere ve
                      tanımlara sadık kalarak sınav tekrar özeti üretir. Üretilen özet veritabanına
                      kaydedilir; sonraki okumalar 10 dakikada 5 özet kotanızı harcamaz.
                    </p>

                    {document.status !== 'COMPLETED' && (
                      <div className="bg-[#223548] text-[#F5EFE6] p-4 text-sm">
                        {document.status === 'FAILED'
                          ? 'Bu belgenin OCR metin çıkarma adımı başarısız olduğu için özet çıkarılamıyor.'
                          : 'Belgenin metni şu an arka plan kuyruğunda okunuyor. Okuma tamamlandığında özetleme aktifleşecek.'}
                      </div>
                    )}

                    {summaryError && (
                      <div
                        role="alert"
                        className="bg-[#7F2323] text-[#F5EFE6] p-4 text-sm"
                      >
                        {summaryError}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={summarizing || document.status !== 'COMPLETED'}
                      onClick={handleGenerateSummary}
                      className="metro-tile w-full bg-[#1E5B42] hover:bg-[#246B4E] disabled:opacity-50 text-[#F5EFE6] px-6 py-4 text-base font-semibold flex items-center justify-between cursor-pointer"
                    >
                      <span>
                        {summarizing
                          ? 'Ders notu analiz edilip özetleniyor...'
                          : 'Yapay Zeka ile Özet Çıkar'}
                      </span>
                      {summarizing ? (
                        <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <Sparkles className="w-5 h-5" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Extracted OCR Text */}
            {activeTab === 'ocr' && (
              <div className="p-6 sm:p-7 flex-1 overflow-y-auto max-h-[600px] space-y-3">
                <h3 className="text-2xl font-light lowercase text-[#161412]">
                  ayıklanan tam metin (ocr / vision)
                </h3>
                {document.textContent ? (
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#2A241E] bg-[#E5DBCA] border border-[#CFC2AD] p-4">
                    {document.textContent}
                  </pre>
                ) : (
                  <p className="text-sm text-[#4C433A] leading-relaxed">
                    {document.status === 'COMPLETED'
                      ? 'Tam metin önizlemesi yalnızca klasör listesi üzerinden açıldığında yüklenir veya bu belgede metin bulunmuyor.'
                      : 'Metin çıkarma işlemi henüz tamamlanmadı.'}
                  </p>
                )}
              </div>
            )}

            {/* Tab 3: Folder Relocation, Locking & Deletion */}
            {activeTab === 'manage' && (
              <div className="p-6 sm:p-7 flex-1 space-y-6 overflow-y-auto max-h-[600px]">
                <form onSubmit={handleFolderSave} className="space-y-3">
                  <h3 className="text-2xl font-light lowercase text-[#161412]">
                    klasör konumu &amp; koruma
                  </h3>

                  <label
                    htmlFor="doc-move-select"
                    className="block text-xs font-semibold text-[#4C433A]"
                  >
                    Bulunduğu Klasörü Değiştir
                  </label>
                  <select
                    id="doc-move-select"
                    disabled={!canMove || busyAction}
                    value={targetFolder}
                    onChange={(e) => setTargetFolder(e.target.value)}
                    className="w-full bg-[#FAF6EE] border-2 border-[#B8AA93] focus:border-[#1E5B42] disabled:opacity-60 px-3.5 py-2.5 text-sm text-[#161412] outline-none"
                  >
                    <option value="__ROOT__">Kök Arşiv (Klasörsüz)</option>
                    {flatOrderedFolders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.pathLabel}
                      </option>
                    ))}
                  </select>

                  {!canMove ? (
                    <p className="text-xs text-[#7F2323]">
                      Bu belge kilitli olduğu için yalnızca yükleyen öğrenci veya yönetici
                      tarafından taşınabilir.
                    </p>
                  ) : (
                    <button
                      type="submit"
                      disabled={busyAction}
                      className="bg-[#161412] hover:bg-[#2A241E] text-[#F5EFE6] px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <FolderInput className="w-4 h-4" strokeWidth={1.75} />
                      <span>Klasör Konumunu Kaydet</span>
                    </button>
                  )}
                </form>

                {/* Lock & Delete Controls (Owner or Admin) */}
                <div className="pt-5 border-t border-[#CFC2AD] space-y-3">
                  {isOwnerOrAdmin ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={handleLockClick}
                        className="bg-[#223548] hover:bg-[#2B4259] text-[#F5EFE6] px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {document.isLocked ? (
                          <>
                            <LockOpen className="w-4 h-4" strokeWidth={1.75} />
                            <span>Kilidi Kaldır</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" strokeWidth={1.75} />
                            <span>Belgeyi Kilitle</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() => onRequestDelete(document)}
                        className="bg-[#7F2323] hover:bg-[#962B2B] text-[#F5EFE6] px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        <span>Kalıcı Olarak Sil</span>
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-[#4C433A]">
                      Kilitleme ve silme işlemleri yalnızca notu yükleyen öğrenciye veya arşiv
                      yöneticisine açıktır.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Technical Metadata */}
          <div className="px-6 py-3.5 bg-[#E5DBCA] border-t border-[#CFC2AD] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C433A]">
            <span className="tabular-data">
              {formatMimeBadge(document.mimeType)}
              {document.size !== undefined ? ` · ${formatBytes(document.size)}` : ''}
              {document.createdAt ? ` · ${formatDateTR(document.createdAt)}` : ''}
            </span>
            {document.hash && (
              <span className="tabular-data" title={document.hash}>
                SHA-256: {document.hash.slice(0, 10)}…
              </span>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
