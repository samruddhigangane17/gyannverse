'use client';

import { getUserStorageKey } from '@/lib/auth/seekerAccounts';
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
  refreshToken?: string;
  expiresAt?: number;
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

function persistSession(session: SupabaseAuthSession) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {}
}

export function supabaseSignOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function refreshSupabaseSession(
  session: SupabaseAuthSession
): Promise<SupabaseAuthSession | null> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey || !session.refreshToken) return null;
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });
    if (!res.ok) {
      supabaseSignOut();
      return null;
    }
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string; email?: string };
    };
    if (!data.access_token) return null;
    const next: SupabaseAuthSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 30) * 1000,
      userId: data.user?.id ?? session.userId,
      email: data.user?.email ?? session.email,
    };
    persistSession(next);
    return next;
  } catch {
    return null;
  }
}

async function ensureFreshSession(
  session: SupabaseAuthSession
): Promise<SupabaseAuthSession> {
  if (
    session.refreshToken &&
    session.expiresAt !== undefined &&
    Date.now() >= session.expiresAt
  ) {
    const refreshed = await refreshSupabaseSession(session);
    if (refreshed) return refreshed;
  }
  return session;
}

export async function supabaseSignUpWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; session?: SupabaseAuthSession; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Cloud sync is unavailable.' };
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
      refresh_token?: string;
      expires_in?: number;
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
        refreshToken: data.refresh_token,
        expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 30) * 1000,
        userId: data.user.id,
        email: data.user.email ?? email,
      };
      persistSession(session);
      return { ok: true, session, message: 'Account created and signed in.' };
    }
    return {
      ok: true,
      message: 'Check your email inbox to confirm your account, then sign in.',
    };
  } catch {
    return { ok: false, message: 'Network error contacting authentication service.' };
  }
}

export async function supabaseSignInWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; session?: SupabaseAuthSession; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Cloud sync is unavailable.' };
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
      refresh_token?: string;
      expires_in?: number;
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
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 30) * 1000,
      userId: data.user.id,
      email: data.user.email ?? email,
    };
    persistSession(session);
    return { ok: true, session, message: 'Signed in cleanly.' };
  } catch {
    return { ok: false, message: 'Network error contacting authentication service.' };
  }
}

export async function pushSanctuaryToCloud(
  session: SupabaseAuthSession
): Promise<{ ok: boolean; session?: SupabaseAuthSession; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Cloud sync is unavailable.' };
  }
  const activeSession = await ensureFreshSession(session);
  const backup = exportSanctuaryBackup();
  const attemptPush = (s: SupabaseAuthSession) =>
    fetch(`${url}/rest/v1/user_sanctuary`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${s.accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        user_id: s.userId,
        gyannverse_storage: backup.gyannverseStorage
          ? JSON.parse(backup.gyannverseStorage)
          : null,
        check_ins: backup.checkIns ? JSON.parse(backup.checkIns) : null,
        spark_note: backup.sparkNote,
        updated_at: new Date().toISOString(),
      }),
    });

  try {
    let current = activeSession;
    let res = await attemptPush(current);
    if (res.status === 401 && current.refreshToken) {
      const refreshed = await refreshSupabaseSession(current);
      if (refreshed) {
        current = refreshed;
        res = await attemptPush(current);
      }
    }
    if (!res.ok) {
      return {
        ok: false,
        session: current,
        message: 'Could not sync right now—please sign in again if your session expired.',
      };
    }
    return {
      ok: true,
      session: current,
      message: 'Local Sanctuary progress migrated & synced to cloud.',
    };
  } catch {
    return { ok: false, message: 'Network error uploading to cloud.' };
  }
}

