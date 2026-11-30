import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { CourseIndex } from '../content/indexes.ts';
import type { AppState, LearningStore } from './store.ts';

interface Ctx {
  store: LearningStore;
  index: CourseIndex;
}

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ store, index, children }: { store: LearningStore; index: CourseIndex; children: ReactNode }) {
  return <StoreContext.Provider value={{ store, index }}>{children}</StoreContext.Provider>;
}

function useCtx(): Ctx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('StoreProvider fehlt');
  return ctx;
}

export function useStore(): LearningStore {
  return useCtx().store;
}

export function useCourse(): CourseIndex {
  return useCtx().index;
}

export function useAppState(): AppState {
  const { store } = useCtx();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
