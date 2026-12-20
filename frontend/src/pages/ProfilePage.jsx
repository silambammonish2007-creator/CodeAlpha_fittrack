import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Database,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import WeeklyActivityChart from '../charts/WeeklyActivityChart';
import CircularProgress from '../components/CircularProgress';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import {
  compressImageFile,
  GENDER_OPTIONS,
  getDefaultAiAvatar,
  getResolvedAvatar,
} from '../utils/avatarUtils';
import { getCategoryMeta } from '../utils/categoryMeta';
import {
  aggregateWeeklyMetrics,
  getLocalDateString,
  isWorkoutActivity,
  summarizeActivitiesForDate,
} from '../utils/fitnessUtils';

export default function ProfilePage() {
  const { user, isFirebaseConfigured, saveProfile, refreshProfile, logout } = useAuth();
  const { activities, dashboardActivities, isShowingDemo, reloadActivities } = useFitness();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    age: user?.age !== undefined && user?.age !== '' ? String(user.age) : '',
    gender: user?.gender || 'Male',
    profileImage: user?.profileImage || '',
    stepGoal: String(user?.stepGoal || 10000),
    calorieGoal: String(user?.calorieGoal || 500),
    workoutGoal: String(user?.workoutGoal || 60),
  });
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing && user) {
      setForm({
        fullName: user.fullName || '',
        age: user.age !== undefined && user.age !== '' ? String(user.age) : '',
        gender: user.gender || 'Male',
        profileImage: user.profileImage || '',
        stepGoal: String(user.stepGoal || 10000),
        calorieGoal: String(user.calorieGoal || 500),
        workoutGoal: String(user.workoutGoal || 60),
      });
    }
  }, [user, editing]);

  const activeAvatar = getResolvedAvatar({
    profileImage: editing ? form.profileImage : user?.profileImage,
    gender: editing ? form.gender : user?.gender,
  });

  const hasCustomImage = Boolean(editing ? form.profileImage : user?.profileImage);
  const activeGender = editing ? form.gender : user?.gender || 'Male';
  const hasAiAvatar = Boolean(getDefaultAiAvatar(activeGender));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setMessage('');
    setUploadingImg(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      if (editing) {
        setForm((prev) => ({ ...prev, profileImage: compressedDataUrl }));
      } else {
        await saveProfile({ profileImage: compressedDataUrl });
        setForm((prev) => ({ ...prev, profileImage: compressedDataUrl }));
        setMessage('Profile photo uploaded and saved to database.');
      }
    } catch (err) {
      setError(err.message || 'Could not upload profile image.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleResetToAiAvatar = async () => {
    setError('');
    setMessage('');
    if (editing) {
      setForm((prev) => ({ ...prev, profileImage: '' }));
      return;
    }
    setSaving(true);
    try {
      await saveProfile({ profileImage: '' });
      setForm((prev) => ({ ...prev, profileImage: '' }));
      setMessage('Reverted to AI athlete avatar.');
    } catch (err) {
      setError(err.message || 'Failed to reset avatar.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.fullName.trim()) return setError('Full name cannot be empty.');
    if (form.age !== '') {
      const ageNum = Number(form.age);
      if (!Number.isInteger(ageNum) || ageNum < 10 || ageNum > 120) {
        return setError('Age must be a whole number between 10 and 120.');
      }
    }

    const stepGoal = Number(form.stepGoal);
    const calorieGoal = Number(form.calorieGoal);
    const workoutGoal = Number(form.workoutGoal);

    if (!Number.isFinite(stepGoal) || stepGoal < 500) {
      return setError('Daily step goal must be at least 500.');
    }
    if (!Number.isFinite(calorieGoal) || calorieGoal < 50) {
      return setError('Daily calorie goal must be at least 50 kcal.');
    }
    if (!Number.isFinite(workoutGoal) || workoutGoal < 5) {
      return setError('Daily workout duration goal must be at least 5 minutes.');
    }

    setSaving(true);
    try {
      await saveProfile({
        fullName: form.fullName.trim(),
        age: form.age === '' ? '' : Number(form.age),
        gender: form.gender,
        profileImage: form.profileImage,
        stepGoal,
        calorieGoal,
        workoutGoal,
      });
      setMessage('Profile, age, gender, avatar, and goals saved to database.');
      setEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncDatabase = async () => {
    if (syncing) return;
    setSyncing(true);
    setError('');
    setMessage('');
    try {
      await Promise.all([refreshProfile(), reloadActivities()]);
      setMessage('Profile and activity records synced from database.');
    } catch (err) {
      setError(err.message || 'Database sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Profile Statistics & Charts Data
  const todayStr = getLocalDateString();
  const stepGoal = Number(user?.stepGoal || 10000);
  const calorieGoal = Number(user?.calorieGoal || 500);
  const workoutGoal = Number(user?.workoutGoal || 60);

  const todaySummary = useMemo(
    () => summarizeActivitiesForDate(dashboardActivities, todayStr),
    [dashboardActivities, todayStr]
  );

  const weeklyData = useMemo(
    () => aggregateWeeklyMetrics(dashboardActivities),
    [dashboardActivities]
  );

  const lifetimeStats = useMemo(() => {
    return activities.reduce(
      (acc, act) => {
        acc.steps += Number(act.steps || 0);
        acc.calories += Number(act.caloriesBurned || 0);
        acc.duration += Number(act.duration || 0);
        if (isWorkoutActivity(act)) acc.workouts += 1;
        return acc;
      },
      { steps: 0, calories: 0, duration: 0, workouts: 0 }
    );
  }, [activities]);

  const categoryChartData = useMemo(() => {
    const map = new Map();
    dashboardActivities.forEach((act) => {
      const cat = act.category || 'Other';
      const prev = map.get(cat) || { category: cat, calories: 0, duration: 0, sessions: 0 };
      prev.calories += Number(act.caloriesBurned || 0);
      prev.duration += Number(act.duration || 0);
      prev.sessions += 1;
      map.set(cat, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.calories - a.calories);
  }, [dashboardActivities]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
            Athlete Profile
          </h1>
          <p className="text-sm text-[#A1ADA5]">
            Manage your avatar, age, gender, database sync, and personal performance charts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncDatabase}
            className="btn-secondary text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#B6F23A] ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Database'}
          </button>
          <button type="button" onClick={handleLogout} className="btn-secondary text-xs text-[#F05252]">
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-[#38C982]/40 bg-[#38C982]/12 p-4 text-sm text-[#38C982]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#F05252]/40 bg-[#F05252]/12 p-4 text-sm text-[#F05252]">
          {error}
        </div>
      )}

      {/* Profile Identity + Database Integration Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Form & Avatar Card */}
        <div className="bento-card p-6 lg:col-span-2 space-y-6">
          <div className="flex flex-col gap-5 border-b border-[#29362F] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                {activeAvatar ? (
                  <img
                    src={activeAvatar}
                    alt={`${user?.fullName || 'Athlete'} avatar`}
                    className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl border-2 border-[#B6F23A]/50 object-cover bg-[#121A17]"
                  />
                ) : (
                  <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-2 border-[#29362F] bg-[#121A17] text-[#B6F23A]">
                    <User className="h-9 w-9" />
                  </div>
                )}

                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border border-[#29362F] bg-[#B6F23A] text-[#0B0F0E] shadow-md transition hover:bg-[#D9FF75]"
                  title="Upload profile photo"
                  aria-label="Upload profile photo"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-bold text-[#F4F7F2]">{user?.fullName}</h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#B6F23A]/30 bg-[#B6F23A]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#B6F23A]">
                    <Sparkles className="h-3 w-3" />
                    {hasCustomImage
                      ? 'Uploaded Photo'
                      : hasAiAvatar
                      ? `AI ${activeGender} Avatar`
                      : 'Default Profile'}
                  </span>
                </div>
                <p className="truncate text-sm text-[#A1ADA5]">{user?.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#A1ADA5]">
                  <span className="rounded-lg border border-[#29362F] bg-[#121A17] px-2.5 py-0.5">
                    Gender: <strong className="text-[#F4F7F2]">{user?.gender || 'Not set'}</strong>
                  </span>
                  <span className="rounded-lg border border-[#29362F] bg-[#121A17] px-2.5 py-0.5">
                    Age: <strong className="metric-num text-[#F4F7F2]">{user?.age ? `${user.age} yrs` : 'Not set'}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              {hasCustomImage && (
                <button
                  type="button"
                  onClick={handleResetToAiAvatar}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Use AI Avatar
                </button>
              )}
              {!editing && (
                <button type="button" onClick={() => setEditing(true)} className="btn-primary py-2 px-3.5 text-xs">
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Full Name
                </label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="input-field disabled:opacity-65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="input-field opacity-55 cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="profile-age" className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Age (years)
                </label>
                <input
                  id="profile-age"
                  type="number"
                  min="10"
                  max="120"
                  placeholder="e.g., 24"
                  disabled={!editing}
                  value={form.age}
                  onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                  className="input-field metric-num disabled:opacity-65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Gender (selects AI avatar when no photo uploaded)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {GENDER_OPTIONS.map((option) => {
                    const selected = form.gender === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={!editing}
                        onClick={() => setForm((p) => ({ ...p, gender: option }))}
                        className={`rounded-xl border py-2.5 text-xs font-semibold transition disabled:opacity-65 ${
                          selected
                            ? 'border-[#B6F23A] bg-[#B6F23A]/15 text-[#B6F23A]'
                            : 'border-[#29362F] bg-[#121A17] text-[#A1ADA5] hover:text-[#F4F7F2]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Daily Step Goal
                </label>
                <input
                  type="number"
                  disabled={!editing}
                  min="500"
                  value={form.stepGoal}
                  onChange={(e) => setForm((p) => ({ ...p, stepGoal: e.target.value }))}
                  className="input-field metric-num disabled:opacity-65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Daily Calorie Goal (kcal)
                </label>
                <input
                  type="number"
                  disabled={!editing}
                  min="50"
                  value={form.calorieGoal}
                  onChange={(e) => setForm((p) => ({ ...p, calorieGoal: e.target.value }))}
                  className="input-field metric-num disabled:opacity-65"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#A1ADA5]">
                  Daily Workout Duration Goal (minutes)
                </label>
                <input
                  type="number"
                  disabled={!editing}
                  min="5"
                  value={form.workoutGoal}
                  onChange={(e) => setForm((p) => ({ ...p, workoutGoal: e.target.value }))}
                  className="input-field metric-num disabled:opacity-65"
                />
              </div>
            </div>

            {editing && (
              <div className="flex flex-wrap justify-end gap-3 border-t border-[#29362F] pt-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary mr-auto text-xs"
                >
                  <Camera className="h-4 w-4 text-[#B6F23A]" />
                  Upload Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setForm({
                      fullName: user?.fullName || '',
                      age: user?.age !== undefined && user?.age !== '' ? String(user.age) : '',
                      gender: user?.gender || 'Male',
                      profileImage: user?.profileImage || '',
                      stepGoal: String(user?.stepGoal || 10000),
                      calorieGoal: String(user?.calorieGoal || 500),
                      workoutGoal: String(user?.workoutGoal || 60),
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Database Integration & Lifetime Summary Card */}
        <div className="bento-card p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#B6F23A]" />
                <h2 className="text-base font-bold text-[#F4F7F2]">Database Integration</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38C982]/30 bg-[#38C982]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#38C982]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38C982]" />
                Connected
              </span>
            </div>

            <div className="bento-subcard p-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#A1ADA5]">Storage Engine</span>
                <span className="font-semibold text-[#F4F7F2]">
                  {isFirebaseConfigured ? 'Cloud Firestore' : 'Local Storage DB'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1ADA5]">User Record ID</span>
                <span className="font-mono text-[11px] text-[#D9FF75] truncate max-w-[140px]">
                  {user?.userId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1ADA5]">Saved Activities</span>
                <span className="metric-num font-bold text-[#B6F23A]">{activities.length}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#A1ADA5]">Last Updated</span>
                <span className="text-[#F4F7F2]">
                  {user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'Today'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#69766E]">
              Lifetime Athlete Totals
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bento-subcard p-3">
                <p className="text-[11px] text-[#A1ADA5]">Total Steps</p>
                <p className="metric-num mt-1 text-lg font-bold text-[#B6F23A]">
                  {lifetimeStats.steps.toLocaleString()}
                </p>
              </div>
              <div className="bento-subcard p-3">
                <p className="text-[11px] text-[#A1ADA5]">Calories Burned</p>
                <p className="metric-num mt-1 text-lg font-bold text-[#78D64B]">
                  {lifetimeStats.calories.toLocaleString()}
                </p>
              </div>
              <div className="bento-subcard p-3">
                <p className="text-[11px] text-[#A1ADA5]">Active Minutes</p>
                <p className="metric-num mt-1 text-lg font-bold text-[#38C982]">
                  {lifetimeStats.duration.toLocaleString()}m
                </p>
              </div>
              <div className="bento-subcard p-3">
                <p className="text-[11px] text-[#A1ADA5]">Workouts</p>
                <p className="metric-num mt-1 text-lg font-bold text-[#F4F7F2]">
                  {lifetimeStats.workouts}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Goal Progress Rings */}
      <div className="bento-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-bold text-[#F4F7F2]">Daily Goal Attainment</h2>
            <p className="text-xs text-[#A1ADA5]">
              Live progress against your personal profile targets {isShowingDemo ? '(Sample Preview)' : ''}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 place-items-center">
          <CircularProgress
            value={todaySummary.steps}
            max={stepGoal}
            color="#B6F23A"
            label="Steps Goal"
            sublabel={`${todaySummary.steps.toLocaleString()} / ${stepGoal.toLocaleString()}`}
          />
          <CircularProgress
            value={todaySummary.calories}
            max={calorieGoal}
            color="#78D64B"
            label="Calories Goal"
            sublabel={`${todaySummary.calories.toLocaleString()} / ${calorieGoal} kcal`}
          />
          <CircularProgress
            value={todaySummary.duration}
            max={workoutGoal}
            color="#38C982"
            label="Workout Goal"
            sublabel={`${todaySummary.duration} / ${workoutGoal} min`}
          />
        </div>
      </div>

      {/* Profile Charts: Weekly Activity + Category Calories Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <WeeklyActivityChart
          data={weeklyData}
          goals={{ stepGoal, calorieGoal, workoutGoal }}
        />

        <div className="bento-card p-5 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-bold text-[#F4F7F2]">
              Calories by Activity Category
            </h2>
            <p className="text-xs text-[#A1ADA5]">
              Breakdown of calories burned across your saved activity types
            </p>
          </div>

          {categoryChartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#29362F] bg-[#121A17] text-xs text-[#69766E]">
              Log activities to visualize your category performance chart.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#29362F" vertical={false} />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#A1ADA5', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#A1ADA5', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(182, 242, 58, 0.06)' }}
                    contentStyle={{
                      backgroundColor: '#121A17',
                      border: '1px solid #29362F',
                      borderRadius: '12px',
                      color: '#F4F7F2',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${Number(val).toLocaleString()} kcal`, 'Calories']}
                  />
                  <Bar dataKey="calories" radius={[6, 6, 2, 2]} maxBarSize={42}>
                    {categoryChartData.map((entry) => (
                      <Cell key={entry.category} fill={getCategoryMeta(entry.category).color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {categoryChartData.slice(0, 3).map((item) => (
              <div key={item.category} className="bento-subcard p-3">
                <p className="text-[11px] font-medium text-[#A1ADA5]">{item.category}</p>
                <p className="metric-num mt-0.5 text-sm font-bold text-[#F4F7F2]">
                  {item.sessions} {item.sessions === 1 ? 'session' : 'sessions'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
