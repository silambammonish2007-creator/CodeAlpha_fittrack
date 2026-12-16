import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { attachRequestContext } from './middleware/requestMiddleware.js';
import fitnessRoutes from './routes/fitnessRoutes.js';

const app = express();

app.use(
  cors({
    origin: [config.clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(attachRequestContext);

app.get('/', (_req, res) => {
  res.json({
    name: 'Fitness Tracker API',
    status: 'running',
    endpoints: ['/api/health', '/api/motivation', '/api/activities/validate', '/api/activities/export-csv'],
  });
});

app.use('/api', fitnessRoutes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ ok: false, error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`Fitness Tracker backend listening on http://localhost:${config.port}`);
});
