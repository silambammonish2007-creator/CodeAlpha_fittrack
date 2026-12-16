import { Router } from 'express';
import {
  exportActivitiesCsv,
  getHealth,
  getMotivation,
  validateActivityEndpoint,
} from '../controllers/fitnessController.js';
import { validateActivityPayload } from '../middleware/requestMiddleware.js';

const router = Router();

router.get('/health', getHealth);
router.get('/motivation', getMotivation);
router.post('/activities/validate', validateActivityPayload, validateActivityEndpoint);
router.post('/activities/export-csv', exportActivitiesCsv);

export default router;
