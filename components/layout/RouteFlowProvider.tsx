'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useHydrated } from '@/components/games/useHydrated';
import { useAppStore } from '@/store/useAppStore';
import { playCrystalChime } from '@/lib/audio/soundEffects';

interface FlowOptions {
  label?: string;
  accentHex?: string;
  playSound?: boolean;
  delayMs?: number;
}

interface RouteFlowContextValue {
  isTransitioning: boolean;
  navigateWithFlow: (href: string, options?: FlowOptions) => void;
  handleFlowLinkClick: (
    e: MouseEvent<HTMLAnchorElement>,
    href: string,
    options?: FlowOptions
  ) => void;
}

const DEFAULT_LABELS: Record<string, string> = {
  '/': 'Returning to Cosmic Core',
  '/story': 'Diving Into the Universe',
  '/world': 'Entering Panchabhoomi',
  '/shanti': 'Entering Shanti Sthal',
  '/dashboard': 'Opening Your Journey',
  '/profile': 'Sanctuary Settings',
};

const RouteFlowContext = createContext<RouteFlowContextValue>({
  isTransitioning: false,
  navigateWithFlow: () => {},
  handleFlowLinkClick: () => {},
});

export function useRouteFlow() {
  return useContext(RouteFlowContext);
}

export function RouteFlowProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const reducedMotion = hydrated ? storedReducedMotion : false;

  const [portalState, setPortalState] = useState<{
    active: boolean;
    label: string;
    accentHex: string;
  }>({
    active: false,
    label: '',
    accentHex: '#D8B978',
  });

  const navTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const targetPathRef = useRef<string | null>(null);

  useEffect(() => {
    const routes = ['/', '/story', '/world', '/shanti', '/dashboard', '/profile'];
    for (const r of routes) {
      if (r !== pathname) {
        router.prefetch(r);
      }
    }
  }, [pathname, router]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!targetPathRef.current) return;
    if (pathname === targetPathRef.current || targetPathRef.current.startsWith(pathname)) {
      targetPathRef.current = null;
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(
        () => {
          setPortalState((prev) => ({ ...prev, active: false }));
        },
        reducedMotion ? 30 : 200
      );
    }
  }, [pathname, reducedMotion]);

  const navigateWithFlow = useCallback(
    (href: string, options?: FlowOptions) => {
      const cleanPath = href.split('?')[0].split('#')[0];
      if (cleanPath === pathname) return;

      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);

      if (options?.playSound !== false) {
        playCrystalChime(soundEnabled);
      }

      if (reducedMotion) {
        router.push(href);
        return;
      }

      const fallbackLabel =
        DEFAULT_LABELS[cleanPath] ??
        (cleanPath.startsWith('/island/')
          ? 'Approaching Elemental Realm'
          : cleanPath.startsWith('/play/')
          ? 'Preparing Mindful Activity'
          : 'Crossing the Universe');

      targetPathRef.current = cleanPath;
      setPortalState({
        active: true,
        label: options?.label ?? fallbackLabel,
        accentHex: options?.accentHex ?? '#D8B978',
      });

      router.prefetch(cleanPath);

      const waitMs = options?.delayMs ?? 260;
      navTimerRef.current = window.setTimeout(() => {
        router.push(href);
        settleTimerRef.current = window.setTimeout(() => {
          targetPathRef.current = null;
          setPortalState((prev) => ({ ...prev, active: false }));
        }, 1200);
      }, waitMs);
    },
    [pathname, reducedMotion, router, soundEnabled]
  );

  const handleFlowLinkClick = useCallback(
    (
      e: MouseEvent<HTMLAnchorElement>,
      href: string,
      options?: FlowOptions
    ) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const cleanPath = href.split('?')[0].split('#')[0];
      if (cleanPath === pathname) return;
      e.preventDefault();
      navigateWithFlow(href, options);
    },
    [navigateWithFlow, pathname]
  );

  return (
    <RouteFlowContext.Provider
      value={{
        isTransitioning: portalState.active,
        navigateWithFlow,
        handleFlowLinkClick,
      }}
    >
      {children}

      {/* Luminous Cosmic Portal Dissolve (preserves starlight depth while gliding between realms) */}
      <AnimatePresence>
        {portalState.active ? (
          <motion.div
            key="yukti-portal-veil"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#06081D]/80 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0.4 }}
              animate={{ scale: 1.25, opacity: 1 }}
              exit={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, ${portalState.accentHex}34 0%, rgba(44, 32, 92, 0.52) 34%, rgba(5, 7, 22, 0.94) 76%)`,
              }}
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              className="relative flex flex-col items-center gap-4 px-6 text-center"
            >
              <span
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border bg-[#0C102B]/70 shadow-[0_0_40px_rgba(216,185,120,0.38)]"
                style={{ borderColor: `${portalState.accentHex}99` }}
              >
                <span
                  className="h-3.5 w-3.5 animate-pulse rounded-full"
                  style={{
                    backgroundColor: portalState.accentHex,
                    boxShadow: `0 0 22px ${portalState.accentHex}`,
                  }}
                />
              </span>
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#EFE4C8] [font-family:var(--font-display),Georgia,serif] sm:text-sm">
                {portalState.label}
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </RouteFlowContext.Provider>
  );
}
