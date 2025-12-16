import dotenv from 'dotenv';
import path from 'path';

// Load .env from monorepo root (must be before any imports that use env vars)
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config(); // Also try local .env as fallback

// Dynamic import to ensure env vars are loaded first
const { Sentry } = await import('./instrument.js');

import express from 'express';
import cors from 'cors';
import chatRoutes from './routes/chat.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', chatRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Sentry error handler (must be after all routes)
Sentry.setupExpressErrorHandler(app);

// Generic error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
