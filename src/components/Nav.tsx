import { useEffect, useState, type ReactNode } from 'react';
import { api, useApp } from '../state';
import type { TKey } from '../i18n';
import { currentSub, parseHash, SUBS, useNavTick, type Page } from '../nav';

const ICONS: Record<string, string> = {
  schedule: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
  patients: '<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20.5c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5"/><path d="M16 4.6a3.6 3.6 0 0 1 0 6.8M21.5 20.5c0-2.8-1.7-5.2-4.2-6.1"/>',
  guides: '<path d="M5 19V5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5 2.5 2.5 0 0 0 7.5 23H19"/><path d="M9 7.5h6M9 11h4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  history: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  settings: '<path d="M4 6.5h9M18 6.5h2M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle cx="15.5" cy="6.5" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="17" cy="17.5" r="2.2"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.8h.01"/>',
  more: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
  out: '<path d="M14.5 4H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3.5M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
  down: '<path d="m6 9.5 6 6 6-6"/>',
};
function Icon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <svg className={`ic ${className}`} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
  );
}

const PAGE_LABEL: Record<Page, TKey> = {
  schedule: 'navSchedule', patients: 'navPatients', guides: 'navGuides', search: 'navSearch',
  history: 'navHistory', settings: 'navSettings', help: 'navHelp',
};
const SUB_LABEL: Record<string, TKey> = {
  timeline: 'viewTimeline', week: 'viewWeek', month: 'viewMonth', list: 'viewList', occupancy: 'viewOccupancy', board: 'viewBoard',
  pat: 'guidesPathologies', dev: 'guidesDevices', sc: 'guidesScales', ex: 'guidesExam', bi: 'guidesBilet', rf: 'guidesReferate',
};


function subsFor(p: Page, role?: string): string[] {
  const all = [...(SUBS[p] ?? [])];
  return p === 'guides' && role === 'scheduler' ? all.filter((x) => x !== 'bi' && x !== 'rf') : all;
}

/** Meniu lateral (calculator): grupe, submeniuri în arbore pentru pagina curentă. */
export function Sidebar({ page, versionTip, release }: { page: Page; versionTip: string; release: string }) {
  const { t, me, settings } = useApp();
  useNavTick();
  const item = (p: Page) => {
    const subs = subsFor(p, me?.role);
    const active = page === p;
    const cur = currentSub(p);
    return (
      <div key={p}>
        <a className="s-item" href={`#${p}`} aria-current={active && !(subs.length && parseHash().sub) ? 'page' : active ? 'true' : undefined}>
          <Icon name={p} />
          {t(PAGE_LABEL[p])}
          {subs.length > 0 && <Icon name="down" className={active ? 'tw open' : 'tw'} />}
        </a>
        {active && subs.length > 0 && (
          <ul className="s-sub">
            {subs.map((s) => (
              <li key={s}>
                <a href={`#${p}/${s}`} aria-current={cur === s ? 'page' : undefined}>{t(SUB_LABEL[s])}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };
  const group = (label: TKey, pages: Page[]) => (
    <>
      <div className="s-label">{t(label)}</div>
      {pages.map(item)}
    </>
  );
  return (
    <aside className="sidebar" aria-label={t('navMenu')}>
      <div className="s-brand">
        <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={30} height={30} />
        <span>{t('appName')}</span>
        <span className="ver-pill" title={versionTip}>v{release}</span>
      </div>
      <a className="s-search" href="#search" aria-current={page === 'search' ? 'page' : undefined}>
        <Icon name="search" />
        {t('navSearch')}
      </a>
      {group('navGroupDaily', ['schedule', 'patients'])}
      {group('navGroupClinic', ['guides'])}
      {group('navGroupRecords', ['history'])}
      <div className="s-foot">
        {item('settings')}
        {item('help')}
        <div className="s-user">
          <span className="av" aria-hidden="true">{(me?.full_name || me?.email || '?').slice(0, 1).toUpperCase()}</span>
          <span className="s-who">
            <strong>{me?.full_name || me?.email}</strong>
            {settings.clinic_name && <span>{settings.clinic_name}</span>}
          </span>
          <button className="s-out" onClick={() => void api.signOut()} aria-label={t('signOut')} title={t('signOut')}>
            <Icon name="out" />
          </button>
        </div>
      </div>
    </aside>
  );
}

/** Bară de navigare jos (telefon): 4 secțiuni + „Mai mult”. */
export function TabBar({ page }: { page: Page }) {
  const { t, me, settings } = useApp();
  const [open, setOpen] = useState(false);
  const extra: Page[] = ['history', 'settings', 'help'];
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);
  const tab = (p: Page, label: ReactNode) => (
    <a key={p} className="tab" href={`#${p}`} aria-current={page === p ? 'page' : undefined}>
      <span className="pill"><Icon name={p} /></span>
      {label}
    </a>
  );
  return (
    <>
      <nav className="tabbar" aria-label={t('navMenu')}>
        {tab('schedule', t('navSchedule'))}
        {tab('patients', t('navPatients'))}
        {tab('guides', t('navGuides'))}
        {tab('search', t('navSearch'))}
        <button className="tab" onClick={() => setOpen(true)} aria-expanded={open} aria-current={extra.includes(page) ? 'page' : undefined}>
          <span className="pill"><Icon name="more" /></span>
          {t('navMore')}
        </button>
      </nav>
      {open && (
        <>
          <div className="sheet-back" onClick={() => setOpen(false)} />
          <div className="sheet" role="dialog" aria-label={t('navMore')}>
            <div className="grab" aria-hidden="true" />
            <div className="sheet-who">
              <strong>{me?.full_name || me?.email}</strong>
              {settings.clinic_name && <span className="muted small">{settings.clinic_name}</span>}
            </div>
            {extra.map((p) => (
              <a key={p} className="sheet-item" href={`#${p}`} aria-current={page === p ? 'page' : undefined}>
                <Icon name={p} />
                {t(PAGE_LABEL[p])}
              </a>
            ))}
            <hr />
            <button className="sheet-item danger" onClick={() => void api.signOut()}>
              <Icon name="out" />
              {t('signOut')}
            </button>
          </div>
        </>
      )}
    </>
  );
}
