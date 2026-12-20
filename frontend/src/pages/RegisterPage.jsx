import { useState } from 'react';
import { Activity, ArrowRight, BarChart3, Lock, Mail, Target, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');

    if (!form.fullName.trim()) {
      return setError('Full name is required.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError('Please enter a valid email address.');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#0B0F0E] lg:grid-cols-2">
      <div className="hidden border-r border-[#29362F] bg-[#121A17] p-12 text-[#F4F7F2] lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B6F23A] text-[#0B0F0E]">
            <Activity className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="font-heading text-lg font-bold tracking-tight">FitTrack Studio</span>
        </div>

        <div className="space-y-6 max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Build consistent habits with visual clarity.
          </h2>
          <p className="text-sm leading-relaxed text-[#A1ADA5]">
            Set customizable daily targets for steps, calories, and workout duration, then watch your progress unfold across weekly and monthly charts.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 rounded-xl border border-[#29362F] bg-[#19231F] p-4">
              <Target className="h-5 w-5 text-[#B6F23A] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F4F7F2]">Custom Fitness Targets</p>
                <p className="text-xs text-[#A1ADA5]">Tailor daily step, calorie, and workout minute goals.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#29362F] bg-[#19231F] p-4">
              <BarChart3 className="h-5 w-5 text-[#38C982] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#F4F7F2]">Interactive Analytics</p>
                <p className="text-xs text-[#A1ADA5]">Compare daily, weekly, and 30-day activity trends.</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#69766E]">
          FitTrack Personal Fitness Management System
        </p>
      </div>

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
              Create your account
            </h1>
            <p className="mt-1 text-sm text-[#A1ADA5]">
              Start tracking daily workouts, steps, and calories burned.
            </p>
          </div>

          <div className="bento-card p-6 sm:p-7">
            {error && (
              <div className="mb-4 rounded-xl border border-[#F05252]/40 bg-[#F05252]/12 px-3.5 py-2.5 text-xs text-[#F05252]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69766E]" />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Alex Morgan"
                    value={form.fullName}
                    onChange={handleChange}
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69766E]" />
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69766E]" />
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={handleChange}
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69766E]" />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Repeat your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className="input-field pl-9"
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#A1ADA5]">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#B6F23A] hover:text-[#D9FF75]">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