export async function pullSanctuaryFromCloud(
  session: SupabaseAuthSession
): Promise<{ ok: boolean; session?: SupabaseAuthSession; hasData?: boolean; message: string }> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) {
    return { ok: false, message: 'Cloud sync is unavailable.' };
  }
  const activeSession = await ensureFreshSession(session);
  const attemptPull = (s: SupabaseAuthSession) =>
    fetch(
      `${url}/rest/v1/user_sanctuary?user_id=eq.${encodeURIComponent(s.userId)}&select=*`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${s.accessToken}`,
        },
      }
    );

  try {
    let current = activeSession;
    let res = await attemptPull(current);
    if (res.status === 401 && current.refreshToken) {
      const refreshed = await refreshSupabaseSession(current);
      if (refreshed) {
        current = refreshed;
        res = await attemptPull(current);
      }
    }
    if (!res.ok) {
      return { ok: false, session: current, message: 'Could not read cloud sanctuary.' };
    }
    const rows = (await res.json()) as {
      gyannverse_storage?: unknown;
      check_ins?: unknown;
      spark_note?: string | null;
    }[];
    const row = rows[0];
    if (!row) {
      return {
        ok: true,
        hasData: false,
        session: current,
        message: 'No cloud save found yet—push local progress first.',
      };
    }
    if (row.gyannverse_storage) {
      localStorage.setItem(
        getUserStorageKey('gyannverse-storage'),
        JSON.stringify(row.gyannverse_storage)
      );
    }
    if (row.check_ins) {
      localStorage.setItem(
        getUserStorageKey('yukti-checkins'),
        JSON.stringify(row.check_ins)
      );
    }
    if (typeof row.spark_note === 'string') {
      localStorage.setItem(getUserStorageKey('yukti-spark'), row.spark_note);
    }
    return {
      ok: true,
      hasData: true,
      session: current,
      message: 'Cloud progress restored to this device.',
    };
  } catch {
    return { ok: false, message: 'Network error downloading from cloud.' };
  }
}

export async function supabaseSignInAndSync(
  email: string,
  password: string,
  hasLocalProgress: boolean
): Promise<{
  ok: boolean;
  session?: SupabaseAuthSession;
  rehydrate?: boolean;
  message: string;
}> {
  const auth = await supabaseSignInWithEmail(email, password);
  if (!auth.ok || !auth.session) {
    return { ok: false, message: auth.message };
  }
  const activeSession = auth.session;

  if (!hasLocalProgress) {
    const pulled = await pullSanctuaryFromCloud(activeSession);
    if (pulled.ok && pulled.hasData) {
      return {
        ok: true,
        session: pulled.session ?? activeSession,
        rehydrate: true,
        message: 'Signed in & restored your cloud sanctuary.',
      };
    }
  }

  const pushed = await pushSanctuaryToCloud(activeSession);
  return {
    ok: true,
    session: pushed.session ?? activeSession,
    rehydrate: false,
    message: pushed.ok
      ? 'Signed in & synced local progress to cloud.'
      : `Signed in cleanly (${pushed.message})`,
  };
}

export function exportSanctuaryBackup(): SanctuaryBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    gyannverseStorage: localStorage.getItem(getUserStorageKey('gyannverse-storage')),
    checkIns: localStorage.getItem(getUserStorageKey('yukti-checkins')),
    sparkNote: localStorage.getItem(getUserStorageKey('yukti-spark')),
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
      localStorage.setItem(
        getUserStorageKey('gyannverse-storage'),
        parsed.gyannverseStorage
      );
    }
    if (typeof parsed.checkIns === 'string') {
      JSON.parse(parsed.checkIns);
      localStorage.setItem(getUserStorageKey('yukti-checkins'), parsed.checkIns);
    }
    if (typeof parsed.sparkNote === 'string') {
      localStorage.setItem(getUserStorageKey('yukti-spark'), parsed.sparkNote);
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Invalid backup JSON file.' };
  }
}

let autoSyncTimer: ReturnType<typeof setTimeout> | null = null;

/** Automatically pushes updated Dashboard/Session telemetry to Supabase whenever signed in. */
export function scheduleAutoCloudSync(latestSession?: SessionRecord) {
  if (typeof window === 'undefined') return;
  if (!isSupabaseConfigured()) return;
  const session = getSavedSupabaseSession();
  if (!session) return;

  if (latestSession) {
    void syncSessionRecordToCloud(latestSession);
  }
  if (autoSyncTimer) clearTimeout(autoSyncTimer);
  autoSyncTimer = setTimeout(() => {
    const current = getSavedSupabaseSession();
    if (current) {
      void pushSanctuaryToCloud(current);
    }
  }, 600);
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

export async function syncSessionRecordToCloud(record: SessionRecord): Promise<{
  synced: boolean;
  reason?: string;
}> {
  const { url, anonKey } = getSupabaseEnv();
  const session = getSavedSupabaseSession();
  if (!url || !anonKey || !session) {
    return { synced: false, reason: 'Local persistence active (cloud sign-in optional).' };
  }
  const active = await ensureFreshSession(session);
  const clampedAccuracy =
    record.accuracy !== undefined
      ? Math.max(0, Math.min(100, Number(record.accuracy)))
      : null;

  try {
    const res = await fetch(`${url}/rest/v1/game_sessions`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${active.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: active.userId,
        game_id: record.gameId,
        realm: record.islandSlug,
        cognitive_skill: record.cognitiveSkill ?? record.islandSlug,
        difficulty: record.difficulty,
        score: Math.max(0, Math.round(record.score)),
        correct_answers: record.correctAnswers ?? null,
        total_questions: record.totalQuestions ?? null,
        accuracy: clampedAccuracy,
        attempts: record.attempts ?? null,
        avg_response_time_ms: record.avgResponseTimeMs ?? null,
        duration_seconds: Math.max(0, Math.round(record.durationSeconds)),
        completion_status: record.completionStatus ?? 'completed',
        completed_at: record.completedAt,
      }),
    });
    return { synced: res.ok };
  } catch {
    return { synced: false, reason: 'Network error syncing session.' };
  }
}

