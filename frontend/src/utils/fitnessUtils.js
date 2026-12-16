/**
 * Date, formatting, and fitness aggregation utilities.
 */

export const EXERCISE_CATEGORIES = [
  'Walking',
  'Running',
  'Cycling',
  'Gym',
  'Yoga',
  'Swimming',
  'Dancing',
  'Other',
];

export const CATEGORY_COLORS = {
  Walking: '#10b981',
  Running: '#3b82f6',
  Cycling: '#8b5cf6',
  Gym: '#f59e0b',
  Yoga: '#14b8a6',
  Swimming: '#06b6d4',
  Dancing: '#ec4899',
  Other: '#6366f1',
};

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function formatReadableDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getWeekDates(referenceDate = new Date()) {
  const base = new Date(referenceDate);
  base.setHours(0, 0, 0, 0);
  const day = base.getDay(); // 0 = Sun, 1 = Mon ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(base);
  monday.setDate(base.getDate() + diffToMonday);

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullLabels = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return labels.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    return {
      day: label,
      fullDay: fullLabels[idx],
      date: getLocalDateString(d),
    };
  });
}

export function getLastNDaysDates(n = 30, referenceDate = new Date()) {
  const base = new Date(referenceDate);
  base.setHours(0, 0, 0, 0);
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    days.push({
      date: getLocalDateString(d),
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }
  return days;
}

export function isWorkoutActivity(activity) {
  return !activity?.isStepLog && Number(activity?.duration || 0) > 0;
}

export function aggregateWeeklyMetrics(activities, referenceDate = new Date()) {
  const weekDates = getWeekDates(referenceDate);
  const map = new Map();
  weekDates.forEach((d) => {
    map.set(d.date, {
      ...d,
      steps: 0,
      calories: 0,
      duration: 0,
      workouts: 0,
    });
  });

  activities.forEach((act) => {
    const entry = map.get(act.activityDate);
    if (!entry) return;
    entry.steps += Number(act.steps || 0);
    entry.calories += Number(act.caloriesBurned || 0);
    entry.duration += Number(act.duration || 0);
    if (isWorkoutActivity(act)) {
      entry.workouts += 1;
    }
  });

  return Array.from(map.values());
}

export function summarizeActivitiesForDate(activities, dateStr) {
  return activities
    .filter((a) => a.activityDate === dateStr)
    .reduce(
      (acc, act) => {
        acc.steps += Number(act.steps || 0);
        acc.calories += Number(act.caloriesBurned || 0);
        acc.duration += Number(act.duration || 0);
        if (isWorkoutActivity(act)) {
          acc.workouts += 1;
        }
        return acc;
      },
      { steps: 0, calories: 0, duration: 0, workouts: 0 }
    );
}

/**
 * Generates the clearly marked sample demo data specified in the requirements:
 * Mon: 5,000 steps, 200 cal; Tue: 7,000, 300; Wed: 8,500, 350;
 * Thu: 6,000, 250; Fri: 9,000, 400; Sat: 10,000, 450; Sun: 4,000, 150.
 */
export function buildSampleDemoActivities(referenceDate = new Date()) {
  const weekDates = getWeekDates(referenceDate);
  const specs = [
    { name: 'Morning Brisk Walk', category: 'Walking', startTime: '07:15', duration: 40, calories: 200, steps: 5000, distance: 3.6 },
    { name: 'Tempo Park Run', category: 'Running', startTime: '07:00', duration: 45, calories: 300, steps: 7000, distance: 5.2 },
    { name: 'Cardio & Core Circuit', category: 'Gym', startTime: '18:00', duration: 55, calories: 350, steps: 8500, distance: 6.1 },
    { name: 'Evening Mobility Walk', category: 'Walking', startTime: '18:30', duration: 45, calories: 250, steps: 6000, distance: 4.3 },
    { name: 'Interval Treadmill Run', category: 'Running', startTime: '07:30', duration: 60, calories: 400, steps: 9000, distance: 6.8 },
    { name: 'Weekend Trail Hike', category: 'Walking', startTime: '08:30', duration: 75, calories: 450, steps: 10000, distance: 7.5 },
    { name: 'Recovery Yoga & Walk', category: 'Yoga', startTime: '09:00', duration: 35, calories: 150, steps: 4000, distance: 2.8 },
  ];

  return weekDates.map((wd, idx) => {
    const spec = specs[idx];
    return {
      activityId: `demo-${wd.day.toLowerCase()}`,
      userId: 'demo-preview',
      activityName: spec.name,
      category: spec.category,
      activityDate: wd.date,
      startTime: spec.startTime,
      duration: spec.duration,
      caloriesBurned: spec.calories,
      steps: spec.steps,
      distance: spec.distance,
      notes: 'Sample demo record for initial dashboard preview.',
      isDemo: true,
      createdAt: `${wd.date}T${spec.startTime}:00.000Z`,
      updatedAt: `${wd.date}T${spec.startTime}:00.000Z`,
    };
  });
}

export const MOTIVATIONAL_MESSAGES = [
  'Consistency beats intensity. Every step forward builds lasting momentum.',
  'Small daily habits compound into remarkable strength and endurance.',
  'Show up for yourself today — even a 20-minute session moves the needle.',
  'Track your progress, celebrate your streaks, and keep moving forward.',
  'Progress is built one workout, one step, and one mindful choice at a time.',
];

export function getDailyMotivation(date = new Date()) {
  const index = date.getDate() % MOTIVATIONAL_MESSAGES.length;
  return MOTIVATIONAL_MESSAGES[index];
}
