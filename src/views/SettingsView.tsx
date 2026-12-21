import React, { useEffect, useState } from 'react';
import {
  Cloud,
  Copy,
  Download,
  Laptop,
  LogIn,
  LogOut,
  Palette,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Upload,
  User,
  Zap,
} from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { AccentTheme } from '../types';
import { SUPABASE_SCHEMA_SQL, getSupabaseClient } from '../services/supabaseSync';
import { cn } from '../utils/helpers';
import { t } from '../utils/i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const ACCENTS: Array<{ id: AccentTheme; label: string; grad: string }> = [
  { id: 'cyan', label: 'Cyan Cyber', grad: 'linear-gradient(135deg,#22d3ee,#8b5cf6)' },
  { id: 'violet', label: 'Violet Pulse', grad: 'linear-gradient(135deg,#a78bfa,#ec4899)' },
  { id: 'emerald', label: 'Emerald Matrix', grad: 'linear-gradient(135deg,#34d399,#22d3ee)' },
  { id: 'amber', label: 'Amber Solar', grad: 'linear-gradient(135deg,#fbbf24,#f97316)' },
];

export const SettingsView: React.FC = () => {
  const {
    state,
    syncStatus,
    syncError,
    updateProfile,
    setLanguage,
    setAccentTheme,
    updateSyncConfig,
    signOutFromCloud,
    manualPushSync,
    manualPullSync,
    resetDemoData,
    exportJson,
    importJson,
    notify,
  } = useDola();
  const lang = state.language;

  const [sbUrl, setSbUrl] = useState(state.sync.supabaseUrl);
  const [sbKey, setSbKey] = useState(state.sync.supabaseAnonKey);
  const [email, setEmail] = useState(state.sync.userEmail || '');
  const [password, setPassword] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleSaveSupabaseKeys = () => {
    updateSyncConfig({ supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() });
    notify(t(lang, 'تم حفظ إعدادات الربط المجاني.', 'Supabase config saved!'));
  };

  const handleAuth = async (mode: 'signin' | 'signup') => {
    const client = getSupabaseClient({
      enabled: true,
      autoSync: true,
      supabaseUrl: sbUrl.trim(),
      supabaseAnonKey: sbKey.trim(),
    });
    if (!client) {
      notify(t(lang, 'أدخل URL و Anon Key أولاً', 'Enter Supabase URL & Anon Key first'), 'error');
      return;
    }
    setSyncBusy(true);
    try {
      const res =
        mode === 'signin'
          ? await client.auth.signInWithPassword({ email, password })
          : await client.auth.signUp({ email, password });
      if (res.error) throw res.error;
      updateSyncConfig({
        enabled: true,
        autoSync: true,
        supabaseUrl: sbUrl.trim(),
        supabaseAnonKey: sbKey.trim(),
        userEmail: email,
      });
      notify(
        mode === 'signin'
          ? t(lang, 'تم تسجيل الدخول بنجاح!', 'Signed in successfully!')
          : t(lang, 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني.', 'Account created! Check email to confirm.')
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Auth error', 'error');
    } finally {
      setSyncBusy(false);
    }
  };

  const handlePush = async () => {
    setSyncBusy(true);
    updateSyncConfig({ supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() });
    await manualPushSync();
    setSyncBusy(false);
  };

  const handlePull = async () => {
    setSyncBusy(true);
    updateSyncConfig({ supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() });
    await manualPullSync();
    setSyncBusy(false);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importJson(String(reader.result || ''));
      notify(
        ok
          ? t(lang, 'تم استيراد النسخة الاحتياطية بنجاح!', 'Backup imported successfully!')
          : t(lang, 'ملف JSON غير صالح', 'Invalid JSON file'),
        ok ? 'success' : 'error'
      );
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-black text-white">
          {t(lang, 'الحساب، المزامنة المجانية والتثبيت', 'Account, Free Sync & Cross-Platform')}
        </h1>
        <p className="text-xs text-slate-400">
          {t(
            lang,
            'مجاني 100% للاستخدام الشخصي باسمك — يعمل Offline فوراً مع مزامنة سحابية مجانية بين الويب والموبايل والديسكتوب',
            '100% free forever for personal use — works offline immediately with optional free cloud sync'
          )}
        </p>
      </div>

      {/* Profile & Appearance */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="glass space-y-4 rounded-2xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <User className="h-4 w-4 text-cyan-400" />
            {t(lang, 'الملف الشخصي', 'Personal Profile')}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">{t(lang, 'الاسم', 'Name')}</label>
              <input
                value={state.profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">{t(lang, 'المعرف', 'Handle')}</label>
              <input
                dir="ltr"
                value={state.profile.handle}
                onChange={(e) => updateProfile({ handle: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 font-mono text-xs text-cyan-200 outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-400">{t(lang, 'التخصص', 'Role')}</label>
            <input
              value={state.profile.role}
              onChange={(e) => updateProfile({ role: e.target.value })}
              className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-semibold text-slate-300">{t(lang, 'لغة الواجهة', 'UI Language')}</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setLanguage('ar')}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-bold',
                  lang === 'ar' ? 'bg-[var(--accent-primary)] text-slate-950' : 'bg-white/5 text-slate-400'
                )}
              >
                العربية RTL
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-bold',
                  lang === 'en' ? 'bg-[var(--accent-primary)] text-slate-950' : 'bg-white/5 text-slate-400'
                )}
              >
                English LTR
              </button>
            </div>
          </div>
        </section>

        {/* Theme Switcher */}
        <section className="glass space-y-4 rounded-2xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Palette className="h-4 w-4 text-violet-400" />
            {t(lang, 'ألوان الإضاءة النيون (Accent Theme)', 'Neon Accent Theme')}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {ACCENTS.map((ac) => (
              <button
                key={ac.id}
                onClick={() => setAccentTheme(ac.id)}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3 text-start transition-all',
                  state.accentTheme === ac.id
                    ? 'border-white/40 bg-white/10'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                )}
              >
                <span className="h-8 w-8 shrink-0 rounded-lg" style={{ background: ac.grad }} />
                <span className="text-xs font-bold text-white">{ac.label}</span>
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <ShieldCheck className="mb-1 inline-block h-4 w-4" />{' '}
            {t(
              lang,
              'كل بياناتك محفوظة حالياً تلقائياً في جهازك بدون أي اشتراك أو تكلفة.',
              'All your data is currently persisted locally on your device at zero cost.'
            )}
          </div>
        </section>
      </div>

      {/* Free Cloud Sync (Supabase Free Tier) */}
      <section className="glass space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <Cloud className="h-4 w-4 text-cyan-400" />
              {t(lang, 'المزامنة السحابية المجانية عبر حسابك (Supabase Free Tier)', 'Free Multi-Device Cloud Sync (Supabase)')}
            </h2>
            <p className="text-xs text-slate-400">
              {t(
                lang,
                'أنشئ مشروع مجاني على supabase.com (مجاني للأبد لمستخدم واحد) ثم الصق البيانات هنا لتصل لحاجتك من الموبايل والويب والديسكتوب.',
                'Create a free Supabase project (free forever for 1 user), paste keys below, and sync across Web, Mobile & Desktop.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {state.sync.lastSyncedAt && (
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[10px] text-emerald-300">
                Synced: {new Date(state.sync.lastSyncedAt).toLocaleTimeString()}
              </span>
            )}
            <span
              className={cn(
                'rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase',
                syncStatus === 'synced' && 'bg-emerald-500/15 text-emerald-300',
                syncStatus === 'syncing' && 'bg-cyan-500/15 text-cyan-300',
                syncStatus === 'offline' && 'bg-amber-500/15 text-amber-300',
                syncStatus === 'error' && 'bg-rose-500/15 text-rose-300',
                syncStatus === 'local' && 'bg-white/10 text-slate-300'
              )}
            >
              {syncStatus}
            </span>
          </div>
        </div>

        {/* Auto-Sync Toggle Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.06] p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
              <Zap className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                {t(
                  lang,
                  'المزامنة التلقائية الفورية (Auto-Sync + Realtime)',
                  'Automatic Two-Way Sync (Auto-Sync + Realtime)'
                )}
              </p>
              <p className="text-[11px] text-slate-300">
                {t(
                  lang,
                  'أي تعديل أو فيديو تحفظه يترفع للسحابة تلقائياً بعد 1.8 ثانية، ويظهر فوراً في كل أجهزتك المفتوحة بدون ضغط أي زر.',
                  'Every save auto-uploads after 1.8s and streams live to your other devices via Supabase Realtime.'
                )}
              </p>
              {syncError && <p className="mt-1 text-[11px] text-rose-300">{syncError}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !state.sync.autoSync;
              updateSyncConfig({ autoSync: next });
              notify(
                next
                  ? t(lang, 'تم تفعيل المزامنة التلقائية ⚡', 'Auto-Sync enabled ⚡')
                  : t(lang, 'تم إيقاف المزامنة التلقائية (يدوي فقط).', 'Auto-Sync paused (manual mode).'),
                'info'
              );
            }}
            className={cn(
              'relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors',
              state.sync.autoSync
                ? 'border-cyan-400/60 bg-cyan-500/35'
                : 'border-white/15 bg-white/10'
            )}
          >
            <span
              className={cn(
                'inline-block h-5 w-5 rounded-full bg-white shadow transition-transform',
                state.sync.autoSync
                  ? lang === 'ar'
                    ? '-translate-x-6.5'
                    : 'translate-x-6.5'
                  : lang === 'ar'
                    ? '-translate-x-1'
                    : 'translate-x-1'
              )}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            dir="ltr"
            value={sbUrl}
            onChange={(e) => setSbUrl(e.target.value)}
            placeholder="https://xxxxx.supabase.co"
            className="rounded-xl border border-white/12 bg-black/40 px-3 py-2 font-mono text-xs text-cyan-200 outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            dir="ltr"
            type="password"
            value={sbKey}
            onChange={(e) => setSbKey(e.target.value)}
            placeholder="Supabase Anon Public Key"
            className="rounded-xl border border-white/12 bg-black/40 px-3 py-2 font-mono text-xs text-cyan-200 outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            dir="ltr"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="dola@email.com"
            className="rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
          />
          <input
            dir="ltr"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
          />
          <div className="flex gap-2">
            <button
              disabled={syncBusy}
              onClick={() => handleAuth('signin')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t(lang, 'دخول', 'Sign In')}
            </button>
            <button
              disabled={syncBusy}
              onClick={() => handleAuth('signup')}
              className="flex-1 rounded-xl border border-cyan-500/30 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
            >
              {t(lang, 'تسجيل', 'Sign Up')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSaveSupabaseKeys}
            className="rounded-xl border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            {t(lang, 'حفظ المفاتيح', 'Save Keys')}
          </button>
          <button
            disabled={syncBusy}
            onClick={handlePush}
            className="accent-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            {t(lang, 'رفع بياناتي للسحابة', 'Push to Cloud')}
          </button>
          <button
            disabled={syncBusy}
            onClick={handlePull}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t(lang, 'سحب بياناتي من السحابة', 'Pull from Cloud')}
          </button>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(SUPABASE_SCHEMA_SQL);
              notify(t(lang, 'تم نسخ كود SQL (مع Realtime)!', 'Supabase SQL Schema (with Realtime) copied!'));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
          >
            <Copy className="h-3.5 w-3.5" />
            {t(lang, 'نسخ SQL Script', 'Copy SQL Schema')}
          </button>
          {state.sync.enabled && (
            <button
              onClick={() => void signOutFromCloud()}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t(lang, 'خروج من الحساب', 'Sign Out')}
            </button>
          )}
        </div>
      </section>

      {/* Install on Mobile & Desktop + Backups */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="glass space-y-3 rounded-2xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Laptop className="h-4 w-4 text-emerald-400" />
            {t(lang, 'التشغيل على الديسكتوب والموبايل والويب', 'Web, Desktop & Mobile Access')}
          </h2>
          <p className="text-xs leading-relaxed text-slate-400">
            {t(
              lang,
              'المشروع مجهز كـ PWA للتثبيت المباشر على Windows / Android / iPhone بدون متاجر، ومعه ملفات Capacitor لبناء APK أصلي.',
              'Configured as an installable PWA for Windows, Android & iOS, plus Capacitor config for native mobile builds.'
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {installPrompt && (
              <button
                onClick={async () => {
                  await installPrompt.prompt();
                  setInstallPrompt(null);
                }}
                className="accent-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
              >
                <Smartphone className="h-4 w-4" />
                {t(lang, 'تثبيت DOLA OS الآن', 'Install App Now')}
              </button>
            )}
            <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-[11px] text-slate-300">
              Web: Vercel / Cloudflare (Free)
            </span>
            <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 font-mono text-[11px] text-slate-300">
              Mobile: npx cap sync android
            </span>
          </div>
        </section>

        <section className="glass space-y-3 rounded-2xl p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Download className="h-4 w-4 text-amber-400" />
            {t(lang, 'النسخ الاحتياطي والاستعادة', 'Backup & Portability')}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                exportJson();
                notify(t(lang, 'تم تحميل نسخة JSON الاحتياطية!', 'JSON backup downloaded!'));
              }}
              className="flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <Download className="h-4 w-4" />
              {t(lang, 'تصدير JSON', 'Export Backup')}
            </button>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20">
              <Upload className="h-4 w-4" />
              {t(lang, 'استيراد JSON', 'Import Backup')}
              <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            </label>
            <button
              onClick={() => {
                resetDemoData();
                notify(t(lang, 'تمت إعادة البيانات الافتراضية.', 'Demo data restored.'), 'info');
              }}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
            >
              <RotateCcw className="h-4 w-4" />
              {t(lang, 'استعادة البيانات التجريبية', 'Reset Demo Data')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
