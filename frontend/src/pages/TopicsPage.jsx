import { useEffect, useState } from 'react';
import api from '../lib/api';
import { TOPIC_STATUSES } from '../lib/constants';

export default function TopicsPage() {
  const [topics, setTopics] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setError('');
        const { data } = await api.get('/topics');
        setTopics(data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load topics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const update = async (id, patch) => {
    try {
      setError('');
      const { data } = await api.put(`/topics/${id}`, patch);
      setTopics(prev => prev.map(t => (t._id === id ? data : t)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update topic');
    }
  };

  const totalSolved = topics.reduce((sum, t) => sum + (t.easy || 0) + (t.medium || 0) + (t.hard || 0), 0);
  const totalTarget = topics.reduce((sum, t) => sum + (t.target || 20), 0) || 1;
  const overallPct = Math.min(100, Math.round((totalSolved / totalTarget) * 100));

  const visibleTopics = statusFilter === 'All'
    ? topics
    : topics.filter(t => t.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold">DSA Topic Roadmap</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track topic mastery, set problem targets, and keep study notes
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...TOPIC_STATUSES].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex justify-between text-xs font-medium mb-2">
          <span>Overall Roadmap Completion ({totalSolved} / {totalTarget} problems)</span>
          <span className="text-indigo-500">{overallPct}%</span>
        </div>
        <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full">
          <div className="h-2 bg-indigo-600 rounded-full transition-all" style={{ width: `${overallPct}%` }} />
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading topics...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleTopics.map(t => {
            const total = (t.easy || 0) + (t.medium || 0) + (t.hard || 0);
            const target = t.target || 20;
            const pct = Math.min(100, Math.round((total / target) * 100));

            return (
              <div key={t._id} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="font-semibold truncate">{t.name}</h3>
                  <select
                    value={t.status}
                    onChange={e => update(t._id, { status: e.target.value })}
                    className="text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    {TOPIC_STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>

                <div className="flex justify-between items-center text-xs text-slate-500">
                  <span>{total} / {target} solved ({pct}%)</span>
                  <label className="flex items-center gap-1">
                    <span>Target:</span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      defaultValue={target}
                      onBlur={e => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        if (val !== target) update(t._id, { target: val });
                      }}
                      className="w-12 px-1.5 py-0.5 text-xs rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center"
                    />
                  </label>
                </div>

                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full">
                  <div className="h-1.5 bg-indigo-600 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {[
                    { key: 'easy', color: 'text-emerald-500' },
                    { key: 'medium', color: 'text-amber-500' },
                    { key: 'hard', color: 'text-rose-500' }
                  ].map(({ key, color }) => (
                    <div key={key} className="bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                      <span className={`capitalize font-medium ${color}`}>{key}</span>
                      <div className="flex justify-center items-center gap-2 mt-1">
                        <button
                          onClick={() => update(t._id, { [key]: Math.max(0, (t[key] || 0) - 1) })}
                          className="px-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded"
                        >
                          -
                        </button>
                        <span className="font-bold min-w-[1.25rem]">{t[key] || 0}</span>
                        <button
                          onClick={() => update(t._id, { [key]: (t[key] || 0) + 1 })}
                          className="px-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 rounded"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <input
                  key={`${t._id}-${t.notes || ''}`}
                  defaultValue={t.notes || ''}
                  onBlur={e => {
                    if (e.target.value !== (t.notes || '')) {
                      update(t._id, { notes: e.target.value });
                    }
                  }}
                  placeholder="Topic notes (auto-saves on blur)..."
                  className="w-full text-xs px-2.5 py-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
