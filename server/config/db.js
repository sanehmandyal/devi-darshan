import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

export async function connectDB() {
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.info('MongoDB reconnected'));
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.info('MongoDB connected');
}
