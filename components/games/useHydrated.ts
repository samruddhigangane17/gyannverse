'use client';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** False on the server and first paint, so persisted settings never cause a mismatch. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
