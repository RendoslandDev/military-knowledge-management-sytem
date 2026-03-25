import { useState, type FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../lib/api';

// ── Static data ───────────────────────────────────────────────────────────────

const SEEDED_ACCOUNTS = [
  { sn: 'ADM-000',  role: 'Admin'      },
  { sn: 'N-000001', role: 'Commander'  },
  { sn: 'N-000002', role: 'KM Officer' },
  { sn: 'N-001032', role: 'Instructor' },
  { sn: 'N-000872', role: 'Trainee'    },
  { sn: 'N-002001', role: 'Field Op'   },
];

const DEFAULT_PASSWORD = 'MilKMS@2026!';

const TESTIMONIALS = [
  {
    quote: 'Finally, a system that keeps field knowledge from being lost. Every debrief now feeds directly into the knowledge base.',
    author: 'Kol. Prabowo',
    role: 'Commander, 2nd Training Battalion',
    initials: 'KP',
  },
  {
    quote: 'Onboarding new instructors used to take weeks. Now they can access every pedoman and past course in one place.',
    author: 'Maj. Hartono',
    role: 'KM Officer, Training Division',
    initials: 'MH',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const { login } = useAuth();

  const [serviceNumber, setServiceNumber] = useState('');
  const [password, setPassword]           = useState('');
  const [error, setError]                 = useState('');
  const [loading, setLoading]             = useState(false);
  const [testimonialIdx]                  = useState(0);

  const testimonial = TESTIMONIALS[testimonialIdx];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!serviceNumber.trim() || !password.trim()) {
      setError('Please enter your service number and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(serviceNumber.trim(), password);
    } catch (err: unknown) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not connect to server. Start the backend and try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  function fillAccount(sn: string) {
    setServiceNumber(sn);
    setPassword(DEFAULT_PASSWORD);
    setError('');
  }

  return (
    <div className="min-h-screen flex bg-white">

      {/* ── Left: form panel ──────────────────────────────────────────────── */}
      <div className="w-full lg:w-[480px] flex flex-col justify-between px-10 py-10 bg-white border-r border-gray-100 flex-shrink-0">

        {/* Top: logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 leading-tight">MilKMS</p>
            <p className="text-[10px] text-gray-400 leading-tight">Military Knowledge System</p>
          </div>
        </div>

        {/* Middle: form */}
        <div className="w-full max-w-sm mx-auto">

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900">Sign in</h1>
            <p className="text-sm text-gray-400 mt-1">
              Authorized personnel only
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-100
                            text-red-600 text-xs px-3.5 py-3 rounded-lg mb-5">
              <svg className="w-4 h-4 flex-shrink-0 mt-px" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4m0 4h.01" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Service number */}
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5">
                Service number
              </label>
              <input
                type="text"
                placeholder="e.g. N-001032"
                value={serviceNumber}
                onChange={e => setServiceNumber(e.target.value)}
                autoComplete="username"
                className="w-full h-10 px-3.5 text-sm text-gray-800 bg-white
                           border border-gray-200 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1
                           transition-shadow placeholder:text-gray-300"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-medium text-gray-500">Password</label>
                <button type="button"
                  className="text-[11px] text-gray-400 hover:text-gray-600 transition-colors underline underline-offset-2">
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full h-10 px-3.5 text-sm text-gray-800 bg-white
                           border border-gray-200 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1
                           transition-shadow placeholder:text-gray-300"
              />
            </div>

            {/* Remember me */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" className="w-3.5 h-3.5 accent-gray-900 rounded" />
              <span className="text-xs text-gray-500">Remember this device</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-gray-900 text-white text-sm font-medium rounded-lg
                         hover:bg-gray-700 active:scale-[0.98] transition-all
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10"
                      stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Authenticating…
                </span>
              ) : 'Sign in'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-[11px] text-gray-300">quick access</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Seeded accounts */}
          <div>
            <p className="text-[11px] text-gray-400 mb-2">
              Seeded accounts —{' '}
              <code className="font-mono bg-gray-50 border border-gray-100 px-1 py-0.5 rounded text-[10px] text-gray-500">
                {DEFAULT_PASSWORD}
              </code>
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {SEEDED_ACCOUNTS.map(({ sn, role }) => (
                <button
                  key={sn}
                  type="button"
                  onClick={() => fillAccount(sn)}
                  className="text-left px-3 py-2 bg-gray-50 hover:bg-gray-100
                             border border-gray-100 rounded-lg transition-colors group"
                >
                  <span className="font-mono block text-[11px] text-gray-800 group-hover:text-gray-900">{sn}</span>
                  <span className="text-[10px] text-gray-400">{role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom: footer */}
        <p className="text-[10px] text-gray-300 text-center">
          © 2026 Military Department · Restricted System · v1.0.0
        </p>
      </div>

      {/* ── Right: testimonial / brand panel ──────────────────────────────── */}
      <div className="hidden lg:flex flex-1 flex-col justify-between px-16 py-10 bg-gray-50">

        {/* Top nav line */}
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-gray-400 font-medium uppercase tracking-widest">
            MilKMS — Knowledge Management System
          </p>
          <span className="text-[11px] text-gray-300">FY 2026 · Q1</span>
        </div>

        {/* Center: testimonial */}
        <div className="max-w-lg">
          {/* Large quote mark */}
          <svg className="w-10 h-10 text-gray-200 mb-6" viewBox="0 0 40 40" fill="currentColor">
            <path d="M0 20C0 9 9 0 20 0v8C13 8 8 13 8 20h8v20H0V20zm24 0C24 9 33 0 44 0v8C37 8 32 13 32 20h8v20H24V20z"/>
          </svg>

          <blockquote className="text-2xl font-medium text-gray-800 leading-relaxed mb-8">
            "{testimonial.quote}"
          </blockquote>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gray-200 border border-gray-100
                            flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
              {testimonial.initials}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{testimonial.author}</p>
              <p className="text-[11px] text-gray-400">{testimonial.role}</p>
            </div>
          </div>
        </div>

        {/* Bottom: stats row */}
        <div className="flex items-center gap-8">
          {[
            { value: '148', label: 'Documents' },
            { value: '204', label: 'Trainees'  },
            { value: '31',  label: 'Instructors'},
            { value: '8',   label: 'Modules'   },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="text-xl font-semibold text-gray-900">{value}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}