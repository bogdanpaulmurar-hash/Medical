import { useEffect, useState } from 'react';

export type Page = 'schedule' | 'patients' | 'guides' | 'search' | 'history' | 'settings' | 'help';
export const PAGES: Page[] = ['schedule', 'patients', 'guides', 'search', 'history', 'settings', 'help'];

/** Submeniuri care trăiesc în hash: #schedule/week, #guides/sc. */
export const SCHEDULE_VIEWS = ['timeline', 'week', 'month', 'list', 'occupancy', 'board'] as const;
export const GUIDE_TABS = ['pat', 'dev', 'sc', 'ex', 'bi', 'rf'] as const;
export const SUBS: Partial<Record<Page, readonly string[]>> = { schedule: SCHEDULE_VIEWS, guides: GUIDE_TABS };

export function parseHash(): { page: Page; sub: string | null } {
  const [p, s] = window.location.hash.replace('#', '').split('/');
  const page = (PAGES as string[]).includes(p) ? (p as Page) : 'schedule';
  return { page, sub: s || null };
}

export function defaultSub(page: Page): string | null {
  if (page === 'guides') return 'pat';
  if (page === 'schedule') {
    try {
      const v = localStorage.getItem('medsched-view');
      if (v && (SCHEDULE_VIEWS as readonly string[]).includes(v)) return v;
    } catch {
      /* ignore */
    }
    return window.innerWidth < 700 ? 'timeline' : 'week';
  }
  return null;
}

/** Submeniul activ al unei pagini: din hash dacă e valid, altfel valoarea implicită. */
export function currentSub(page: Page): string | null {
  const h = parseHash();
  const subs = SUBS[page];
  if (h.page === page && h.sub && subs?.includes(h.sub)) return h.sub;
  return defaultSub(page);
}

/** Actualizează hash-ul fără a naviga și anunță meniul lateral. */
export function setSub(page: Page, sub: string) {
  window.history.replaceState(null, '', `#${page}/${sub}`);
  window.dispatchEvent(new Event('subchange'));
}

/** Re-randare la orice schimbare de pagină sau submeniu. */
export function useNavTick(): void {
  const [, setN] = useState(0);
  useEffect(() => {
    const on = () => setN((n) => n + 1);
    window.addEventListener('hashchange', on);
    window.addEventListener('subchange', on);
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('subchange', on);
    };
  }, []);
}
