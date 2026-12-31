export interface LocalSeekerAccount {
  id: string;
  name: string;
  email?: string;
  createdAt: string;
  lastSignedInAt: string;
}

const ACCOUNTS_KEY = 'yukti-accounts-v1';
const ACTIVE_USER_KEY = 'yukti-active-user-v1';

export const GUEST_USER_ID = 'guest';
export const DEMO_USER_ID = 'demo-explorer';

function sanitizeId(raw: string): string {
  const slug = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return slug || GUEST_USER_ID;
}

export function getActiveUserId(): string {
  if (typeof localStorage === 'undefined') return GUEST_USER_ID;
  try {
    const val = localStorage.getItem(ACTIVE_USER_KEY);
    return val && val.trim() ? val.trim() : GUEST_USER_ID;
  } catch {
    return GUEST_USER_ID;
  }
}

export function setActiveUserId(userId: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (!userId || userId === GUEST_USER_ID) {
      localStorage.removeItem(ACTIVE_USER_KEY);
    } else {
      localStorage.setItem(ACTIVE_USER_KEY, userId);
    }
  } catch {}
}

export function getUserStorageKey(
  baseKey: 'gyannverse-storage' | 'yukti-checkins' | 'yukti-checkin-skipped' | 'yukti-spark',
  userId = getActiveUserId()
): string {
  if (!userId || userId === GUEST_USER_ID) {
    return baseKey;
  }
  return `${baseKey}:${userId}`;
}

export function listSeekerAccounts(): LocalSeekerAccount[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as LocalSeekerAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: LocalSeekerAccount[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {}
}

export function getActiveSeekerAccount(): LocalSeekerAccount | null {
  const id = getActiveUserId();
  if (id === GUEST_USER_ID) return null;
  return listSeekerAccounts().find((a) => a.id === id) ?? null;
}

export function upsertLocalSeekerAccount(input: {
  name: string;
  email?: string;
  idOverride?: string;
  carryGuestData?: boolean;
}): { account: LocalSeekerAccount; hasExistingData: boolean } {
  const nowIso = new Date().toISOString();
  const cleanName = input.name.trim() || 'Traveler';
  const cleanEmail = input.email?.trim().toLowerCase() || undefined;
  const candidateId =
    input.idOverride ??
    (cleanEmail ? `u-${sanitizeId(cleanEmail)}` : `u-${sanitizeId(cleanName)}`);

  const accounts = listSeekerAccounts();
  const existing = accounts.find(
    (a) =>
      a.id === candidateId ||
      (cleanEmail && a.email?.toLowerCase() === cleanEmail) ||
      a.name.toLowerCase() === cleanName.toLowerCase()
  );

  const account: LocalSeekerAccount = existing
    ? {
        ...existing,
        name: cleanName,
        email: cleanEmail ?? existing.email,
        lastSignedInAt: nowIso,
      }
    : {
        id: candidateId,
        name: cleanName,
        email: cleanEmail,
        createdAt: nowIso,
        lastSignedInAt: nowIso,
      };

  const nextAccounts = [
    account,
    ...accounts.filter((a) => a.id !== account.id),
  ].slice(0, 20);
  saveAccounts(nextAccounts);

  const targetStoreKey = getUserStorageKey('gyannverse-storage', account.id);
  let hasExistingData = false;
  try {
    hasExistingData = Boolean(localStorage.getItem(targetStoreKey));
    if (!hasExistingData && input.carryGuestData && getActiveUserId() === GUEST_USER_ID) {
      const guestStore = localStorage.getItem('gyannverse-storage');
      const guestCheckins = localStorage.getItem('yukti-checkins');
      if (guestStore) {
        localStorage.setItem(targetStoreKey, guestStore);
        hasExistingData = true;
      }
      if (guestCheckins) {
        localStorage.setItem(
          getUserStorageKey('yukti-checkins', account.id),
          guestCheckins
        );
      }
    }
  } catch {}

  setActiveUserId(account.id);
  return { account, hasExistingData };
}
