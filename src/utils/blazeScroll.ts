// src/utils/blazeScroll.ts
// Blaze scroll contract — navigate first, scroll second, wait for DOM.
// Used by BlazeChat.tsx to request scrolls. Resolved by useBlazeScrollResolver
// on each page Blaze may navigate to.

export type BlazeScrollRequest = {
  route?: string;
  sectionId?: string;
  topic?: string;
  behavior?: ScrollBehavior;
};

export const PENDING_SCROLL_KEY = 'blaze_pending_scroll';
export const BLAZE_SCROLL_EVENT = 'blaze:scroll-request';

/** Normalize a topic string to a stable data-attribute value */
export function normalizeTopic(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/** Get the sticky header height so we never scroll under it */
export function getStickyHeaderOffset(): number {
  const header =
    document.querySelector("[data-sticky-header='true']") ||
    document.querySelector('header');
  if (!header) return 96;
  const rect = (header as HTMLElement).getBoundingClientRect();
  return Math.max(80, Math.ceil(rect.height) + 16);
}

/** Find a scroll target by sectionId or normalized topic */
export function findScrollTarget(
  sectionId?: string | null,
  topic?: string | null
): HTMLElement | null {
  if (sectionId) {
    const byId = document.getElementById(sectionId);
    if (byId) return byId;
  }

  if (topic) {
    const n = normalizeTopic(topic);
    const selectors = [
      `[data-scroll-target="${n}"]`,
      `[data-topic="${n}"]`,
      `[data-topic-slug="${n}"]`,
      `[data-section-topic="${n}"]`,
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el as HTMLElement;
    }
  }

  return null;
}

/** Scroll to an element accounting for sticky header */
export function scrollToElement(
  el: HTMLElement,
  behavior: ScrollBehavior = 'smooth'
) {
  const offset = getStickyHeaderOffset();
  const top = window.scrollY + el.getBoundingClientRect().top - offset;
  window.scrollTo({ top: Math.max(0, top), behavior });
}

/**
 * Primary entry point — call this from BlazeChat for all navigation + scroll.
 * Stores the request in sessionStorage so it survives route transitions,
 * navigates if the route differs from current, then fires the resolver event.
 */
export function requestBlazeScroll(request: BlazeScrollRequest) {
  const targetRoute = request.route || window.location.pathname;

  const payload = {
    route:     targetRoute,
    sectionId: request.sectionId || null,
    topic:     request.topic     || null,
    behavior:  request.behavior  || 'smooth',
    requestedAt: Date.now(),
  };

  sessionStorage.setItem(PENDING_SCROLL_KEY, JSON.stringify(payload));

  if (targetRoute !== window.location.pathname) {
    window.history.pushState({}, '', targetRoute);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  // Let the resolver hook know a scroll is pending
  window.dispatchEvent(new CustomEvent(BLAZE_SCROLL_EVENT));
}

/** Navigate to a route only — no scroll target */
export function blazeNavigate(route: string, delayMs = 800) {
  setTimeout(() => {
    window.history.pushState({}, '', route);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, delayMs);
}
