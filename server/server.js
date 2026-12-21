import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { ensureStarterData } from './services/seedService.js';
import mongoose from 'mongoose';

async function start() {
  await connectDB();
  await ensureStarterData();
  const app = createApp();
  const server = app.listen(env.port, () => console.info(`API listening on port ${env.port} (${env.nodeEnv})`));

  const shutdown = async (signal) => {
    console.info(`${signal} received, shutting down`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
