import {
  Activity,
  Bike,
  Dumbbell,
  Flame,
  Footprints,
  Music,
  Sparkles,
  Waves,
} from 'lucide-react';

export const CATEGORY_META = {
  Walking: {
    icon: Footprints,
    color: '#0d9488',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    iconBgClass: 'bg-teal-50 text-teal-600 border border-teal-200/80',
  },
  Running: {
    icon: Flame,
    color: '#f97316',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    iconBgClass: 'bg-orange-50 text-orange-600 border border-orange-200/80',
  },
  Cycling: {
    icon: Bike,
    color: '#4f46e5',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBgClass: 'bg-indigo-50 text-indigo-600 border border-indigo-200/80',
  },
  Gym: {
    icon: Dumbbell,
    color: '#d97706',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    iconBgClass: 'bg-amber-50 text-amber-600 border border-amber-200/80',
  },
  Yoga: {
    icon: Sparkles,
    color: '#059669',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBgClass: 'bg-emerald-50 text-emerald-600 border border-emerald-200/80',
  },
  Swimming: {
    icon: Waves,
    color: '#0284c7',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    iconBgClass: 'bg-sky-50 text-sky-600 border border-sky-200/80',
  },
  Dancing: {
    icon: Music,
    color: '#db2777',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    iconBgClass: 'bg-pink-50 text-pink-600 border border-pink-200/80',
  },
  Other: {
    icon: Activity,
    color: '#6366f1',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    iconBgClass: 'bg-slate-100 text-slate-600 border border-slate-200/80',
  },
};

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.Other;
}
