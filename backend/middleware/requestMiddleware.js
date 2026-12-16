/**
 * Request validation and error-handling middleware for Express API routes.
 */

export const ALLOWED_CATEGORIES = [
  'Walking',
  'Running',
  'Cycling',
  'Gym',
  'Yoga',
  'Swimming',
  'Dancing',
  'Other',
];

export function validateActivityPayload(req, res, next) {
  const { activityName, category, activityDate, startTime, duration, caloriesBurned, steps, distance } =
    req.body || {};

  const errors = [];

  if (!activityName || typeof activityName !== 'string' || !activityName.trim()) {
    errors.push('Activity name is required.');
  }
  if (!category || !ALLOWED_CATEGORIES.includes(category)) {
    errors.push(`Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`);
  }
  if (!activityDate || !/^\d{4}-\d{2}-\d{2}$/.test(activityDate)) {
    errors.push('Valid activity date (YYYY-MM-DD) is required.');
  }
  if (!startTime || !/^\d{2}:\d{2}$/.test(startTime)) {
    errors.push('Valid start time (HH:MM) is required.');
  }
  const durationNum = Number(duration);
  if (!Number.isFinite(durationNum) || durationNum <= 0 || durationNum > 1440) {
    errors.push('Duration must be between 1 and 1440 minutes.');
  }
  const caloriesNum = Number(caloriesBurned);
  if (!Number.isFinite(caloriesNum) || caloriesNum < 0 || caloriesNum > 10000) {
    errors.push('Calories burned must be between 0 and 10,000 kcal.');
  }
  if (steps !== undefined && steps !== '' && steps !== null) {
    const stepsNum = Number(steps);
    if (!Number.isFinite(stepsNum) || stepsNum < 0 || stepsNum > 200000) {
      errors.push('Steps must be a non-negative number up to 200,000.');
    }
  }
  if (distance !== undefined && distance !== '' && distance !== null) {
    const distanceNum = Number(distance);
    if (!Number.isFinite(distanceNum) || distanceNum < 0 || distanceNum > 500) {
      errors.push('Distance must be a non-negative number up to 500 km.');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ ok: false, errors });
  }
  return next();
}

export function attachRequestContext(req, _res, next) {
  req.requestTimestamp = new Date().toISOString();
  next();
}
