import React from 'react';
import { Loader2, Search, Upload, X } from 'lucide-react';

export type DocFilter = 'all' | 'pdf' | 'image' | 'summarized' | 'locked';

interface SearchCommandBarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  isSearching: boolean;
  activeFilter: DocFilter;
  totalCount: number;
  uploadOpen: boolean;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  onFilterChange: (filter: DocFilter) => void;
  onToggleUpload: () => void;
}

const FILTERS: { id: DocFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'pdf', label: 'PDF Notlar' },
  { id: 'image', label: 'Defter Fotoğrafları' },
  { id: 'summarized', label: 'AI Özeti Hazır' },
  { id: 'locked', label: 'Kilitli Belgeler' },
];

export const SearchCommandBar: React.FC<SearchCommandBarProps> = ({
  searchInputRef,
  searchQuery,
  isSearching,
  activeFilter,
  totalCount,
  uploadOpen,
  onSearchChange,
  onClearSearch,
  onFilterChange,
  onToggleUpload,
}) => {
  return (
    <section
      aria-label="Katalog Arama ve Hızlı Eylemler"
      className="max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 pt-7 pb-5"
    >
      {/* Prominent Focal Search & Upload Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-9 relative bg-[#1F1B17] border-2 border-[#5A4D40] focus-within:border-[#D8973C] focus-within:bg-[#25201B] transition-colors flex items-center">
          <div className="pl-5 pr-3 text-[#D8973C] flex items-center pointer-events-none">
            {isSearching ? (
              <Loader2 className="w-6 h-6 animate-spin" strokeWidth={1.75} />
            ) : (
              <Search className="w-6 h-6" strokeWidth={1.75} />
            )}
          </div>

          <input
            ref={searchInputRef}
            id="vault-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tüm kütüphanede ders adı, kavram veya el yazısı OCR metni ara..."
            aria-label="Tüm kütüphanede ders notu veya OCR metni ara"
            className="w-full bg-transparent py-5 pr-4 text-base sm:text-2xl font-light text-[#F5EFE6] placeholder:text-[#8E7F6D] outline-none"
          />

          <div className="pr-4 flex items-center gap-2 shrink-0">
            {searchQuery ? (
              <button
                type="button"
                onClick={onClearSearch}
                className="px-3 py-1.5 bg-[#332C25] hover:bg-[#463D34] text-xs font-semibold text-[#F5EFE6] flex items-center gap-1.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Temizle</span>
              </button>
            ) : (
              <kbd className="hidden sm:inline-block tabular-data text-xs px-2.5 py-1 bg-[#141210] border border-[#3E352C] text-[#9C8D7B]">
                / veya Ctrl+K
              </kbd>
            )}
          </div>
        </div>

        <button
          id="vault-upload-trigger"
          type="button"
          onClick={onToggleUpload}
          className={`metro-tile lg:col-span-3 px-6 py-5 text-left flex items-center justify-between cursor-pointer ${
            uploadOpen
              ? 'bg-[#A44822] text-[#F5EFE6]'
              : 'bg-[#1E5B42] hover:bg-[#246B4E] text-[#F5EFE6]'
          }`}
        >
          <div>
            <div className="text-xl sm:text-2xl font-light lowercase leading-none">
              {uploadOpen ? 'yüklemeyi kapat' : 'ders notu yükle'}
            </div>
            <div className="text-xs text-[#CFE5DC] mt-1.5">
              PDF veya fotoğraf · maks. 20 MB
            </div>
          </div>
          {uploadOpen ? (
            <X className="w-6 h-6 shrink-0" strokeWidth={1.75} />
          ) : (
            <Upload className="w-6 h-6 shrink-0" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Filter Strip & Count */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => {
            const selected = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterChange(f.id)}
                className={`px-3.5 py-1.5 text-sm font-medium border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#EFE7DA] text-[#161412] border-[#EFE7DA] font-semibold'
                    : 'bg-[#1A1714] text-[#CBBBA6] border-[#342C24] hover:border-[#5A4D40] hover:text-[#F5EFE6]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="tabular-data text-xs text-[#9C8D7B]">
          {searchQuery.trim()
            ? `"${searchQuery.trim()}" için ${totalCount} eşleşme (yazım toleranslı)`
            : `${totalCount} kayıt listeleniyor`}
        </div>
      </div>
    </section>
  );
};
