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
    <div className="grid min-h-screen bg-[#0B0F0E] lg:grid-cols-2">
      {/* Left Showcase */}
      <div className="hidden border-r border-[#29362F] bg-[#121A17] p-12 text-[#F4F7F2] lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B6F23A] text-[#0B0F0E]">
            <Activity className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="font-heading text-lg font-bold tracking-tight">FitTrack Studio</span>
        </div>

        <div className="space-y-6 max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Precision daily tracking for every workout and step.
          </h2>
          <p className="text-sm leading-relaxed text-[#A1ADA5]">
            Monitor daily readiness rings, analyze weekly and monthly trends, and keep your personal fitness logs organized in one crisp workspace.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl border border-[#29362F] bg-[#19231F] p-4">
              <Footprints className="h-5 w-5 text-[#B6F23A]" />
              <p className="metric-num mt-3 text-lg font-bold text-[#F4F7F2]">10,000</p>
              <p className="text-[11px] text-[#A1ADA5]">Daily Step Goal</p>
            </div>
            <div className="rounded-xl border border-[#29362F] bg-[#19231F] p-4">
              <Flame className="h-5 w-5 text-[#78D64B]" />
              <p className="metric-num mt-3 text-lg font-bold text-[#F4F7F2]">500 kcal</p>
              <p className="text-[11px] text-[#A1ADA5]">Burn Target</p>
            </div>
            <div className="rounded-xl border border-[#29362F] bg-[#19231F] p-4">
              <ShieldCheck className="h-5 w-5 text-[#38C982]" />
              <p className="metric-num mt-3 text-lg font-bold text-[#F4F7F2]">Private</p>
              <p className="text-[11px] text-[#A1ADA5]">Isolated Records</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#69766E]">
          FitTrack Personal Fitness Management System
        </p>
      </div>

      {/* Right Auth Panel */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center gap-2.5 justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B6F23A] text-[#0B0F0E]">
              <Activity className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="font-heading text-lg font-bold tracking-tight text-[#F4F7F2]">FitTrack</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
              Sign in to your workspace
            </h1>
            <p className="mt-1 text-sm text-[#A1ADA5]">
              Enter your credentials to continue to your fitness dashboard.
            </p>
          </div>

          <div className="bento-card p-6 sm:p-7">
            {!isFirebaseConfigured && (
              <div className="mb-4 rounded-xl border border-[#29362F] bg-[#121A17] px-3.5 py-2.5 text-xs text-[#A1ADA5]">
                Running in Local Storage mode. Add Firebase keys in <code className="font-mono text-[#D9FF75]">.env</code> anytime for cloud sync.
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl border border-[#F05252]/40 bg-[#F05252]/12 px-3.5 py-2.5 text-xs text-[#F05252]">
                {error}
              </div>
            )}

            {info && (
              <div className="mb-4 rounded-xl border border-[#38C982]/40 bg-[#38C982]/12 px-3.5 py-2.5 text-xs text-[#38C982]">
                {info}
              </div>
            )}

            {!showForgot ? (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69766E]" />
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
                    <label htmlFor="password" className="text-xs font-semibold text-[#A1ADA5]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgot(true);
                        setResetEmail(email);
                        setError('');
                      }}
                      className="text-xs font-semibold text-[#B6F23A] hover:text-[#D9FF75]"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69766E]" />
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
                  <h2 className="text-sm font-bold text-[#F4F7F2]">Reset Password</h2>
                  <p className="mt-1 text-xs text-[#A1ADA5]">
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

            <p className="mt-5 text-center text-xs text-[#A1ADA5]">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-bold text-[#B6F23A] hover:text-[#D9FF75]">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
