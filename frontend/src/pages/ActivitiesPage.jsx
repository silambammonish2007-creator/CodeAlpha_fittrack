import { useMemo, useState } from 'react';
import { Download, Edit3, PlusCircle, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ActivityModal from '../components/ActivityModal';
import { useFitness } from '../context/FitnessContext';
import { getCategoryMeta } from '../utils/categoryMeta';
import { EXERCISE_CATEGORIES } from '../utils/fitnessUtils';

export default function ActivitiesPage() {
  const { activities, loading, editActivity, removeActivity } = useFitness();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [deletingId, setDeletingId] = useState('');

  const filtered = useMemo(() => {
    return activities.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (dateFilter && item.activityDate !== dateFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchName = item.activityName?.toLowerCase().includes(q);
        const matchNotes = item.notes?.toLowerCase().includes(q);
        if (!matchName && !matchNotes) return false;
      }
      return true;
    });
  }, [activities, categoryFilter, dateFilter, search]);

  const handleDelete = async (activityId) => {
    setDeletingId(activityId);
    try {
      await removeActivity(activityId);
      setConfirmDeleteId('');
    } finally {
      setDeletingId('');
    }
  };

  const triggerDownload = (blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'fitness-activities.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = async () => {
    if (filtered.length === 0) return;
    const isLocalHost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const configuredApi = import.meta.env.VITE_API_BASE_URL;

    if (configuredApi || isLocalHost) {
      const apiBase = configuredApi || '/api';
      try {
        const res = await fetch(`${apiBase}/activities/export-csv`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activities: filtered }),
        });
        if (res.ok) {
          const blob = await res.blob();
          triggerDownload(blob);
          return;
        }
      } catch {
        // Fall through to client-side CSV export
      }
    }

    {
      const headers = ['Date,Start Time,Activity Name,Category,Duration,Calories,Steps,Distance,Notes'];
      const rows = filtered.map((a) =>
        [
          a.activityDate,
          a.startTime,
          `"${String(a.activityName || '').replace(/"/g, '""')}"`,
          a.category,
          a.duration,
          a.caloriesBurned,
          a.steps || 0,
          a.distance || 0,
          `"${String(a.notes || '').replace(/"/g, '""')}"`,
        ].join(',')
      );
      triggerDownload(new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#151821]">
            My Activities
          </h1>
          <p className="text-sm text-stone-500">
            Browse, filter, edit, or export your saved fitness sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="btn-secondary text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <Link to="/add-activity" className="btn-primary text-xs">
            <PlusCircle className="h-3.5 w-3.5" />
            Add Activity
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bento-card p-4 space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search activities by name or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="btn-secondary text-xs px-3"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {['All', ...EXERCISE_CATEGORIES].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`shrink-0 rounded-full border px-3 py-1.5 sm:py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-[#e4e2da] bg-[#faf9f5] text-stone-600 hover:bg-[#f0eee6]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Activity Cards */}
      <div className="bento-card p-5">
        {loading ? (
          <p className="py-10 text-center text-sm text-stone-500">Loading activities...</p>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-[#151821]">
              No saved activities match your filter
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Log a new workout or clear your filters to see all records.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const meta = getCategoryMeta(item.category);
              const Icon = meta.icon;
              const isConfirming = confirmDeleteId === item.activityId;

              return (
                <div
                  key={item.activityId}
                  className="bento-subcard flex flex-col gap-3 p-4 transition hover:border-[#d2cfc3] md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.iconBgClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-[#151821]">{item.activityName}</p>
                        <span className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {item.activityDate} • {item.startTime}
                        {item.distance ? ` • ${item.distance} km` : ''}
                      </p>
                      {item.notes && (
                        <p className="mt-1 text-xs text-stone-500 line-clamp-1">{item.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="metric-num rounded-lg bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        {item.duration} min
                      </span>
                      <span className="metric-num rounded-lg bg-orange-50 border border-orange-200/70 px-2.5 py-1 text-xs font-semibold text-orange-700">
                        {Number(item.caloriesBurned || 0).toLocaleString()} kcal
                      </span>
                      {Number(item.steps || 0) > 0 && (
                        <span className="metric-num rounded-lg bg-teal-50 border border-teal-200/70 px-2.5 py-1 text-xs font-semibold text-teal-700">
                          {Number(item.steps).toLocaleString()} steps
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="rounded-xl border border-[#dcd9cf] bg-white p-2 text-stone-600 hover:bg-stone-50 hover:text-indigo-600"
                        title="Edit activity"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingId === item.activityId}
                            onClick={() => handleDelete(item.activityId)}
                            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId('')}
                            className="rounded-lg border border-[#dcd9cf] bg-white px-2 py-1.5 text-xs text-stone-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.activityId)}
                          className="rounded-xl border border-[#dcd9cf] bg-white p-2 text-stone-600 hover:bg-red-50 hover:text-red-600"
                          title="Delete activity"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <ActivityModal
          activity={editing}
          onClose={() => setEditing(null)}
          onSave={editActivity}
        />
      )}
    </div>
  );
}
