'use client';

/**
 * Cross-device Sanctuary backup & optional Supabase configuration helper.
 * When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are
 * provided in `.env.local`, cloud sync can attach to this boundary.
 */

export interface SanctuaryBackupPayload {
  version: 1;
  exportedAt: string;
  gyannverseStorage: string | null;
  checkIns: string | null;
  sparkNote: string | null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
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
