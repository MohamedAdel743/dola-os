import type { DolaStoreState } from '../types';

const PIN_STORAGE_KEY = 'dola_vercel_sync_pin_v1';

export function getSavedVercelPin(): string {
  try {
    return localStorage.getItem(PIN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveVercelPin(pin: string): void {
  try {
    if (!pin.trim()) {
      localStorage.removeItem(PIN_STORAGE_KEY);
    } else {
      localStorage.setItem(PIN_STORAGE_KEY, pin.trim());
    }
  } catch {
    // ignore storage failures
  }
}

export async function pingVercelSync(): Promise<{
  reachable: boolean;
  storageConfigured: boolean;
  pinConfigured: boolean;
}> {
  try {
    const res = await fetch('/api/vault?ping=1', { cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      return { reachable: false, storageConfigured: false, pinConfigured: false };
    }
    const data = (await res.json()) as {
      storageConfigured?: boolean;
      pinConfigured?: boolean;
    };
    return {
      reachable: true,
      storageConfigured: Boolean(data.storageConfigured),
      pinConfigured: Boolean(data.pinConfigured),
    };
  } catch {
    return { reachable: false, storageConfigured: false, pinConfigured: false };
  }
}

export async function pushStateToVercel(
  pin: string,
  state: DolaStoreState
): Promise<{ ok: boolean; message: string; syncedAt?: string }> {
  if (!pin.trim()) {
    return { ok: false, message: 'يرجى إدخال كلمة السر الشخصية (DOLA_SYNC_PIN) أولاً.' };
  }
  try {
    const res = await fetch('/api/vault', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-dola-pin': pin.trim(),
      },
      body: JSON.stringify({ state }),
    });
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return {
        ok: false,
        message: 'خدمة /api/vault غير متاحة هنا (تعمل تلقائياً بعد الرفع على Vercel).',
      };
    }
    const data = (await res.json()) as { ok?: boolean; message?: string; syncedAt?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, message: data.message || `Sync failed (${res.status})` };
    }
    return {
      ok: true,
      message: 'تم الحفظ التلقائي في Vercel Storage بنجاح!',
      syncedAt: data.syncedAt || new Date().toISOString(),
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'تعذر الاتصال بالسحابة.',
    };
  }
}

export async function pullStateFromVercel(
  pin: string
): Promise<{ ok: boolean; message: string; state?: DolaStoreState; updatedAt?: string }> {
  if (!pin.trim()) {
    return { ok: false, message: 'يرجى إدخال كلمة السر الشخصية (DOLA_SYNC_PIN) أولاً.' };
  }
  try {
    const res = await fetch('/api/vault', {
      method: 'GET',
      headers: { 'x-dola-pin': pin.trim() },
      cache: 'no-store',
    });
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return {
        ok: false,
        message: 'خدمة /api/vault غير متاحة هنا (تعمل تلقائياً بعد الرفع على Vercel).',
      };
    }
    const data = (await res.json()) as {
      ok?: boolean;
      message?: string;
      state?: DolaStoreState | null;
      updatedAt?: string | null;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, message: data.message || `Sync failed (${res.status})` };
    }
    if (!data.state) {
      return {
        ok: true,
        message: 'لا توجد نسخة مرفوعة بعد — اضغط رفع الآن لحفظ بياناتك لأول مرة.',
      };
    }
    return {
      ok: true,
      message: 'تم سحب بياناتك من Vercel Storage بنجاح!',
      state: data.state,
      updatedAt: data.updatedAt || data.state.updatedAt,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'تعذر الاتصال بالسحابة.',
    };
  }
}
