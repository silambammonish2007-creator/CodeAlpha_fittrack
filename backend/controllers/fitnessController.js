import { config } from '../config/env.js';

const MOTIVATIONAL_QUOTES = [
  'Consistency beats intensity. Every step forward counts.',
  'Small daily improvements lead to lasting strength and endurance.',
  'Your only competition is who you were yesterday.',
  'Discipline is showing up even when motivation fades.',
  'Move with purpose today—your future self will thank you.',
  'Progress is built one workout, one step, one day at a time.',
  'Focus on steady momentum rather than perfection.',
];

export function getHealth(req, res) {
  res.json({
    ok: true,
    service: 'fitness-tracker-api',
    environment: config.nodeEnv,
    firebaseConfigured: Boolean(config.firebaseProjectId),
    timestamp: req.requestTimestamp || new Date().toISOString(),
  });
}

export function getMotivation(_req, res) {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const message = MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
  res.json({ ok: true, message });
}

export function validateActivityEndpoint(req, res) {
  res.json({
    ok: true,
    message: 'Activity payload is valid.',
    normalized: {
      activityName: req.body.activityName.trim(),
      category: req.body.category,
      activityDate: req.body.activityDate,
      startTime: req.body.startTime,
      duration: Number(req.body.duration),
      caloriesBurned: Number(req.body.caloriesBurned),
      steps: req.body.steps ? Number(req.body.steps) : 0,
      distance: req.body.distance ? Number(req.body.distance) : 0,
      notes: typeof req.body.notes === 'string' ? req.body.notes.trim() : '',
    },
  });
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportActivitiesCsv(req, res) {
  const activities = Array.isArray(req.body?.activities) ? req.body.activities : [];
  const headers = [
    'Date',
    'Start Time',
    'Activity Name',
    'Category',
    'Duration (min)',
    'Calories Burned (kcal)',
    'Steps',
    'Distance (km)',
    'Notes',
  ];

  const rows = activities.map((item) =>
    [
      item.activityDate,
      item.startTime,
      item.activityName,
      item.category,
      item.duration,
      item.caloriesBurned,
      item.steps ?? 0,
      item.distance ?? 0,
      item.notes ?? '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="fitness-activities.csv"');
  res.status(200).send(csvContent);
}
