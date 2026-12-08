import express from 'express';
import { requireAdminAuth } from '../middleware/auth.js';
import {
  queryMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  resetSeedData,
  getInventoryStats
} from '../services/inventoryStore.js';

const router = express.Router();

// All dashboard inventory routes require admin authentication
router.use(requireAdminAuth);

// GET /api/materials/stats — KPI counts & facet breakdown
router.get('/stats', async (_req, res, next) => {
  try {
    const data = await getInventoryStats();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /api/materials — List, search, filter, sort, paginate
router.get('/', async (req, res, next) => {
  try {
    const result = await queryMaterials(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/materials/:id — Fetch a single material with full attributes
router.get('/:id', async (req, res, next) => {
  try {
    const item = await getMaterialById(decodeURIComponent(req.params.id));
    if (!item) {
      return res.status(404).json({ error: 'Material not found.' });
    }
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
});

// POST /api/materials — Create a new material/slab record
router.post('/', async (req, res, next) => {
  try {
    const created = await createMaterial(req.body);
    res.status(201).json({
      message: `"${created.title}" added to Apex Marble inventory.`,
      item: created
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/materials/:id — Update an existing material/slab record
router.put('/:id', async (req, res, next) => {
  try {
    const updated = await updateMaterial(decodeURIComponent(req.params.id), req.body);
    res.json({
      message: `"${updated.title}" updated successfully.`,
      item: updated
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/materials/:id — Delete a material/slab record
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await deleteMaterial(decodeURIComponent(req.params.id));
    res.json({
      message: `"${deleted.title}" removed from inventory.`,
      deletedId: deleted.id
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/materials/seed — Reset / re-seed inventory from reference website JSON
router.post('/seed', async (_req, res, next) => {
  try {
    const result = await resetSeedData();
    res.json({
      message: `Inventory re-seeded with ${result.count} Apex Marble materials.`,
      ...result
    });
  } catch (err) {
    next(err);
  }
});

export default router;
