'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  LogIn,
  LogOut,
  Plus,
  UserCheck,
  UserRound,
  X,
} from 'lucide-react';
import {
  getActiveUserId,
  GUEST_USER_ID,
  listSeekerAccounts,
  upsertLocalSeekerAccount,
  type LocalSeekerAccount,
} from '@/lib/auth/seekerAccounts';
import {
  getSavedSupabaseSession,
  isSupabaseConfigured,
  supabaseSignInAndSync,
  supabaseSignOut,
  supabaseSignUpWithEmail,
} from '@/lib/supabase/syncAdapter';
import { useAppStore } from '@/store/useAppStore';

export function SeekerAuthModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const settings = useAppStore((s) => s.settings);
  const crystals = useAppStore((s) => s.crystals);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const switchSeekerAccount = useAppStore((s) => s.switchSeekerAccount);

  const [, setRefreshTick] = useState(0);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [carryGuestData, setCarryGuestData] = useState(true);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const cloudReady = isSupabaseConfigured();
  const cloudSession =
    typeof window !== 'undefined' ? getSavedSupabaseSession() : null;
  const activeId =
    typeof window !== 'undefined' ? getActiveUserId() : GUEST_USER_ID;
  const accounts: LocalSeekerAccount[] =
    open && typeof window !== 'undefined' ? listSeekerAccounts() : [];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const hasGuestProgress =
    activeId === GUEST_USER_ID &&
    (crystals > 0 || sessions.length > 0 || mindfulnessCount > 0);

  async function handleSignInSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName =
      nameInput.trim() || emailInput.split('@')[0] || 'Traveler';
    const cleanEmail = emailInput.trim();

    if (cloudReady && cleanEmail && passwordInput.length >= 6) {
      setBusy(true);
      const { account } = upsertLocalSeekerAccount({
        name: cleanName,
        email: cleanEmail,
        carryGuestData: hasGuestProgress && carryGuestData,
      });
      switchSeekerAccount(account.id, account.name);
      const res = await supabaseSignInAndSync(
        cleanEmail,
        passwordInput,
        hasGuestProgress && carryGuestData
      );
      if (res.rehydrate) {
        void useAppStore.persist.rehydrate();
      }
      setRefreshTick((t) => t + 1);
      setStatus(res.message);
      setBusy(false);
      if (res.ok) {
        setNameInput('');
        setPasswordInput('');
      }
      return;
    }

    const { account, hasExistingData } = upsertLocalSeekerAccount({
      name: cleanName,
      email: cleanEmail || undefined,
      carryGuestData: hasGuestProgress && carryGuestData,
    });
    switchSeekerAccount(account.id, account.name);
    setRefreshTick((t) => t + 1);
    setNameInput('');
    setEmailInput('');
    setStatus(
      hasExistingData
        ? `Welcome back, ${account.name}. Your Dashboard is loaded.`
        : `Account "${account.name}" is active. Every game and assessment will update your own Dashboard.`
    );
  }

  async function handleCloudSignUp() {
    if (!cloudReady || !emailInput.trim() || passwordInput.length < 6) return;
    setBusy(true);
    const cleanName = nameInput.trim() || emailInput.split('@')[0] || 'Traveler';
    const res = await supabaseSignUpWithEmail(emailInput.trim(), passwordInput);
    if (res.ok && res.session) {
      const { account } = upsertLocalSeekerAccount({
        name: cleanName,
        email: res.session.email,
        idOverride: res.session.userId,
        carryGuestData: hasGuestProgress && carryGuestData,
      });
      switchSeekerAccount(account.id, account.name);
      setRefreshTick((t) => t + 1);
    }
    setStatus(res.message);
    setBusy(false);
  }

  function handleSelectAccount(acc: LocalSeekerAccount) {
    upsertLocalSeekerAccount({ name: acc.name, email: acc.email, idOverride: acc.id });
    switchSeekerAccount(acc.id, acc.name);
    setRefreshTick((t) => t + 1);
    setStatus(`Switched active Dashboard to ${acc.name}.`);
    onClose();
  }

  function handleSwitchToGuest() {
    if (cloudSession) {
      supabaseSignOut();
    }
    switchSeekerAccount(GUEST_USER_ID, '');
    setStatus('Switched to Guest Sanctuary.');
    onClose();
  }

  const activeName =
    activeId === GUEST_USER_ID
      ? settings.seekerName?.trim() || 'Guest Explorer'
      : accounts.find((a) => a.id === activeId)?.name ||
        settings.seekerName?.trim() ||
        'Traveler';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040614]/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seeker-auth-title"
    >
      <div className="yukti-hud-frame yukti-glass relative w-full max-w-lg rounded-3xl border border-[#D8B978]/45 bg-[#090C22]/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account modal"
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="space-y-1 pr-8">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
            <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
            Seeker Account · Separate Per-User Progress
          </p>
          <h2 id="seeker-auth-title" className="text-xl font-semibold text-white">
            Sign In or Switch Traveler
          </h2>
          <p className="text-xs text-slate-300">
            Active now: <strong className="text-[#EFE4C8]">{activeName}</strong>
            {cloudSession ? ` · Cloud Sync (${cloudSession.email})` : ''}
          </p>
        </div>

        {/* Saved Profiles on this Device */}
        {accounts.length > 0 ? (
          <div className="mt-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Saved Travelers on This Device
            </p>
            <div className="flex flex-wrap gap-2">
              {accounts.map((acc) => {
                const isCurrent = acc.id === activeId;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleSelectAccount(acc)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                      isCurrent
                        ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-white/30 hover:bg-white/10'
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {acc.name}
                    {isCurrent ? ' (Active)' : ''}
                  </button>
                );
              })}
              {activeId !== GUEST_USER_ID ? (
                <button
                  type="button"
                  onClick={handleSwitchToGuest}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Use Guest Slot
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Create / Sign In Form */}
        <form onSubmit={handleSignInSubmit} className="mt-5 space-y-3 border-t border-white/10 pt-4">
          <p className="text-xs font-semibold text-white">
            {accounts.length > 0 ? 'Add or Sign In as Another User' : 'Create Your Personal Traveler Profile'}
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label htmlFor="auth-name" className="block text-[11px] text-slate-300">
                Your Name (Required)
              </label>
              <input
                id="auth-name"
                type="text"
                required
                maxLength={32}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Samruddhi or Aarav"
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#060818] px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="auth-email" className="block text-[11px] text-slate-300">
                Email {cloudReady ? '(for Cloud Sync)' : '(Optional)'}
              </label>
              <input
                id="auth-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#060818] px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          {cloudReady ? (
            <div>
              <label htmlFor="auth-password" className="block text-[11px] text-slate-300">
                Password (min 6 chars for Cloud Account Sync)
              </label>
              <input
                id="auth-password"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••"
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#060818] px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
            </div>
          ) : null}

          {hasGuestProgress ? (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={carryGuestData}
                onChange={(e) => setCarryGuestData(e.target.checked)}
                className="accent-[#D8B978]"
              />
              Carry over my current guest XP, crystals &amp; sessions into this account
            </label>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={busy || !nameInput.trim()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] hover:bg-[#EFE4C8] disabled:opacity-45"
            >
              {cloudReady && emailInput.trim() && passwordInput.length >= 6 ? (
                <>
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign In &amp; Auto-Sync
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Activate Account
                </>
              )}
            </button>

            {cloudReady && emailInput.trim() && passwordInput.length >= 6 ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleCloudSignUp}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Create Cloud Account
              </button>
            ) : null}
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-white/10 bg-[#060818]/80 px-3.5 py-2.5 text-[11px] text-slate-300">
          <Cloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
          <span>
            {cloudReady
              ? 'Cloud Sync is active — signing in automatically saves and updates every user’s Dashboard across devices.'
              : 'Each signed-in user gets an isolated Dashboard on this browser immediately. Multi-device sync also turns on automatically once Supabase keys are added to deployment settings.'}
          </span>
        </div>

        {status ? (
          <p
            aria-live="polite"
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {status}
          </p>
        ) : null}
      </div>
    </div>
  );
}
