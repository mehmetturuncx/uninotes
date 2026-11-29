import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  FileText,
  Folder,
  Image as ImageIcon,
  Loader2,
  Lock,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  formatBytes,
  formatDateTR,
  formatMimeBadge,
  type FolderNode,
} from '../lib/format';
import type { DocumentItem } from '../types/api';

interface DocumentTilesProps {
  documents: DocumentItem[];
  subfolders: FolderNode[];
  loading: boolean;
  isSearchMode: boolean;
  searchQuery: string;
  onSelectFolder: (folderId: string) => void;
  onOpenDocument: (doc: DocumentItem) => void;
  onOpenUpload: () => void;
  onClearSearch: () => void;
}

type DesktopSpan = 3 | 5 | 6 | 7 | 12;

const SPAN_CLASS_MAP: Record<DesktopSpan, string> = {
  3: 'lg:col-span-3',
  5: 'lg:col-span-5',
  6: 'sm:col-span-2 lg:col-span-6',
  7: 'sm:col-span-2 lg:col-span-7',
  12: 'sm:col-span-2 lg:col-span-12',
};

function buildDesktopSpans(total: number): DesktopSpan[] {
  const spans: DesktopSpan[] = [];
  let rem = total;
  let row = 0;
  while (rem > 0) {
    if (rem === 4) {
      spans.push(7, 5, 5, 7);
      rem = 0;
    } else if (rem === 2) {
      if (row % 2 === 0) spans.push(7, 5);
      else spans.push(5, 7);
      rem = 0;
    } else if (rem === 1) {
      spans.push(12);
      rem = 0;
    } else {
      if (row % 2 === 0) spans.push(6, 3, 3);
      else spans.push(3, 3, 6);
      rem -= 3;
    }
    row += 1;
  }
  return spans;
}

function stripDisplayExtension(title: string): string {
  return title.replace(/\.(pdf|jpe?g|png|webp)$/i, '');
}

function resolveTilePalette(doc: DocumentItem, index: number): {
  bg: string;
  text: string;
  subText: string;
  chipBg: string;
  motif: string;
} {
  if (doc.status === 'FAILED') {
    return {
      bg: 'bg-[#7F2323] hover:bg-[#8F2929]',
      text: 'text-[#F5EFE6]',
      subText: 'text-[#F5D6D6]',
      chipBg: 'bg-[#591616] text-[#F5EFE6]',
      motif: 'motif-slash',
    };
  }

  if (doc.status === 'PENDING' || doc.status === 'PROCESSING') {
    return {
      bg: 'bg-[#223548] hover:bg-[#294057]',
      text: 'text-[#F5EFE6]',
      subText: 'text-[#CEDBE8]',
      chipBg: 'bg-[#162330] text-[#CEDBE8]',
      motif: 'motif-dots',
    };
  }

  const isImage = doc.mimeType.startsWith('image/');
  if (isImage) {
    return {
      bg: 'bg-[#A44822] hover:bg-[#B65229]',
      text: 'text-[#F5EFE6]',
      subText: 'text-[#F8E6DE]',
      chipBg: 'bg-[#783215] text-[#F8E6DE]',
      motif: 'motif-dots',
    };
  }

  if (doc.summary || index === 0) {
    return {
      bg: 'bg-[#1E5B42] hover:bg-[#246B4E]',
      text: 'text-[#F5EFE6]',
      subText: 'text-[#CFE5DC]',
      chipBg: 'bg-[#14402E] text-[#CFE5DC]',
      motif: 'motif-pinstripe',
    };
  }

  return {
    bg: 'bg-[#EFE7DA] hover:bg-[#F6F0E6]',
    text: 'text-[#161412]',
    subText: 'text-[#4C433A]',
    chipBg: 'bg-[#DDD2C0] text-[#161412]',
    motif: 'motif-slash',
  };
}

