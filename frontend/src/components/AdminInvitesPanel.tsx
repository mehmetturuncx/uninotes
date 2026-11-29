import React, { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Loader2, Plus, RefreshCw, X } from 'lucide-react';
import { api } from '../lib/api';
import { formatDateTR } from '../lib/format';
import type { InviteCodeItem } from '../types/api';

interface AdminInvitesPanelProps {
  onClose: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export const AdminInvitesPanel: React.FC<AdminInvitesPanelProps> = ({
  onClose,
  onNotify,
}) => {
  const [invites, setInvites] = useState<InviteCodeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [count, setCount] = useState<number>(5);
  const [filter, setFilter] = useState<'unused' | 'used' | 'all'>('unused');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadInvites = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminInvites();
      setInvites(res.invites);
    } catch (err: any) {
      onNotify(err?.message || 'Davet kodları alınamadı.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvites();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      onNotify('Üretilecek kod adedi 1 ile 100 arasında olmalıdır.', 'error');
      return;
    }
    setCreating(true);
    try {
      const res = await api.createAdminInvites(count);
      setInvites((prev) => [...res.invites, ...prev]);
      setFilter('unused');
      onNotify(`${res.count} adet yeni davet kodu üretildi.`, 'success');
    } catch (err: any) {
      onNotify(err?.message || 'Davet kodu üretilemedi.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const copyText = async (text: string, marker: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(marker);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Panoya kopyalanamadı.', 'error');
    }
  };

  const unusedInvites = invites.filter((i) => !i.isUsed);
  const usedInvites = invites.filter((i) => i.isUsed);
  const visibleInvites =
    filter === 'unused' ? unusedInvites : filter === 'used' ? usedInvites : invites;

  return (
    <section
      aria-label="Yönetici Davet Kodu Paneli"
      className="max-w-[1440px] mx-auto px-5 sm:px-9 lg:px-12 pb-8"
    >
      <div className="bg-[#1F1B17] border-2 border-[#D8973C] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3E352C] pb-5">
          <div>
            <h2 className="text-3xl font-light lowercase text-[#F5EFE6]">
              yönetici davet kodu masası
            </h2>
            <p className="mt-1.5 text-sm text-[#CBBBA6]">
              Sınıf arkadaşlarınızın kütüphaneye katılması için tek kullanımlık 6 haneli davet
              kodları üretin ve paylaşın.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadInvites}
              title="Listeyi yenile"
              className="p-2.5 bg-[#141210] border border-[#463D34] text-[#CBBBA6] hover:text-[#F5EFE6] cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yönetici panelini kapat"
              className="p-2.5 bg-[#141210] border border-[#463D34] text-[#CBBBA6] hover:text-[#F5EFE6] cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Batch Generator Form */}
        <form
          onSubmit={handleGenerate}
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end bg-[#141210] p-5 border border-[#342C24]"
        >
          <div className="lg:col-span-5">
            <label
              htmlFor="invite-batch-count"
              className="block text-xs font-semibold text-[#CBBBA6] mb-2"
            >
              Üretilecek Kod Sayısı (1 – 100)
            </label>
            <div className="flex items-center gap-2">
              {[1, 5, 10, 25].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCount(preset)}
                  className={`tabular-data px-3 py-2 text-sm font-semibold border cursor-pointer ${
                    count === preset
                      ? 'bg-[#D8973C] text-[#141210] border-[#D8973C]'
                      : 'bg-[#1F1B17] text-[#CBBBA6] border-[#463D34] hover:text-[#F5EFE6]'
                  }`}
                >
                  +{preset}
                </button>
              ))}
              <input
                id="invite-batch-count"
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value || '1', 10))}
                className="tabular-data w-24 bg-[#1F1B17] border-2 border-[#463D34] focus:border-[#D8973C] px-3 py-1.5 text-sm text-[#F5EFE6] outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-4">
            <button
              type="submit"
              disabled={creating}
              className="metro-tile w-full bg-[#1E5B42] hover:bg-[#246B4E] disabled:opacity-60 text-[#F5EFE6] px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Plus className="w-4 h-4" strokeWidth={1.75} />
              )}
              <span>{count} Adet Davet Kodu Üret</span>
            </button>
          </div>

          <div className="lg:col-span-3">
            <button
              type="button"
              disabled={unusedInvites.length === 0}
              onClick={() =>
                copyText(
                  unusedInvites.map((i) => i.code).join('\n'),
                  '__ALL_UNUSED__'
                )
              }
              className="w-full bg-[#EFE7DA] hover:bg-[#F6F0E6] disabled:opacity-40 text-[#161412] px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copiedId === '__ALL_UNUSED__' ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                  <span>Tüm Boş Kodlar Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" strokeWidth={1.75} />
                  <span>Boş Kodları Kopyala ({unusedInvites.length})</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('unused')}
            className={`px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
              filter === 'unused'
                ? 'bg-[#1E5B42] text-[#F5EFE6] border-[#1E5B42]'
                : 'bg-[#141210] text-[#CBBBA6] border-[#342C24]'
            }`}
          >
            Kullanılabilir ({unusedInvites.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('used')}
            className={`px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
              filter === 'used'
                ? 'bg-[#223548] text-[#F5EFE6] border-[#223548]'
                : 'bg-[#141210] text-[#CBBBA6] border-[#342C24]'
            }`}
          >
            Kullanılmış ({usedInvites.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
              filter === 'all'
                ? 'bg-[#EFE7DA] text-[#161412] border-[#EFE7DA]'
                : 'bg-[#141210] text-[#CBBBA6] border-[#342C24]'
            }`}
          >
            Tümü ({invites.length})
          </button>
        </div>

        {/* Invite Tiles Grid */}
        {loading ? (
          <div className="py-8 text-sm text-[#9C8D7B] flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
            <span>Davet kodları yükleniyor...</span>
          </div>
        ) : visibleInvites.length === 0 ? (
          <div className="p-6 bg-[#141210] border border-[#342C24] text-sm text-[#9C8D7B]">
            Bu görünümde davet kodu bulunmuyor. Yukarıdan yeni kod üretebilirsiniz.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-[320px] overflow-y-auto pr-1">
            {visibleInvites.map((inv) => (
              <button
                key={inv.id}
                type="button"
                disabled={inv.isUsed}
                onClick={() => copyText(inv.code, inv.id)}
                className={`p-3.5 text-left border flex flex-col justify-between gap-2 ${
                  inv.isUsed
                    ? 'bg-[#141210] border-[#2C251F] text-[#7D7061] cursor-default'
                    : 'metro-tile bg-[#26201A] hover:bg-[#1E5B42] border-[#463D34] text-[#F5EFE6] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-data text-base font-semibold tracking-wider">
                    {inv.code}
                  </span>
                  {!inv.isUsed ? (
                    copiedId === inv.id ? (
                      <Check className="w-4 h-4 text-[#D8973C]" strokeWidth={1.75} />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5 text-[#D8973C]" strokeWidth={1.75} />
                    )
                  ) : null}
                </div>
                <div className="text-[11px] flex items-center justify-between opacity-80">
                  <span>{inv.isUsed ? 'Kullanıldı' : 'Kopyala'}</span>
                  <span>{formatDateTR(inv.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
