import { useEffect, useState } from 'react';
import { Trash2, CheckCircle2, Circle, Bookmark, Plus } from 'lucide-react';
import api from '../lib/api';
import { DEFAULT_TOPICS } from '../lib/constants';

export default function GoalsNotesPage() {
  const [goals, setGoals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [goalForm, setGoalForm] = useState({ title: '', target: 1 });
  const [noteForm, setNoteForm] = useState({ title: '', topic: 'Arrays', content: '', complexity: '' });
  const [noteFilterTopic, setNoteFilterTopic] = useState('All');
  const [revisionOnly, setRevisionOnly] = useState(false);
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      setError('');
      const [g, n] = await Promise.all([api.get('/goals'), api.get('/notes')]);
      setGoals(g.data || []);
      setNotes(n.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load goals & notes');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addGoal = async (e) => {
    e.preventDefault();
    try {
      await api.post('/goals', goalForm);
      setGoalForm({ title: '', target: 1 });
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add goal');
    }
  };

  const incrementGoal = async (g) => {
    const nextCurrent = Math.min(g.target || 1, (g.current || 0) + 1);
    await api.put(`/goals/${g._id}`, {
      current: nextCurrent,
      completed: nextCurrent >= (g.target || 1)
    });
    await loadAll();
  };

  const addNote = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notes', noteForm);
      setNoteForm({ title: '', topic: 'Arrays', content: '', complexity: '' });
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save note');
    }
  };

  const filteredNotes = notes.filter(n => {
    if (revisionOnly && !n.revision) return false;
    if (noteFilterTopic !== 'All' && n.topic !== noteFilterTopic) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Goals &amp; Revision Notes</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Set daily practice targets and save reusable DSA patterns &amp; templates
        </p>
      </div>

      {error && (
        <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-lg font-bold">Daily Goals</h2>
          <form onSubmit={addGoal} className="flex gap-2">
            <input
              required
              placeholder="New daily target (e.g. Solve 2 DP mediums)"
              value={goalForm.title}
              onChange={e => setGoalForm({ ...goalForm, title: e.target.value })}
              className="flex-1 px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            />
            <input
              type="number"
              min={1}
              max={50}
              title="Target count"
              value={goalForm.target}
              onChange={e => setGoalForm({ ...goalForm, target: Number(e.target.value) })}
              className="w-16 px-2 py-2 text-sm text-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            />
            <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg">
              Add
            </button>
          </form>

          <div className="space-y-2">
            {goals.length === 0 ? (
              <p className="text-xs text-slate-500 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                No goals yet. Add your first daily target above.
              </p>
            ) : (
              goals.map(g => (
                <div key={g._id} className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center gap-3">
                  <button
                    onClick={async () => {
                      await api.put(`/goals/${g._id}`, { completed: !g.completed });
                      loadAll();
                    }}
                    className="flex items-center gap-2.5 text-sm text-left min-w-0"
                  >
                    {g.completed
                      ? <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />
                      : <Circle className="text-slate-400 shrink-0" size={18} />}
                    <span className={`truncate ${g.completed ? 'line-through text-slate-400' : ''}`}>
                      {g.title}
                    </span>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    {(g.target || 1) > 1 && (
                      <button
                        onClick={() => incrementGoal(g)}
                        className="inline-flex items-center gap-0.5 text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        <Plus size={12} /> {g.current || 0}/{g.target}
                      </button>
                    )}
                    <button
                      onClick={async () => {
                        await api.delete(`/goals/${g._id}`);
                        loadAll();
                      }}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-lg font-bold">Concept &amp; Revision Notes</h2>
            <div className="flex items-center gap-2">
              <select
                value={noteFilterTopic}
                onChange={e => setNoteFilterTopic(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <option value="All">All Topics</option>
                {DEFAULT_TOPICS.map(t => <option key={t}>{t}</option>)}
              </select>
              <button
                onClick={() => setRevisionOnly(!revisionOnly)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                  revisionOnly
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                Bookmarked
              </button>
            </div>
          </div>

          <form onSubmit={addNote} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <input
                required
                placeholder="Pattern / Concept Title"
                value={noteForm.title}
                onChange={e => setNoteForm({ ...noteForm, title: e.target.value })}
                className="flex-1 min-w-[160px] px-3 py-1.5 text-sm rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
              <select
                value={noteForm.topic}
                onChange={e => setNoteForm({ ...noteForm, topic: e.target.value })}
                className="px-2.5 py-1.5 text-sm rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {DEFAULT_TOPICS.map(t => <option key={t}>{t}</option>)}
              </select>
              <input
                placeholder="Complexity (O(n log n))"
                value={noteForm.complexity}
                onChange={e => setNoteForm({ ...noteForm, complexity: e.target.value })}
                className="w-36 px-3 py-1.5 text-sm rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Key intuition & template..."
              value={noteForm.content}
              onChange={e => setNoteForm({ ...noteForm, content: e.target.value })}
              className="w-full px-3 py-1.5 text-sm rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <button className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg">
              Save Note
            </button>
          </form>

          <div className="space-y-2.5">
            {filteredNotes.length === 0 ? (
              <p className="text-xs text-slate-500 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                No notes match this filter yet.
              </p>
            ) : (
              filteredNotes.map(n => (
                <div key={n._id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-semibold text-sm flex flex-wrap items-center gap-2">
                        <span>{n.title}</span>
                        {n.topic && (
                          <span className="text-[11px] font-normal px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {n.topic}
                          </span>
                        )}
                        {n.complexity && (
                          <span className="text-xs font-mono text-indigo-500">{n.complexity}</span>
                        )}
                      </h3>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={async () => {
                          await api.put(`/notes/${n._id}`, { revision: !n.revision });
                          loadAll();
                        }}
                        title="Bookmark for revision"
                        className={n.revision ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'}
                      >
                        <Bookmark size={15} />
                      </button>
                      <button
                        onClick={async () => {
                          await api.delete(`/notes/${n._id}`);
                          loadAll();
                        }}
                        title="Delete note"
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 whitespace-pre-line">{n.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
