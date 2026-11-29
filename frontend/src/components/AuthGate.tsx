import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  FileSearch,
  KeyRound,
  Loader2,
  ScanText,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api';
import type { AuthUser } from '../types/api';

interface AuthGateProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
  isServerWakingUp: boolean;
  sessionExpiredNotice: string | null;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  onAuthenticated,
  isServerWakingUp,
  sessionExpiredNotice,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (!password) {
      setError('Lütfen şifrenizi girin.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Kayıt şifresi en az 6 karakter olmalıdır.');
      return;
    }
    if (mode === 'register' && !inviteCode.trim()) {
      setError('Kayıt için tek kullanımlık davet kodunuzu girin.');
      return;
    }

    setLoading(true);

    try {
      const response =
        mode === 'login'
          ? await api.login(trimmedEmail, password)
          : await api.register(trimmedEmail, password, inviteCode.trim().toUpperCase());

      onAuthenticated(response.token, response.user);
    } catch (err: any) {
      setError(err?.message || 'İşlem sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141210] text-[#F5EFE6] flex flex-col justify-between">
      <main
        id="vault-entry-thesis"
        className="w-full max-w-[1400px] mx-auto px-5 sm:px-10 lg:px-14 py-6 sm:py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-12 lg:gap-y-7 items-start flex-1"
      >
        {/* Top-Left: Panoramic Library Identity (Zero pre-heading kicker) */}
        <section className="lg:col-span-7 lg:row-start-1">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 sm:w-14 sm:h-14 bg-[#1E5B42] flex items-center justify-center text-[#F5EFE6] shrink-0">
              <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-[4.75rem] font-light tracking-[-0.04em] leading-[0.95] lowercase text-[#F5EFE6]">
              uninotes
            </h1>
          </div>

          <p className="mt-4 sm:mt-5 text-sm sm:text-xl font-light leading-relaxed text-[#CBBBA6] max-w-[60ch]">
            Davetiyeli ortak ders notu kütüphanesi: sohbet gruplarında kaybolan PDF slaytları ve el
            yazısı defter fotoğraflarını tek arşivde toplayın, yazım hatalarına takılmadan arayın ve
            sınav öncesi maddeler halinde özetleyin.
          </p>
        </section>

        {/* Right (Desktop) / Immediate Second (Mobile): Square-Edged Library Gate Form */}
        <section className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:self-start bg-[#1F1B17] border-2 border-[#3E352C] p-5 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Pivot Mode Switch */}
            <div className="flex items-baseline gap-5 sm:gap-7 border-b border-[#3E352C] pb-4 mb-5 sm:pb-5 sm:mb-7">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`whitespace-nowrap text-2xl sm:text-4xl font-light tracking-[-0.03em] lowercase transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'text-[#F5EFE6]'
                    : 'text-[#8B7D6B] hover:text-[#CBBBA6]'
                }`}
              >
                giriş yap
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`whitespace-nowrap text-2xl sm:text-4xl font-light tracking-[-0.03em] lowercase transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'text-[#F5EFE6]'
                    : 'text-[#8B7D6B] hover:text-[#CBBBA6]'
                }`}
              >
                davetle kayıt
              </button>
            </div>

            {sessionExpiredNotice && (
              <div
                role="status"
                className="mb-4 sm:mb-5 bg-[#223548] border border-[#3B5978] p-3.5 sm:p-4 text-sm text-[#CEDBE8]"
              >
                {sessionExpiredNotice}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 sm:mb-5 bg-[#7F2323] border border-[#A93838] p-3.5 sm:p-4 text-sm text-[#F9E3E3]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-semibold text-[#CBBBA6] mb-1.5 sm:mb-2"
                >
                  Üniversite veya Kişisel E-posta
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ogrenci@kampus.edu.tr"
                  className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-4 py-3 sm:py-3.5 text-base text-[#F5EFE6] placeholder:text-[#7D7061] outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-semibold text-[#CBBBA6] mb-1.5 sm:mb-2"
                >
                  Şifre
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 6 : 1}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'En az 6 karakter' : 'Şifreniz'}
                    className="w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#1E5B42] px-4 py-3 sm:py-3.5 pr-12 text-base text-[#F5EFE6] placeholder:text-[#7D7061] outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#9C8D7B] hover:text-[#F5EFE6] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-invite"
                    className="block text-sm font-semibold text-[#CBBBA6] mb-1.5 sm:mb-2"
                  >
                    Tek Kullanımlık Davet Kodu
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-4 h-4 text-[#D8973C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.75}
                    />
                    <input
                      id="auth-invite"
                      type="text"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="Örn: A1B2C3"
                      className="tabular-data w-full bg-[#141210] border-2 border-[#463D34] focus:border-[#D8973C] pl-11 pr-4 py-3 sm:py-3.5 text-base tracking-wider text-[#F5EFE6] placeholder:text-[#7D7061] outline-none transition-colors"
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#9C8D7B] leading-relaxed">
                    Davet kodunu arşiv yöneticisinden alabilirsiniz. Boş bir veritabanına kaydolan
                    ilk kullanıcı otomatik olarak yönetici yetkisi alır.
                  </p>
                </div>
              )}

              <button
                id="auth-submit-btn"
                type="submit"
                disabled={loading}
                className="metro-tile w-full bg-[#1E5B42] hover:bg-[#246B4E] disabled:opacity-60 text-[#F5EFE6] px-6 py-3.5 sm:py-4 text-base sm:text-lg font-semibold flex items-center justify-between cursor-pointer mt-1 sm:mt-2"
              >
                <span>
                  {loading
                    ? mode === 'login'
                      ? 'Giriş yapılıyor...'
                      : 'Kayıt tamamlanıyor...'
                    : mode === 'login'
                      ? 'Kütüphaneye Gir'
                      : 'Davet Koduyla Kaydol'}
                </span>
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <ArrowRight className="w-5 h-5" strokeWidth={1.75} />
                )}
              </button>
            </form>

            {isServerWakingUp && (
              <div
                role="status"
                className="mt-5 bg-[#8A5614] text-[#F5EFE6] p-4 text-sm leading-relaxed flex items-start gap-3"
              >
                <Loader2 className="w-4 h-4 animate-spin shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>
                  Kütüphane sunucusu uyandırılıyor. Ücretsiz bulut uykusu nedeniyle ilk bağlantı
                  30–50 saniye sürebilir; lütfen sayfayı kapatmayın.
                </span>
              </div>
            )}
          </div>

          <div className="pt-5 mt-5 sm:pt-6 sm:mt-6 border-t border-[#3E352C] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9C8D7B]">
            <span>Davetiyeli ortak arşiv · PDF, JPG, PNG, WebP (maks. 20 MB)</span>
            <span className="tabular-data">SHA-256 korumalı</span>
          </div>
        </section>

        {/* Bottom-Left: Flat Color-Field Mechanism Tiles (Zero rounded corners, zero eyebrows) */}
        <section
          aria-label="Kütüphane Özellikleri"
          className="lg:col-span-7 lg:row-start-2 lg:self-end grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div className="bg-[#1E5B42] p-6 sm:col-span-2 relative overflow-hidden flex flex-col justify-between min-h-[168px]">
            <div
              aria-hidden="true"
              className="motif-pinstripe absolute top-0 right-0 w-36 h-24 text-[#F5EFE6] opacity-15 pointer-events-none"
            />
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl sm:text-[1.65rem] font-light tracking-[-0.02em] lowercase text-[#F5EFE6]">
                yazım toleranslı katalog araması
              </h2>
              <FileSearch className="w-6 h-6 text-[#CFE5DC] shrink-0" strokeWidth={1.75} />
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-[#CFE5DC] max-w-[62ch]">
              Başlıklarda ve okunan ders notu metinlerinde Türkçe karakter veya harf hatası
              yapsanız bile aradığınız teoremi saniyeler içinde bulur.
            </p>
          </div>

          <div className="bg-[#A44822] p-6 relative overflow-hidden flex flex-col justify-between min-h-[168px]">
            <div
              aria-hidden="true"
              className="motif-dots absolute top-2 right-2 w-24 h-24 text-[#F5EFE6] opacity-20 pointer-events-none"
            />
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-light tracking-[-0.02em] lowercase text-[#F5EFE6]">
                hibrit ocr &amp; el yazısı okuma
              </h2>
              <ScanText className="w-5 h-5 text-[#F8E6DE] shrink-0" strokeWidth={1.75} />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#F8E6DE]">
              Dijital PDF ve net baskıları yerel motorla okur; taranmış veya el yazısı defter
              sayfalarında otomatik olarak Gemini Vision analizine geçer.
            </p>
          </div>

          <div className="bg-[#EFE7DA] text-[#161412] p-6 relative overflow-hidden flex flex-col justify-between min-h-[168px]">
            <div
              aria-hidden="true"
              className="motif-slash absolute top-2 right-2 w-24 h-24 text-[#161412] opacity-10 pointer-events-none"
            />
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-light tracking-[-0.02em] lowercase text-[#161412]">
                önbellekli akademik özet
              </h2>
              <Sparkles className="w-5 h-5 text-[#1E5B42] shrink-0" strokeWidth={1.75} />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#4C433A]">
              Bir ders notu ilk kez özetlendiğinde kütüphane belleğine kaydedilir; sonraki tüm
              öğrenciler kota harcamadan anında okur.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
