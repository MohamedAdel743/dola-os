import crypto from 'node:crypto';

interface VercelRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const REDIS_KEY = 'dola:vault:state:v1';

function getRedisCreds() {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();
  return { url: url.replace(/\/$/, ''), token };
}

function getHeaderString(req: VercelRequest, name: string): string {
  const val = req.headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

function isPinValid(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function redisCommand(
  url: string,
  token: string,
  command: string[]
): Promise<{ result?: unknown; error?: string }> {
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  const data = (await resp.json()) as { result?: unknown; error?: string };
  if (!resp.ok || data.error) {
    throw new Error(data.error || `Redis HTTP ${resp.status}`);
  }
  return data;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  const { url, token } = getRedisCreds();
  const configuredPin = (process.env.DOLA_SYNC_PIN || '').trim();

  // Lightweight health check
  if (req.method === 'GET' && req.query?.ping === '1') {
    return res.status(200).json({
      ok: true,
      storageConfigured: Boolean(url && token),
      pinConfigured: Boolean(configuredPin),
    });
  }

  if (!url || !token) {
    return res.status(503).json({
      ok: false,
      message:
        'مخزن Vercel Storage غير مربوط بعد — ادخل Vercel ← Storage ← أنشئ Upstash Redis مجاني ثم أعد النشر.',
    });
  }

  if (!configuredPin) {
    return res.status(503).json({
      ok: false,
      message:
        'يرجى إضافة المتغير DOLA_SYNC_PIN في Vercel ← Settings ← Environment Variables لحماية بياناتك.',
    });
  }

  const providedPin = getHeaderString(req, 'x-dola-pin').trim();
  if (!isPinValid(providedPin, configuredPin)) {
    return res.status(401).json({
      ok: false,
      message: 'كلمة السر الشخصية (PIN) غير صحيحة.',
    });
  }

  try {
    if (req.method === 'GET') {
      const data = await redisCommand(url, token, ['GET', REDIS_KEY]);
      if (!data.result || typeof data.result !== 'string') {
        return res.status(200).json({ ok: true, state: null, updatedAt: null });
      }
      const parsed = JSON.parse(data.result) as { updatedAt?: string };
      return res.status(200).json({
        ok: true,
        state: parsed,
        updatedAt: parsed?.updatedAt || null,
      });
    }

    if (req.method === 'POST') {
      const body =
        typeof req.body === 'string'
          ? (JSON.parse(req.body) as { state?: Record<string, unknown> })
          : (req.body as { state?: Record<string, unknown> } | undefined);

      const incoming = body?.state;
      if (!incoming || typeof incoming !== 'object' || !Array.isArray(incoming.items)) {
        return res.status(400).json({
          ok: false,
          message: 'صيغة البيانات المرسلة غير صالحة.',
        });
      }

      const now = new Date().toISOString();
      const serialized = JSON.stringify({
        ...incoming,
        updatedAt: typeof incoming.updatedAt === 'string' ? incoming.updatedAt : now,
      });

      await redisCommand(url, token, ['SET', REDIS_KEY, serialized]);
      return res.status(200).json({ ok: true, syncedAt: now });
    }

    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: err instanceof Error ? err.message : 'Unexpected sync server error',
    });
  }
}
