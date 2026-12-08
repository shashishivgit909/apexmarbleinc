import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import materialsRoutes from './routes/materials.js';
import {
  initializeDatabase,
  getStorageMode,
  getInventoryStats
} from './services/inventoryStore.js';

const app = express();
const PORT = Number(process.env.PORT) || 5050;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5174';

app.use(
  cors({
    origin: [CLIENT_ORIGIN, 'http://localhost:5174', 'http://localhost:5173', 'http://127.0.0.1:5174'],
    credentials: true
  })
);
app.use(express.json({ limit: '5mb' }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    const { stats } = await getInventoryStats();
    res.json({
      status: 'ok',
      service: 'Apex Marble Admin API',
      storageMode: getStorageMode(),
      databaseConfigured:
        Boolean(process.env.MONGODB_URI) &&
        !process.env.MONGODB_URI.includes('ApexStone2026Placeholder') &&
        !process.env.MONGODB_URI.includes('<username>'),
      totalItems: stats.totalItems,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/materials', materialsRoutes);

// 404 handler for unknown API endpoints
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  console.error('[API Error]', err.message);
  res.status(status).json({
    error: err.message || 'Internal server error.'
  });
});

async function start() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`[Server] Apex Marble Admin API listening on http://localhost:${PORT}`);
    console.log(`[Server] Storage mode: ${getStorageMode()}`);
  });
}

start().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
