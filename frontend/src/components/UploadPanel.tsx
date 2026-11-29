import React, { useRef, useState } from 'react';
import { FileUp, Image as ImageIcon, Loader2, UploadCloud, X } from 'lucide-react';
import { formatBytes, type FolderNode } from '../lib/format';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 20 * 1024 * 1024;

interface UploadPanelProps {
  activeFolderId: string | null;
  flatOrderedFolders: FolderNode[];
  onUpload: (file: File, folderId: string | null) => Promise<void>;
  onClose: () => void;
}

export const UploadPanel: React.FC<UploadPanelProps> = ({
  activeFolderId,
  flatOrderedFolders,
  onUpload,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFolderId, setTargetFolderId] = useState<string>(activeFolderId || '__ROOT__');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndPick = (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError('Yalnızca PDF, JPG, PNG veya WebP formatında ders notu yükleyebilirsiniz.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setLocalError(`Seçilen dosya (${formatBytes(file.size)}) 20 MB sınırını aşıyor.`);
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setLocalError('Lütfen önce bir PDF veya ders notu fotoğrafı seçin.');
      return;
    }
    setLocalError(null);
    setUploading(true);
    try {
      const resolvedFolder = targetFolderId === '__ROOT__' ? null : targetFolderId;
      await onUpload(selectedFile, resolvedFolder);
      setSelectedFile(null);
      onClose();
    } catch (err: any) {
      setLocalError(err?.message || 'Yükleme başarısız oldu.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section
      aria-label="Yeni Ders Notu Yükleme Bölmesi"
      className="max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 pb-6"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-[#1F1B17] border-2 border-[#1E5B42] p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            validateAndPick(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`lg:col-span-7 border-2 border-dashed p-6 flex flex-col justify-center items-center text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-[#D8973C] bg-[#2A231C]'
              : selectedFile
                ? 'border-[#1E5B42] bg-[#182620]'
                : 'border-[#4A4035] bg-[#141210] hover:border-[#CBBBA6]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            onChange={(e) => validateAndPick(e.target.files?.[0])}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex flex-col items-center gap-2">
              {selectedFile.type === 'application/pdf' ? (
                <FileUp className="w-8 h-8 text-[#CFE5DC]" strokeWidth={1.75} />
              ) : (
                <ImageIcon className="w-8 h-8 text-[#D8973C]" strokeWidth={1.75} />
              )}
              <div className="text-lg font-semibold text-[#F5EFE6] break-all">
                {selectedFile.name}
              </div>
              <div className="tabular-data text-xs text-[#CFE5DC]">
                {formatBytes(selectedFile.size)} · Değiştirmek için tıklayın
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <UploadCloud className="w-8 h-8 text-[#D8973C]" strokeWidth={1.75} />
              <div className="text-lg font-semibold text-[#F5EFE6]">
                PDF veya defter fotoğrafını buraya bırakın ya da seçin
              </div>
              <p className="text-xs text-[#9C8D7B] max-w-[46ch]">
                Desteklenen formatlar: PDF, JPG, PNG, WebP (maks. 20 MB). Yüklenen not arka planda
                otomatik olarak OCR/Vision okuma kuyruğuna alınır.
              </p>
            </div>
          )}
        </div>

        {/* Target Folder & Submit */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-2xl font-light lowercase text-[#F5EFE6]">
                arşive yeni kayıt ekle
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yükleme bölmesini kapat"
                className="p-1.5 text-[#9C8D7B] hover:text-[#F5EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <label
              htmlFor="upload-target-folder"
              className="block text-xs font-semibold text-[#CBBBA6] mb-1.5"
            >
              Yerleştirilecek Klasör
            </label>
            <select
              id="upload-target-folder"
              value={targetFolderId}
              onChange={(e) => setTargetFolderId(e.target.value)}
              className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-3.5 py-3 text-sm text-[#F5EFE6] outline-none"
            >
              <option value="__ROOT__">Kök Arşiv (Klasörsüz)</option>
              {flatOrderedFolders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.pathLabel}
                </option>
              ))}
            </select>

            {localError && (
              <div
                role="alert"
                className="mt-3 bg-[#7F2323] border border-[#A93838] p-3 text-xs text-[#F9E3E3]"
              >
                {localError}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="metro-tile w-full bg-[#1E5B42] hover:bg-[#246B4E] disabled:opacity-50 text-[#F5EFE6] px-5 py-4 text-base font-semibold flex items-center justify-between cursor-pointer"
          >
            <span>
              {uploading ? 'Bulut depoya yükleniyor ve sıraya alınıyor...' : 'Notu Kütüphaneye Yükle'}
            </span>
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
            ) : (
              <FileUp className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </form>
    </section>
  );
};
