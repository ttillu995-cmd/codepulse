import { useEffect, useState } from 'react';
import api, { clearUserSession, getSavedUser, saveUserSession } from './lib/api';
import AuthPage from './components/AuthPage';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ProblemsPage from './pages/ProblemsPage';
import TopicsPage from './pages/TopicsPage';
import GoalsNotesPage from './pages/GoalsNotesPage';

export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [tab, setTab] = useState('dashboard');
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('cp_theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('cp_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('cp:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('cp:unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (!user?.token) return;
    api.get('/auth/me')
      .then(({ data }) => {
        const merged = { ...user, ...data };
        saveUserSession(merged);
        setUser(merged);
      })
      .catch(() => {
        // 401 is handled by interceptor; ignore transient network errors
      });
  }, []);

  const handleLogout = () => {
    clearUserSession();
    setUser(null);
  };

  if (!user) {
    return <AuthPage onSuccess={(u) => { setUser(u); setTab('dashboard'); }} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        user={user}
        tab={tab}
        onTabChange={setTab}
        dark={dark}
        onToggleDark={() => setDark(d => !d)}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-5 sm:p-7 max-w-6xl w-full mx-auto">
        {tab === 'dashboard' && <Dashboard user={user} onNavigate={setTab} />}
        {tab === 'problems' && <ProblemsPage />}
        {tab === 'topics' && <TopicsPage />}
        {tab === 'goals' && <GoalsNotesPage />}
      </main>
    </div>
  );
}
