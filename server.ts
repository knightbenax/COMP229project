import { config } from 'dotenv';
import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { createApp } from './server/app.ts';
import connectDB from './config/db.ts';
import { loadEnv } from './config/env.ts';

// Resolve .env beside this entry point; the client dev script runs from client/.
config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const SHUTDOWN_TIMEOUT_MS = 10_000;

async function start(): Promise<void> {
  const env = loadEnv();

  await connectDB();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[server] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  registerShutdownHandlers(server);
}

function registerShutdownHandlers(server: Server): void {
  let shuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[server] ${signal} received, shutting down gracefully`);

    const forceExit = setTimeout(() => {
      console.error('[server] Forced shutdown after timeout');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExit.unref();

    try {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await mongoose.disconnect();
      console.log('[server] Shutdown complete');
      process.exit(0);
    } catch (err) {
      console.error('[server] Error during shutdown:', err);
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    console.error('[server] Unhandled promise rejection:', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('[server] Uncaught exception:', err);
    void shutdown('uncaughtException');
  });
}

start().catch((err: Error) => {
  console.error('[server] Failed to start:', err.message);
  process.exit(1);
});
