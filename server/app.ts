import express, { type Express, type Request, type Response } from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import authRoutes from './routes/authRoutes.ts';
import borrowRequestRoutes from './routes/borrowRequestRoutes.ts';
import toolRoutes from './routes/toolRoutes.ts';

import { notFound, errorHandler } from './middleware/errorHandler.ts';

export function createApp(): Express {
  const app = express();
  const clientDist = resolve(dirname(fileURLToPath(import.meta.url)), '../client/dist');

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // app.use(cors());
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || true, credentials: true }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/healthz', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/borrow-requests', borrowRequestRoutes);
  app.use('/api/tools', toolRoutes);

  // Serve the built React app from the same process in production. The build
  // output is absent during local API-only development, so leave that setup
  // unchanged.
  if (existsSync(resolve(clientDist, 'index.html'))) {
    app.use(express.static(clientDist));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(resolve(clientDist, 'index.html'));
    });
  }

  // Error handling must remain after the routes.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
