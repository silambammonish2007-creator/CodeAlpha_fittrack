import { useState } from 'react';
import { Activity, ArrowRight, Flame, Footprints, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, resetPassword, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetting, setResetting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setInfo('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (resetting) return;
    setError('');
    setInfo('');

    if (!resetEmail.trim()) {
      setError('Enter your email address to reset your password.');
      return;
    }

    setResetting(true);
    try {
      const res = await resetPassword(resetEmail);
      setInfo(res.message);
      setShowForgot(false);
    } catch (err) {
      setError(err.message || 'Unable to process password reset.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f4f3ee] lg:grid-cols-2">
      {/* Left Athletic Showcase */}
      <div className="relative hidden overflow-hidden bg-[#151821] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white">
            <Activity className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="text-lg font-extrabold tracking-tight">PulseTrack Studio</span>
        </div>

        <div className="relative space-y-6 max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Precision daily tracking for every workout and step.
          </h2>
          <p className="text-sm leading-relaxed text-zinc-400">
            Monitor daily readiness rings, analyze weekly and monthly trends, and keep your personal fitness logs organized in one clean athletic workspace.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-4">
              <Footprints className="h-5 w-5 text-teal-400" />
              <p className="metric-num mt-3 text-lg font-bold">10,000</p>
              <p className="text-[11px] text-zinc-400">Daily Step Goal</p>
            </div>
            <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-4">
              <Flame className="h-5 w-5 text-orange-400" />
              <p className="metric-num mt-3 text-lg font-bold">500 kcal</p>
              <p className="text-[11px] text-zinc-400">Burn Target</p>
            </div>
            <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-4">
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
              <p className="metric-num mt-3 text-lg font-bold">Private</p>
              <p className="text-[11px] text-zinc-400">Isolated Records</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-zinc-500">
          PulseTrack Personal Fitness Management System
        </p>
      </div>

      {/* Right Auth Panel */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center gap-2.5 justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white">
              <Activity className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#151821]">PulseTrack</span>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#151821]">
              Sign in to your workspace
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              Enter your credentials to continue to your fitness dashboard.
            </p>
          </div>

          <div className="bento-card p-6 sm:p-7">
            {!isFirebaseConfigured && (
              <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-800">
                Running in Local Storage mode. Add Firebase keys in <code className="font-mono">.env</code> anytime for cloud sync.
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            {info && (
              <div className="mb-4 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-800">
                {info}
              </div>
            )}

            {!showForgot ? (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-stone-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field pl-9"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="password" className="text-xs font-semibold text-stone-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgot(true);
                        setResetEmail(email);
                        setError('');
                      }}
                      className="text-xs font-semibold text-orange-600 hover:text-orange-500"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pl-9"
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                  {loading ? 'Signing in...' : 'Login'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleReset} noValidate className="space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-[#151821]">Reset Password</h2>
                  <p className="mt-1 text-xs text-stone-500">
                    Enter your account email to receive reset instructions.
                  </p>
                </div>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="input-field"
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    className="btn-secondary flex-1"
                  >
                    Back
                  </button>
                  <button type="submit" disabled={resetting} className="btn-primary flex-1">
                    {resetting ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>
              </form>
            )}

            <p className="mt-5 text-center text-xs text-stone-500">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-bold text-orange-600 hover:text-orange-500">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
