import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { seedDatabase } from '../utils/seed';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/shita-multivendor';

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');
  await seedDatabase();
  await mongoose.disconnect();
  console.log('Seed complete');
}

main().catch((e) => { console.error(e); process.exit(1); });