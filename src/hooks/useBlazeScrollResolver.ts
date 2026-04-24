// src/hooks/useBlazeScrollResolver.ts
// Drop this hook into any page Blaze may navigate to.
// It reads the pending scroll contract from sessionStorage and executes it
// once the target element actually exists in the DOM.
//
// Usage:
//   import { useBlazeScrollResolver } from '../hooks/useBlazeScrollResolver';
//   export default function PredictPage() {
//     useBlazeScrollResolver();
//     ...
//   }

import { useEffect } from 'react';
import {
  PENDING_SCROLL_KEY,
  BLAZE_SCROLL_EVENT,
  findScrollTarget,
  scrollToElement,
} from '../utils/blazeScroll';

type PendingScroll = {
  route:     string;
  sectionId: string | null;
  topic:     string | null;
  behavior:  ScrollBehavior;
  requestedAt: number;
};

function readPending(): PendingScroll | null {
  const raw = sessionStorage.getItem(PENDING_SCROLL_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as PendingScroll; }
  catch { sessionStorage.removeItem(PENDING_SCROLL_KEY); return null; }
}

function clearPending() {
  sessionStorage.removeItem(PENDING_SCROLL_KEY);
}

export function useBlazeScrollResolver() {
  useEffect(() => {
    let timeoutId:  ReturnType<typeof setTimeout> | null = null;
    let observer:   MutationObserver | null = null;
    let rafId:      number | null = null;

    const cleanup = () => {
      if (timeoutId)  clearTimeout(timeoutId);
      if (observer)   observer.disconnect();
      if (rafId)      cancelAnimationFrame(rafId);
    };

    const tryResolve = () => {
      const pending = readPending();
      if (!pending || (!pending.sectionId && !pending.topic)) {
        clearPending();
        return;
      }

      // Only act if we're on the right route
      if (pending.route !== window.location.pathname) return;

      let attempts = 0;
      const maxAttempts = 40; // 40 × 150 ms = 6 s max wait
      const intervalMs  = 150;

      const attemptScroll = () => {
        console.log('[Resolver] attempting scroll, pending:', pending);
        const target = findScrollTarget(pending.sectionId, pending.topic);
        console.log('[Resolver] target found:', target);

        if (target) {
          rafId = requestAnimationFrame(() => {
            scrollToElement(target, pending.behavior || 'smooth');
            clearPending();
          });
          cleanup();
          return;
        }

        attempts += 1;
        if (attempts >= maxAttempts) {
          cleanup();
          return;
        }
        timeoutId = setTimeout(attemptScroll, intervalMs);
      };

      // MutationObserver fires the moment the element appears in DOM
      observer = new MutationObserver(() => {
        const target = findScrollTarget(pending.sectionId, pending.topic);
        if (target) {
          rafId = requestAnimationFrame(() => {
            scrollToElement(target, pending.behavior || 'smooth');
            clearPending();
          });
          cleanup();
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      // Also poll as a safety net (covers cases where observer fires too early)
      attemptScroll();
    };

    window.addEventListener(BLAZE_SCROLL_EVENT, tryResolve);
    window.addEventListener('popstate', tryResolve);

    // Run once on mount — handles case where navigation already happened
    // before this component mounted (e.g. fast Bolt HMR)
    tryResolve();

    return () => {
      window.removeEventListener(BLAZE_SCROLL_EVENT, tryResolve);
      window.removeEventListener('popstate', tryResolve);
      cleanup();
    };
  }, []);
}
