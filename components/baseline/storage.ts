import { getUserStorageKey } from '@/lib/auth/seekerAccounts';

export type CheckIn = {
  date: string;
  accuracy: number;
  recall: number;
  seconds: number;
  calm: number | null;
};

export function loadCheckIns(): CheckIn[] {
  try {
    const key = getUserStorageKey('yukti-checkins');
    const data = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveCheckIn(entry: CheckIn) {
  try {
    const key = getUserStorageKey('yukti-checkins');
    const all = loadCheckIns();
    // Keep the first session as the baseline, plus the recent ones.
    const next = [...all, entry];
    localStorage.setItem(
      key,
      JSON.stringify(next.length > 30 ? [next[0], ...next.slice(-29)] : next)
    );
    return true;
  } catch {
    return false;
  }
}
