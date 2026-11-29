import { useEffect, useState } from 'react';
import { api, AppProvider, useApp } from './state';
import { Login } from './components/Login';
import { Schedule } from './components/Schedule';
import { HistoryPage } from './components/History';
import { SettingsPage } from './components/Settings';
import { Help } from './components/Help';
import { SearchPage } from './components/Search';
import { PatientsPage } from './components/Patients';
import { GuidesPage } from './components/Guides';
import { IS_TEST } from './envKey';
import { SetPasswordScreen } from './components/PasswordForm';
import { DemoApi } from './data/demoApi';
import { Sidebar, TabBar } from './components/Nav';
import { parseHash, type Page } from './nav';

export default function App() {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [setup, setSetup] = useState(false);

  useEffect(() => {
    const refresh = () => void api.getSessionUserId().then((id) => { setSetup(api.passwordSetupPending()); setUserId(id); });
    refresh();
    return api.onAuthChange(refresh);
  }, []);

  if (userId === undefined) return null;
  return (
    <AppProvider userId={userId}>
      {userId && setup ? <SetPasswordScreen onDone={() => { api.clearPasswordSetup(); setSetup(false); }} /> : userId ? <Shell /> : <Login />}
    </AppProvider>
  );
}

function pageFromHash(): Page {
  return parseHash().page;
}

function Shell() {
  const { t, me, profiles, settings } = useApp();
  const [page, setPage] = useState<Page>(pageFromHash);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Profil încărcat dar inactiv => blocat (RLS blochează oricum datele).
  if (profiles.length > 0 && !me) {
    return (
      <main className="center-card">
        <div className="card">
          <p>{t('notActive')}</p>
          <button onClick={() => void api.signOut()}>{t('signOut')}</button>
        </div>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} versionTip={__APP_VERSION__} release={__APP_RELEASE__} />
      <div className="app-col">
      {IS_TEST && <div className="test-banner" role="note">{t('testBanner')}</div>}
      {api.mode === 'demo' && (
        <div className="demo-banner" role="note">
          {t('demoBanner')}{' '}
          <button
            className="link"
            onClick={() => {
              (api as DemoApi).reset();
              window.location.reload();
            }}
          >
            {t('demoReset')}
          </button>
        </div>
      )}
      <header className="topbar">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={28} height={28} />
          <span>{t('appName')}</span>
          <span className="ver-pill" title={__APP_VERSION__}>v{__APP_RELEASE__}</span>
          {settings.clinic_name && <span className="muted small clinic">{settings.clinic_name}</span>}
        </div>
        <div className="me">
          <span className="muted small">{me?.full_name || me?.email}</span>
          <button className="ghost" onClick={() => void api.signOut()}>
            {t('signOut')}
          </button>
        </div>
      </header>
      <main className="page">
        {page === 'schedule' && <Schedule />}
        {page === 'patients' && <PatientsPage />}
        {page === 'guides' && <GuidesPage />}
        {page === 'search' && <SearchPage />}
        {page === 'history' && <HistoryPage />}
        {page === 'settings' && <SettingsPage />}
        {page === 'help' && <Help />}
      </main>
      </div>
      <TabBar page={page} />
    </div>
  );
}