function renderStatusLabel(doc: DocumentItem) {
  if (doc.status === 'COMPLETED') {
    if (doc.summary) {
      return (
        <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
          AI Özeti Hazır
        </span>
      );
    }
    return <span className="whitespace-nowrap">Metin Okundu</span>;
  }

  if (doc.status === 'PROCESSING') {
    return (
      <span className="status-live-pulse inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" strokeWidth={1.75} />
        OCR İşleniyor
      </span>
    );
  }

  if (doc.status === 'PENDING') {
    return (
      <span className="status-live-pulse inline-flex items-center gap-1.5 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
        Sırada Bekliyor
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
      OCR Başarısız
    </span>
  );
}

export const DocumentTiles: React.FC<DocumentTilesProps> = ({
  documents,
  subfolders,
  loading,
  isSearchMode,
  searchQuery,
  onSelectFolder,
  onOpenDocument,
  onOpenUpload,
  onClearSearch,
}) => {
  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label="Belgeler yükleniyor"
        className="max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 pb-16"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="md:col-span-2 h-[220px] bg-[#1F1B17] animate-pulse p-6 flex flex-col justify-between">
            <div className="h-7 w-2/3 bg-[#2E2720]" />
            <div className="h-4 w-1/3 bg-[#2E2720]" />
          </div>
          <div className="h-[220px] bg-[#1F1B17] animate-pulse p-6 flex flex-col justify-between">
            <div className="h-6 w-3/4 bg-[#2E2720]" />
            <div className="h-4 w-1/2 bg-[#2E2720]" />
          </div>
          <div className="h-[220px] bg-[#1F1B17] animate-pulse p-6 flex flex-col justify-between">
            <div className="h-6 w-3/4 bg-[#2E2720]" />
            <div className="h-4 w-1/2 bg-[#2E2720]" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Ders Notu Kütüphane Karoları"
      className="max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 pb-16 space-y-6"
    >
      {/* Subfolder Tiles (when browsing folders, not searching) */}
      {!isSearchMode && subfolders.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {subfolders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => onSelectFolder(folder.id)}
              className="metro-tile bg-[#26201A] hover:bg-[#332B23] border border-[#3E352C] p-4 text-left flex flex-col justify-between min-h-[108px] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xl font-light lowercase tracking-[-0.02em] text-[#F5EFE6] leading-tight line-clamp-2">
                  {folder.name}
                </span>
                <Folder className="w-4 h-4 text-[#D8973C] shrink-0 mt-1" strokeWidth={1.75} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#9C8D7B]">
                <span>
                  {folder.children.length > 0
                    ? `${folder.children.length} alt klasör`
                    : 'Alt rafı aç'}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Document Color-Field Tiles */}
      {documents.length === 0 ? (
        <div className="bg-[#1F1B17] border-2 border-[#3E352C] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8">
            <h2 className="text-3xl sm:text-4xl font-light lowercase text-[#F5EFE6]">
              {isSearchMode
                ? `"${searchQuery}" için eşleşen ders notu bulunamadı`
                : 'bu rafta henüz ders notu yok'}
            </h2>
            <p className="mt-3 text-base text-[#CBBBA6] max-w-[60ch] leading-relaxed">
              {isSearchMode
                ? 'Farklı bir anahtar kelime deneyebilir veya aramayı temizleyip klasör raflarına dönebilirsiniz. Yeni yüklenen belgeler OCR tamamlandığında tam metin aramasına dahil olur.'
                : 'İlk PDF ders slaytını veya el yazısı defter fotoğrafını yüklediğinizde arka plan kuyruğu metni otomatik çıkarır ve tüm sınıf için aranabilir hale getirir.'}
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            {isSearchMode ? (
              <button
                type="button"
                onClick={onClearSearch}
                className="metro-tile bg-[#EFE7DA] text-[#161412] px-6 py-4 text-base font-semibold cursor-pointer"
              >
                Aramayı Temizle
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenUpload}
                className="metro-tile bg-[#1E5B42] hover:bg-[#246B4E] text-[#F5EFE6] px-6 py-4 text-base font-semibold inline-flex items-center gap-3 cursor-pointer"
              >
                <Upload className="w-5 h-5" strokeWidth={1.75} />
                <span>Bu Rafa İlk Notu Yükle</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          {(() => {
            const desktopSpans = buildDesktopSpans(documents.length);
            return documents.map((doc, idx) => {
              const palette = resolveTilePalette(doc, idx);
              const colSpan = desktopSpans[idx] ?? 6;
              const isWideTile = colSpan >= 5;
              const isImage = doc.mimeType.startsWith('image/');

              return (
                <button
                  key={doc.id}
                  type="button"
                  title={doc.title}
                  onClick={() => onOpenDocument(doc)}
                  className={`metro-tile ${palette.bg} ${palette.text} ${SPAN_CLASS_MAP[colSpan]} p-6 text-left flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                    colSpan >= 6 ? 'min-h-[236px]' : 'min-h-[216px]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`${palette.motif} absolute top-0 right-0 w-28 h-24 opacity-15 pointer-events-none`}
                  />

                  {/* Heading speaks directly — Metro light display voice, zero eyebrow */}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <h3
                      className={`font-light tracking-[-0.025em] leading-[1.15] break-words line-clamp-3 ${
                        colSpan >= 6 ? 'text-2xl sm:text-[1.8rem]' : 'text-[1.35rem] sm:text-2xl'
                      }`}
                    >
                      {stripDisplayExtension(doc.title)}
                    </h3>

                    <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                      {doc.isLocked && (
                        <span
                          title="Kilitli belge"
                          className={`p-1.5 ${palette.chipBg}`}
                        >
                          <Lock className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                      )}
                      <span className={`p-1.5 ${palette.chipBg}`}>
                        {isImage ? (
                          <ImageIcon className="w-4 h-4" strokeWidth={1.75} />
                        ) : (
                          <FileText className="w-4 h-4" strokeWidth={1.75} />
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Excerpt preview on wide tiles when extracted OCR text exists */}
                  {isWideTile && doc.textContent && (
                    <p className={`relative z-10 mt-3 text-sm leading-relaxed line-clamp-2 ${palette.subText}`}>
                      {doc.textContent.slice(0, 165)}
                    </p>
                  )}

                  {/* Bottom Metadata Strip */}
                  <div className="relative z-10 mt-6 pt-3.5 border-t border-current/15 flex items-center justify-between gap-3 text-xs">
                    <div className={`flex items-center gap-2 min-w-0 ${palette.subText}`}>
                      <span className={`tabular-data px-2 py-0.5 font-semibold whitespace-nowrap ${palette.chipBg}`}>
                        {formatMimeBadge(doc.mimeType)}
                      </span>
                      {doc.size !== undefined && (
                        <span className="tabular-data whitespace-nowrap">{formatBytes(doc.size)}</span>
                      )}
                      {isWideTile && doc.createdAt && (
                        <span className="hidden md:inline whitespace-nowrap">
                          {formatDateTR(doc.createdAt)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {renderStatusLabel(doc)}
                      <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    </div>
                  </div>
                </button>
              );
            });
          })()}
        </div>
      )}
    </section>
  );
};
