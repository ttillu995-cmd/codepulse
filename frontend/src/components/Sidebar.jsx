import { LayoutDashboard, Layers, Code2, Target, Sun, Moon, LogOut, Terminal } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'problems', label: 'Coding Problems', icon: Code2 },
  { id: 'topics', label: 'Topic Roadmap', icon: Layers },
  { id: 'goals', label: 'Goals & Notes', icon: Target }
];

export default function Sidebar({ user, tab, onTabChange, dark, onToggleDark, onLogout }) {
  return (
    <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-4 flex md:flex-col justify-between gap-4 shrink-0">
      <div className="flex md:flex-col items-center md:items-stretch justify-between md:justify-start gap-3 w-full">
        <div className="flex items-center gap-2.5 font-bold text-lg px-1 md:mb-4">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
            <Terminal size={18} />
          </div>
          <span>CodePulse</span>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="flex md:flex-col gap-2 items-center md:items-stretch shrink-0">
        <div className="hidden md:block px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 mb-1">
          <p className="text-xs font-semibold truncate">{user?.name}</p>
          <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
        </div>

        <button
          onClick={onToggleDark}
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
          <span className="hidden md:inline">{dark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut size={16} />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>
    </aside>
  );
}
