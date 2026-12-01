import { useState } from 'react';
import { Terminal, Eye, EyeOff, ArrowRight, Flame, CheckCircle2, BarChart3 } from 'lucide-react';
import api, { saveUserSession } from '../lib/api';

export default function AuthPage({ onSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? form
        : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      saveUserSession(data);
      onSuccess(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="hidden md:flex flex-col justify-between p-8 bg-gradient-to-br from-indigo-950/90 via-slate-900 to-slate-950 border-r border-slate-800">
          <div>
            <div className="flex items-center gap-2.5 text-xl font-bold text-white">
              <div className="p-2 rounded-lg bg-indigo-600">
                <Terminal size={20} />
              </div>
              CodePulse
            </div>
            <h2 className="text-2xl font-bold mt-8 leading-snug text-white">
              Your personal DSA practice &amp; consistency tracker.
            </h2>
            <p className="text-sm text-slate-400 mt-3">
              Log solved problems, filter by difficulty and topic, maintain daily coding streaks, and keep revision notes in one focused workspace.
            </p>
          </div>

          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>Track Easy, Medium, and Hard problems</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Flame size={16} className="text-orange-400 shrink-0" />
              <span>Automatic daily streaks &amp; 24-week heatmap</span>
            </div>
            <div className="flex items-center gap-2.5">
              <BarChart3 size={16} className="text-indigo-400 shrink-0" />
              <span>Topic mastery roadmap &amp; revision queue</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-7 sm:p-9 space-y-5 flex flex-col justify-center">
          <div className="md:hidden flex items-center gap-2 text-lg font-bold">
            <Terminal className="text-indigo-500" size={20} /> CodePulse
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {isRegister ? 'Start tracking your DSA journey locally' : 'Sign in to view your DSA progress and streaks'}
            </p>
          </div>

          {error && (
            <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 px-3 py-2.5 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-3.5">
            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="Alex Developer"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <div className="relative">
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 rounded-lg text-sm font-medium text-white flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? 'Please wait...' : (isRegister ? 'Create Account' : 'Sign In')}
            {!loading && <ArrowRight size={15} />}
          </button>

          <p className="text-xs text-center text-slate-400">
            {isRegister ? 'Already have an account?' : 'New to CodePulse?'}{' '}
            <button
              type="button"
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-indigo-400 hover:text-indigo-300 font-medium underline"
            >
              {isRegister ? 'Sign In' : 'Create an account'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
