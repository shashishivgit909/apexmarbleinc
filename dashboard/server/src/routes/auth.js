import crypto from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import { requireAdminAuth } from '../middleware/auth.js';

const router = express.Router();

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// POST /api/auth/login — Verify credentials against server .env values
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};

  const envEmail = (process.env.ADMIN_EMAIL || '').trim();
  const envPassword = process.env.ADMIN_PASSWORD || '';
  const envName = (process.env.ADMIN_NAME || 'Apex Marble Admin').trim();
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '12h';

  if (!envEmail || !envPassword || !jwtSecret) {
    return res.status(500).json({
      error: 'Admin credentials or JWT_SECRET are missing from server .env configuration.'
    });
  }

  if (!email || !password) {
    return res.status(400).json({
      error: 'Please enter both email address and password.'
    });
  }

  const emailMatches = safeCompare(String(email).trim().toLowerCase(), envEmail.toLowerCase());
  const passwordMatches = safeCompare(String(password), envPassword);

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({
      error: 'Invalid admin credentials. Please verify your email and password.'
    });
  }

  const adminUser = {
    email: envEmail,
    name: envName,
    role: 'admin'
  };

  const token = jwt.sign(adminUser, jwtSecret, { expiresIn: jwtExpiresIn });

  return res.json({
    message: 'Signed in successfully.',
    token,
    admin: adminUser
  });
});

// GET /api/auth/verify — Validate active JWT session
router.get('/verify', requireAdminAuth, (req, res) => {
  return res.json({
    authenticated: true,
    admin: {
      email: req.admin.email,
      name: req.admin.name,
      role: req.admin.role
    }
  });
});

// POST /api/auth/logout — Stateless JWT logout confirmation
router.post('/logout', (_req, res) => {
  return res.json({ message: 'Signed out successfully.' });
});

export default router;
