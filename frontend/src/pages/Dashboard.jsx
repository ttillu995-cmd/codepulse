import { useEffect, useState } from 'react';
import { Flame, CheckCircle2, Clock, Trophy, Download, RefreshCw, AlertCircle, Plus, Sparkles } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../lib/api';
import { DIFFICULTY_BADGE, getLastNDays, getTodayDate } from '../lib/constants';
import StatCard from '../components/StatCard';

export default function Dashboard({ user, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      setLoading(true);
      const res = await api.get('/dashboard', { params: { today: getTodayDate() } });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const exportCSV = async () => {
    try {
      const res = await api.get('/problems/csv', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'codepulse-progress.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to export CSV');
    }
  };

  const seedSamples = async () => {
    try {
      setSeeding(true);
      await api.post('/problems/seed', { today: getTodayDate() });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sample problems');
    } finally {
      setSeeding(false);
    }
  };

  if (loading && !data) {
    return <div className="p-8 text-slate-400 text-sm">Loading analytics...</div>;
  }

  if (error && !data) {
    return (
      <div className="p-8 space-y-3">
        <p className="text-rose-400 text-sm">{error}</p>
        <button onClick={load} className="px-3 py-1.5 text-xs rounded-lg bg-indigo-600 text-white">
          Retry
        </button>
      </div>
    );
  }

  const stats = data?.stats || {
    totalLogged: 0, totalSolved: 0, easy: 0, medium: 0, hard: 0,
    currentStreak: 0, longestStreak: 0, solvedToday: 0, hours: '0.0', progress: 0,
    completedGoals: 0, totalGoals: 0
  };
  const activityMap = data?.activityMap || {};
  const last7Days = data?.last7Days || [];
  const recent = data?.recent || [];
  const revisions = data?.revisions || [];
  const topicChart = data?.topicChart || [];

  const diffChart = [
    { name: 'Easy', value: stats.easy || 0, color: '#10b981' },
    { name: 'Medium', value: stats.medium || 0, color: '#f59e0b' },
    { name: 'Hard', value: stats.hard || 0, color: '#f43f5e' }
  ];

  const heatmapDays = getLastNDays(168).map(date => ({
    date,
    count: activityMap[date] || 0
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your daily coding consistency &amp; DSA mastery overview
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('problems')}
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            <Plus size={15} /> Log Problem
          </button>
          <button
            onClick={load}
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      {stats.totalLogged === 0 && (
        <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-sm text-indigo-900 dark:text-indigo-200">
              Start your DSA streak today
            </h2>
            <p className="text-xs text-indigo-700 dark:text-indigo-300/80 mt-1">
              Log your first coding problem or load 6 sample problems to preview streaks, filters, and analytics.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={seedSamples}
              disabled={seeding}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-60"
            >
              <Sparkles size={14} /> {seeding ? 'Loading...' : 'Load Sample Problems'}
            </button>
            <button
              onClick={() => onNavigate('problems')}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-200"
            >
              Add Manually
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Solved"
          value={stats.totalSolved}
          icon={CheckCircle2}
          iconColor="text-emerald-500"
          footer={
            <div className="flex gap-3 text-xs font-medium">
              <span className="text-emerald-500">Easy: {stats.easy}</span>
              <span className="text-amber-500">Med: {stats.medium}</span>
              <span className="text-rose-500">Hard: {stats.hard}</span>
            </div>
          }
        />

        <StatCard
          label="Current Streak"
          value={`${stats.currentStreak} ${stats.currentStreak === 1 ? 'Day' : 'Days'}`}
          icon={Flame}
          iconColor="text-orange-500"
          footer={
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Longest: {stats.longestStreak}d</span>
              <span className={stats.solvedToday > 0 ? 'text-emerald-500 font-medium' : ''}>
                Today: {stats.solvedToday} solved
              </span>
            </div>
          }
        />

        <StatCard
          label="Practice Time"
          value={`${stats.hours}h`}
          icon={Clock}
          iconColor="text-indigo-500"
          footer={
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Across {stats.totalLogged} logged problem{stats.totalLogged === 1 ? '' : 's'}
            </p>
          }
        />

        <StatCard
          label="Syllabus Progress"
          value={`${stats.progress}%`}
          icon={Trophy}
          iconColor="text-amber-500"
          footer={
            <div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-1">
                <div
                  className="h-1.5 bg-indigo-600 rounded-full transition-all"
                  style={{ width: `${stats.progress || 0}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                Goals: {stats.completedGoals}/{stats.totalGoals} completed
              </p>
            </div>
          }
        />
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-sm">Coding Activity Heatmap (Last 24 Weeks)</h3>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Less</span>
            <span className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-800" />
            <span className="w-3 h-3 rounded-sm bg-emerald-300 dark:bg-emerald-800" />
            <span className="w-3 h-3 rounded-sm bg-emerald-500" />
            <span className="w-3 h-3 rounded-sm bg-emerald-400" />
            <span>More</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-rows-7 grid-flow-col gap-1.5 w-max">
            {heatmapDays.map(d => (
              <div
                key={d.date}
                title={`${d.date}: ${d.count} solved`}
                className={`w-3.5 h-3.5 rounded-sm transition-colors ${
                  d.count === 0 ? 'bg-slate-200 dark:bg-slate-800' :
                  d.count === 1 ? 'bg-emerald-300 dark:bg-emerald-800' :
                  d.count <= 3 ? 'bg-emerald-500' : 'bg-emerald-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold text-sm mb-4">7-Day Solving Trend</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last7Days}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Area type="monotone" dataKey="solved" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col">
          <h3 className="font-semibold text-sm mb-2">Difficulty Split</h3>
          {stats.totalSolved === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 h-56">
              Solve your first problem to see difficulty breakdown.
            </div>
          ) : (
            <div className="h-56 flex flex-col justify-between">
              <ResponsiveContainer width="100%" height="82%">
                <PieChart>
                  <Pie data={diffChart} dataKey="value" innerRadius={45} outerRadius={72} paddingAngle={2}>
                    {diffChart.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 text-xs">
                {diffChart.map(d => (
                  <span key={d.name} className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name}: {d.value}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold text-sm mb-4">Topic-Wise DSA Mastery</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicChart}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} interval={0} angle={-25} textAnchor="end" height={60} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="solved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Recent Activity</h3>
            <button onClick={() => onNavigate('problems')} className="text-xs text-indigo-500 hover:underline">
              View all
            </button>
          </div>
          {recent.length === 0 ? (
            <p className="text-xs text-slate-500">No problems logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recent.map(p => (
                <div key={p._id} className="flex justify-between items-center gap-2 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 last:border-b-0">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{p.title}</p>
                    <span className="text-slate-500">{p.topic} &bull; {p.solvedDate}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full border shrink-0 ${DIFFICULTY_BADGE[p.difficulty] || ''}`}>
                    {p.difficulty}
                  </span>
                </div>
              ))}
            </div>
          )}

          {revisions.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-amber-500 flex items-center gap-1 mb-1.5">
                <AlertCircle size={13} /> Needs Revision ({revisions.length})
              </p>
              <div className="space-y-1">
                {revisions.slice(0, 4).map(r => (
                  <p key={r._id} className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    &bull; {r.title} ({r.topic})
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
