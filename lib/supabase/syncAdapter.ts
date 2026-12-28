'use client';

import type { Achievement, SessionRecord } from '@/types';

/**
 * Cross-device Sanctuary backup, Weekly Reflection export, and Supabase REST/Auth client.
 * Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`
 * and run `supabase/schema.sql` to activate live cloud sync.
 */

export interface SanctuaryBackupPayload {
  version: 1;
  exportedAt: string;
  gyannverseStorage: string | null;
  checkIns: string | null;
  sparkNote: string | null;
}

export interface SupabaseAuthSession {
  accessToken: string;
  userId: string;
  email: string;
}

const SESSION_KEY = 'yukti-supabase-session';

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '') ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url && anonKey);
}

export function getSavedSupabaseSession(): SupabaseAuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseAuthSession>;
    if (parsed.accessToken && parsed.userId && parsed.email) {
      return parsed as SupabaseAuthSession;
    }
    return null;
  } catch {
    return null;
  }
}

export function supabaseSignOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function supabaseSignUpWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; session?: SupabaseAuthSession; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Supabase keys are not configured in .env.local.' };
  }
  try {
    const res = await fetch(`${url}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as {
      access_token?: string;
      user?: { id?: string; email?: string };
      msg?: string;
      error_description?: string;
    };
    if (!res.ok) {
      return {
        ok: false,
        message: data.error_description || data.msg || 'Sign up failed.',
      };
    }
    if (data.access_token && data.user?.id) {
      const session: SupabaseAuthSession = {
        accessToken: data.access_token,
        userId: data.user.id,
        email: data.user.email ?? email,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { ok: true, session, message: 'Account created and signed in.' };
    }
    return {
      ok: true,
      message: 'Check your email inbox to confirm your account, then sign in.',
    };
  } catch {
    return { ok: false, message: 'Network error contacting Supabase Auth.' };
  }
}

export async function supabaseSignInWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; session?: SupabaseAuthSession; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Supabase keys are not configured in .env.local.' };
  }
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as {
      access_token?: string;
      user?: { id?: string; email?: string };
      error_description?: string;
      msg?: string;
    };
    if (!res.ok || !data.access_token || !data.user?.id) {
      return {
        ok: false,
        message: data.error_description || data.msg || 'Invalid sign-in details.',
      };
    }
    const session: SupabaseAuthSession = {
      accessToken: data.access_token,
      userId: data.user.id,
      email: data.user.email ?? email,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, session, message: 'Signed in cleanly.' };
  } catch {
    return { ok: false, message: 'Network error contacting Supabase Auth.' };
  }
}

export async function pushSanctuaryToCloud(
  session: SupabaseAuthSession
): Promise<{ ok: boolean; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Supabase keys are not configured.' };
  }
  const backup = exportSanctuaryBackup();
  try {
    const res = await fetch(`${url}/rest/v1/user_sanctuary`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        user_id: session.userId,
        gyannverse_storage: backup.gyannverseStorage
          ? JSON.parse(backup.gyannverseStorage)
          : null,
        check_ins: backup.checkIns ? JSON.parse(backup.checkIns) : null,
        spark_note: backup.sparkNote,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      return { ok: false, message: 'Cloud upload failed. Ensure schema.sql is applied.' };
    }
    return { ok: true, message: 'Local Sanctuary progress migrated & synced to cloud.' };
  } catch {
    return { ok: false, message: 'Network error uploading to cloud.' };
  }
}

export async function pullSanctuaryFromCloud(
  session: SupabaseAuthSession
): Promise<{ ok: boolean; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Supabase keys are not configured.' };
  }
  try {
    const res = await fetch(
      `${url}/rest/v1/user_sanctuary?user_id=eq.${encodeURIComponent(session.userId)}&select=*`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${session.accessToken}`,
        },
      }
    );
    if (!res.ok) {
      return { ok: false, message: 'Could not read cloud sanctuary.' };
    }
    const rows = (await res.json()) as {
      gyannverse_storage?: unknown;
      check_ins?: unknown;
      spark_note?: string | null;
    }[];
    const row = rows[0];
    if (!row) {
      return { ok: false, message: 'No cloud save found yet—push local progress first.' };
    }
    if (row.gyannverse_storage) {
      localStorage.setItem('gyannverse-storage', JSON.stringify(row.gyannverse_storage));
    }
    if (row.check_ins) {
      localStorage.setItem('yukti-checkins', JSON.stringify(row.check_ins));
    }
    if (typeof row.spark_note === 'string') {
      localStorage.setItem('yukti-spark', row.spark_note);
    }
    return { ok: true, message: 'Cloud progress restored to this device.' };
  } catch {
    return { ok: false, message: 'Network error downloading from cloud.' };
  }
}

