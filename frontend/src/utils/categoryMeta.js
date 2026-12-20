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
    color: '#B6F23A',
    badgeClass: 'bg-[#B6F23A]/12 text-[#B6F23A] border-[#B6F23A]/30',
    iconBgClass: 'bg-[#B6F23A]/12 text-[#B6F23A] border border-[#B6F23A]/25',
  },
  Running: {
    icon: Flame,
    color: '#78D64B',
    badgeClass: 'bg-[#78D64B]/12 text-[#78D64B] border-[#78D64B]/30',
    iconBgClass: 'bg-[#78D64B]/12 text-[#78D64B] border border-[#78D64B]/25',
  },
  Cycling: {
    icon: Bike,
    color: '#38C982',
    badgeClass: 'bg-[#38C982]/12 text-[#38C982] border-[#38C982]/30',
    iconBgClass: 'bg-[#38C982]/12 text-[#38C982] border border-[#38C982]/25',
  },
  Gym: {
    icon: Dumbbell,
    color: '#FFB547',
    badgeClass: 'bg-[#FFB547]/12 text-[#FFB547] border-[#FFB547]/30',
    iconBgClass: 'bg-[#FFB547]/12 text-[#FFB547] border border-[#FFB547]/25',
  },
  Yoga: {
    icon: Sparkles,
    color: '#D9FF75',
    badgeClass: 'bg-[#D9FF75]/12 text-[#D9FF75] border-[#D9FF75]/30',
    iconBgClass: 'bg-[#D9FF75]/12 text-[#D9FF75] border border-[#D9FF75]/25',
  },
  Swimming: {
    icon: Waves,
    color: '#38C982',
    badgeClass: 'bg-[#38C982]/12 text-[#38C982] border-[#38C982]/30',
    iconBgClass: 'bg-[#38C982]/12 text-[#38C982] border border-[#38C982]/25',
  },
  Dancing: {
    icon: Music,
    color: '#FFB547',
    badgeClass: 'bg-[#FFB547]/12 text-[#FFB547] border-[#FFB547]/30',
    iconBgClass: 'bg-[#FFB547]/12 text-[#FFB547] border border-[#FFB547]/25',
  },
  Other: {
    icon: Activity,
    color: '#A1ADA5',
    badgeClass: 'bg-[#29362F]/60 text-[#A1ADA5] border-[#29362F]',
    iconBgClass: 'bg-[#121A17] text-[#A1ADA5] border border-[#29362F]',
  },
};

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.Other;
}
