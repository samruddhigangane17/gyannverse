export type CheckIn = { date: string; accuracy: number; recall: number; seconds: number; calm: number | null };
const KEY = 'yukti-checkins';

export function loadCheckIns(): CheckIn[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveCheckIn(entry: CheckIn) {
  try {
    const all = loadCheckIns();
    // Keep the first session as the baseline, plus the recent ones.
    const next = [...all, entry];
    localStorage.setItem(KEY, JSON.stringify(next.length > 30 ? [next[0], ...next.slice(-29)] : next));
    return true;
  } catch {
    return false;
  }
}
