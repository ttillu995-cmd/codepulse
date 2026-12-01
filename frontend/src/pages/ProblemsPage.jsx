import { useEffect, useState } from 'react';
import { Plus, Trash2, ExternalLink, Pencil, X, Search, Sparkles } from 'lucide-react';
import api from '../lib/api';
import {
  DEFAULT_TOPICS,
  DIFFICULTIES,
  DIFFICULTY_BADGE,
  PROBLEM_STATUSES,
  STATUS_BADGE,
  getTodayDate
} from '../lib/constants';

const createEmptyForm = () => ({
  title: '',
  url: '',
  difficulty: 'Medium',
  topic: 'Arrays',
  status: 'Solved',
  approach: '',
  complexity: 'O(n) / O(1)',
  timeSpentMinutes: 30,
  solvedDate: getTodayDate()
});

export default function ProblemsPage() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState({ search: '', topic: 'All', difficulty: 'All', status: 'All' });
  const [form, setForm] = useState(createEmptyForm);

  const load = async (activeFilter = filter) => {
    try {
      setError('');
      setLoading(true);
      const { data } = await api.get('/problems', { params: activeFilter });
      setProblems(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      load(filter);
    }, 150);
    return () => clearTimeout(timer);
  }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.put(`/problems/${editingId}`, form);
        setEditingId(null);
      } else {
        await api.post('/problems', form);
      }
      setForm(createEmptyForm());
      await load(filter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save problem');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (problem) => {
    setEditingId(problem._id);
    setForm({
      title: problem.title || '',
      url: problem.url || '',
      difficulty: problem.difficulty || 'Medium',
      topic: problem.topic || 'Arrays',
      status: problem.status || 'Solved',
      approach: problem.approach || '',
      complexity: problem.complexity || '',
      timeSpentMinutes: problem.timeSpentMinutes ?? 30,
      solvedDate: problem.solvedDate || getTodayDate()
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(createEmptyForm());
  };

  const quickStatusChange = async (problem, newStatus) => {
    try {
      await api.put(`/problems/${problem._id}`, { status: newStatus });
      await load(filter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const deleteProblem = async (id) => {
    try {
      await api.delete(`/problems/${id}`);
      if (editingId === id) cancelEdit();
      await load(filter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete problem');
    }
  };

  const seedSamples = async () => {
    try {
      setSaving(true);
      await api.post('/problems/seed', { today: getTodayDate() });
      await load(filter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sample problems');
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    total: problems.length,
    easy: problems.filter(p => p.difficulty === 'Easy').length,
    medium: problems.filter(p => p.difficulty === 'Medium').length,
    hard: problems.filter(p => p.difficulty === 'Hard').length
  };

  const hasActiveFilters =
    filter.search || filter.topic !== 'All' || filter.difficulty !== 'All' || filter.status !== 'All';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold">Coding Problems</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log DSA problems, filter by difficulty or topic, and track revisions
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-lg">
          <span>Showing: <strong>{counts.total}</strong></span>
          <span className="text-emerald-500">Easy {counts.easy}</span>
          <span className="text-amber-500">Med {counts.medium}</span>
          <span className="text-rose-500">Hard {counts.hard}</span>
        </div>
      </div>

      {error && (
        <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-semibold">
            {editingId ? 'Edit Problem' : 'Log New Problem'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            placeholder="Problem Name (e.g. Two Sum)"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          />
          <input
            placeholder="Problem URL (optional)"
            value={form.url}
            onChange={e => setForm({ ...form, url: e.target.value })}
            className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          />
          <select
            value={form.topic}
            onChange={e => setForm({ ...form, topic: e.target.value })}
            className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            {DEFAULT_TOPICS.map(t => <option key={t}>{t}</option>)}
          </select>
          <div className="flex gap-2">
            <select
              value={form.difficulty}
              onChange={e => setForm({ ...form, difficulty: e.target.value })}
              className="w-1/2 px-2.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
            </select>
            <select
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
              className="w-1/2 px-2.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {PROBLEM_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <input
            placeholder="Approach / Key takeaway"
            value={form.approach}
            onChange={e => setForm({ ...form, approach: e.target.value })}
            className="sm:col-span-2 px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          />
          <div className="flex gap-2">
            <input
              placeholder="Complexity (O(n))"
              value={form.complexity}
              onChange={e => setForm({ ...form, complexity: e.target.value })}
              className="w-1/2 px-2.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <input
              type="number"
              min={0}
              title="Minutes spent"
              placeholder="Mins"
              value={form.timeSpentMinutes}
              onChange={e => setForm({ ...form, timeSpentMinutes: Number(e.target.value) })}
              className="w-1/2 px-2.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="date"
              value={form.solvedDate}
              onChange={e => setForm({ ...form, solvedDate: e.target.value })}
              className="w-1/2 px-2 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-1/2 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg py-2 disabled:opacity-60 transition-colors"
            >
              <Plus size={16} /> {editingId ? 'Save' : 'Log'}
            </button>
          </div>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...DIFFICULTIES].map(diff => {
            const active = filter.difficulty === diff;
            return (
              <button
                key={diff}
                onClick={() => setFilter({ ...filter, difficulty: diff })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {diff === 'All' ? 'All Difficulties' : diff}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Search title or approach..."
              value={filter.search}
              onChange={e => setFilter({ ...filter, search: e.target.value })}
              className="pl-8 pr-3 py-1.5 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            />
          </div>
          <select
            value={filter.topic}
            onChange={e => setFilter({ ...filter, topic: e.target.value })}
            className="px-3 py-1.5 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <option value="All">All Topics</option>
            {DEFAULT_TOPICS.map(t => <option key={t}>{t}</option>)}
          </select>
          <select
            value={filter.status}
            onChange={e => setFilter({ ...filter, status: e.target.value })}
            className="px-3 py-1.5 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <option value="All">All Statuses</option>
            {PROBLEM_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        {loading && problems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading problems...</div>
        ) : problems.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-500">
              {hasActiveFilters
                ? 'No problems match your current filters.'
                : 'No coding problems logged yet.'}
            </p>
            {hasActiveFilters ? (
              <button
                onClick={() => setFilter({ search: '', topic: 'All', difficulty: 'All', status: 'All' })}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={seedSamples}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-indigo-600 text-white"
              >
                <Sparkles size={14} /> Load 6 Sample Problems
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3.5">Problem</th>
                <th className="p-3.5">Topic</th>
                <th className="p-3.5">Difficulty</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Date &amp; Time</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {problems.map(p => (
                <tr key={p._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-medium max-w-md">
                    <div className="flex items-center gap-2">
                      <span>{p.title}</span>
                      {p.url && (
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          title="Open problem link"
                          className="text-indigo-500 hover:text-indigo-400"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                      {p.complexity && (
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {p.complexity}
                        </span>
                      )}
                    </div>
                    {p.approach && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-normal line-clamp-2">
                        {p.approach}
                      </p>
                    )}
                  </td>
                  <td className="p-3.5 text-xs">
                    <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800">
                      {p.topic}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${DIFFICULTY_BADGE[p.difficulty] || ''}`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={p.status}
                      onChange={e => quickStatusChange(p, e.target.value)}
                      className={`text-xs px-2 py-1 rounded-md font-medium border border-transparent focus:outline-none ${STATUS_BADGE[p.status] || 'bg-slate-100 dark:bg-slate-800'}`}
                    >
                      {PROBLEM_STATUSES.map(s => (
                        <option key={s} value={s} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-xs text-slate-500 whitespace-nowrap">
                    <div>{p.solvedDate}</div>
                    <div className="text-[11px]">{p.timeSpentMinutes || 0} min</div>
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => startEdit(p)}
                      title="Edit problem"
                      className="text-slate-400 hover:text-indigo-500 mr-2.5"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => deleteProblem(p._id)}
                      title="Delete problem"
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
