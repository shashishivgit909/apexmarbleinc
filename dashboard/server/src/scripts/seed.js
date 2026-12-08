import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Material from '../models/Material.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_PATH = path.resolve(__dirname, '../../data/seedInventory.json');

async function seedMongoDB() {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  if (!mongoUri || mongoUri.includes('ApexStone2026Placeholder') || mongoUri.includes('<username>')) {
    console.error(
      '[Seed] Please set a valid cloud MONGODB_URI in dashboard/server/.env before running npm run seed.'
    );
    process.exit(1);
  }

  try {
    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
    console.log('[Seed] Connected.');

    const raw = await fs.readFile(SEED_PATH, 'utf8');
    const items = JSON.parse(raw);

    const seen = new Set();
    const cleanItems = items.map((item, idx) => {
      let uniqueId = String(item.id || `${item.title || 'item'}_${idx + 1}`).trim();
      if (seen.has(uniqueId)) {
        uniqueId = `${uniqueId}_${idx + 1}`;
      }
      seen.add(uniqueId);
      return {
        ...item,
        id: uniqueId,
        tags: Array.isArray(item.tags) ? item.tags : []
      };
    });

    await Material.deleteMany({});
    await Material.insertMany(cleanItems, { ordered: false });

    console.log(`[Seed] Successfully seeded ${cleanItems.length} Apex Marble materials into MongoDB.`);
  } catch (err) {
    console.error('[Seed] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedMongoDB();
