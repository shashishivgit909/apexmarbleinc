import jwt from 'jsonwebtoken';

export function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to the Apex Marble Admin Dashboard.'
    });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'Server JWT_SECRET is not configured in .env.' });
    }
    const decoded = jwt.verify(token, secret);
    req.admin = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      error:
        err.name === 'TokenExpiredError'
          ? 'Your admin session has expired. Please sign in again.'
          : 'Invalid authentication token. Please sign in again.'
    });
  }
}
