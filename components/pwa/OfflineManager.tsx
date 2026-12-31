'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { CheckCircle2, WifiOff, X } from 'lucide-react';

interface OfflinePackState {
  downloading: boolean;
  ready: boolean;
  done: number;
  total: number;
}

interface OfflineContextValue {
  isOnline: boolean;
  swReady: boolean;
  pack: OfflinePackState;
  downloadFullOfflinePack: () => void;
}

const DEFAULT_PACK: OfflinePackState = {
  downloading: false,
  ready: false,
  done: 0,
  total: 0,
};

const OfflineContext = createContext<OfflineContextValue>({
  isOnline: true,
  swReady: false,
  pack: DEFAULT_PACK,
  downloadFullOfflinePack: () => {},
});

function subscribeOnline(cb: () => void) {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
}

function getOnlineSnapshot() {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

function getOnlineServerSnapshot() {
  return true;
}

export function OfflineProvider({ children }: { children: ReactNode }) {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot
  );
  const [swReady, setSwReady] = useState(false);
  const [dismissedOfflinePill, setDismissedOfflinePill] = useState(false);
  const [pack, setPack] = useState<OfflinePackState>(DEFAULT_PACK);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let active = true;

    const registerSw = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        });
        if (!active) return;
        if (reg.active || navigator.serviceWorker.controller) {
          setSwReady(true);
        }
        await navigator.serviceWorker.ready;
        if (active) setSwReady(true);
      } catch {
        // Gracefully ignore in environments without SW support
      }
    };

    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'OFFLINE_PACK_PROGRESS') {
        const done = Number(data.done ?? 0);
        const total = Number(data.total ?? 0);
        const ready = Boolean(data.ready);
        setPack({
          downloading: !ready,
          ready,
          done,
          total,
        });
      }
    };

    navigator.serviceWorker.addEventListener('message', onMessage);
    void registerSw();

    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener('message', onMessage);
    };
  }, []);

  const downloadFullOfflinePack = useCallback(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    setPack((prev) => ({ ...prev, downloading: true, ready: false }));
    void navigator.serviceWorker.ready.then((reg) => {
      const worker = navigator.serviceWorker.controller ?? reg.active;
      worker?.postMessage({ type: 'CACHE_FULL_OFFLINE_PACK' });
    });
  }, []);

  return (
    <OfflineContext.Provider
      value={{ isOnline, swReady, pack, downloadFullOfflinePack }}
    >
      {children}

      {!isOnline && !dismissedOfflinePill ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 right-4 z-30 flex items-center gap-2 rounded-full border border-amber-300/45 bg-[#120D1E]/95 px-3.5 py-1.5 text-[11px] font-medium text-amber-100 shadow-lg backdrop-blur-md sm:top-[68px]"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span>Offline Mode · Saved Locally</span>
          <button
            type="button"
            onClick={() => setDismissedOfflinePill(true)}
            aria-label="Dismiss offline status banner"
            className="rounded-full p-0.5 text-amber-200/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {pack.downloading ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-16 z-30 flex items-center gap-2 rounded-full border border-cyan-300/40 bg-[#071124]/92 px-3.5 py-1.5 text-[11px] text-cyan-100 shadow-lg backdrop-blur-md"
        >
          <CheckCircle2 className="h-3.5 w-3.5 animate-pulse text-cyan-300" aria-hidden="true" />
          <span>
            Caching Offline Pack ({pack.done}/{pack.total || '…'})
          </span>
        </div>
      ) : null}
    </OfflineContext.Provider>
  );
}

export function useOfflineStatus() {
  return useContext(OfflineContext);
}