export function exportSanctuaryBackup(): SanctuaryBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    gyannverseStorage: localStorage.getItem('gyannverse-storage'),
    checkIns: localStorage.getItem('yukti-checkins'),
    sparkNote: localStorage.getItem('yukti-spark'),
  };
}

export function importSanctuaryBackup(rawJson: string): {
  ok: boolean;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<SanctuaryBackupPayload>;
    if (!parsed || parsed.version !== 1) {
      return { ok: false, error: 'Unsupported backup file format.' };
    }
    if (typeof parsed.gyannverseStorage === 'string') {
      JSON.parse(parsed.gyannverseStorage);
      localStorage.setItem('gyannverse-storage', parsed.gyannverseStorage);
    }
    if (typeof parsed.checkIns === 'string') {
      JSON.parse(parsed.checkIns);
      localStorage.setItem('yukti-checkins', parsed.checkIns);
    }
    if (typeof parsed.sparkNote === 'string') {
      localStorage.setItem('yukti-spark', parsed.sparkNote);
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Invalid backup JSON file.' };
  }
}

export function generateWeeklyReflectionMarkdown(input: {
  seekerName?: string;
  crystals: number;
  streakDays: number;
  mindfulnessCount: number;
  mindfulnessSeconds: number;
  sessions: SessionRecord[];
  achievements: Achievement[];
}): string {
  const cutoff = Date.now() - 7 * 86_400_000;
  const weekSessions = input.sessions.filter((s) => {
    const ts = new Date(s.completedAt).getTime();
    return Number.isFinite(ts) && ts >= cutoff;
  });
  const totalSec =
    weekSessions.reduce((acc, s) => acc + s.durationSeconds, 0) +
    input.mindfulnessSeconds;
  const totalMins = Math.max(0, Math.round(totalSec / 60));
  const unlocked = input.achievements.filter((a) => Boolean(a.unlockedAt));
  const domains = Array.from(new Set(weekSessions.map((s) => s.islandSlug)));

  return [
    `# YUKTI · Weekly Reflection Journal`,
    ``,
    `- **Seeker:** ${input.seekerName?.trim() || 'Cosmic Seeker'}`,
    `- **Exported:** ${new Date().toLocaleDateString()}`,
    `- **Elemental Crystals:** ${input.crystals} / 5`,
    `- **Gentle Streak:** ${input.streakDays} day(s)`,
    `- **Sessions This Week:** ${weekSessions.length}`,
    `- **Mindful Pauses Logged:** ${input.mindfulnessCount}`,
    `- **Estimated Practice Time:** ${totalMins} min`,
    `- **Realms Visited This Week:** ${domains.length > 0 ? domains.join(', ') : 'None recorded yet'}`,
    ``,
    `## Awakened Achievements (${unlocked.length}/${input.achievements.length})`,
    ...(unlocked.length > 0
      ? unlocked.map((a) => `- **${a.title}** — ${a.description}`)
      : [`- Complete an island challenge or Shanti Sthal pause to unlock your first badge.`]),
    ``,
    `> *Note: This summary reflects personal mindful practice and playful consistency—not a clinical measure.*`,
    ``,
  ].join('\n');
}
