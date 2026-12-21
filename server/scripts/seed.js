// Seeds EDITABLE starter content. Run once: npm run seed
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ensureStarterData } from '../services/seedService.js';

await mongoose.connect(env.mongoUri);
await ensureStarterData();
console.info('Seed complete (existing content is never overwritten).');
await mongoose.disconnect();
