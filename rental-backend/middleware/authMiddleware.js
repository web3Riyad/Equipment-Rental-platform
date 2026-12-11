import jwt from 'jsonwebtoken';

export const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  'equiprent-dev-jwt-secret';

export function createAuthMiddleware(getUsersCollection) {
  const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing Bearer token',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Empty token',
      });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const usersCollection = getUsersCollection();
      let role = decoded.role || 'Customer';

      if (usersCollection && decoded.email) {
        const dbUser = await usersCollection.findOne({ email: decoded.email });
        if (dbUser?.role) {
          role = dbUser.role;
        }
      }

      req.user = { ...decoded, role };
      next();
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid or expired token',
      });
    }
  };

  const verifyRenter = (req, res, next) => {
    const role = (req.user?.role || '').toLowerCase();
    if (role !== 'customer' && role !== 'renter') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Renter/Customer access required',
      });
    }
    next();
  };

  const verifyOwner = (req, res, next) => {
    const role = (req.user?.role || '').toLowerCase();
    if (role !== 'owner') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Equipment Owner access required',
      });
    }
    next();
  };

  const verifyAdmin = (req, res, next) => {
    const role = (req.user?.role || '').toLowerCase();
    if (role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Admin access required',
      });
    }
    next();
  };

  const verifyOwnerOrAdmin = (req, res, next) => {
    const role = (req.user?.role || '').toLowerCase();
    if (role !== 'owner' && role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Owner or Admin access required',
      });
    }
    next();
  };

  return {
    verifyToken,
    verifyRenter,
    verifyOwner,
    verifyAdmin,
    verifyOwnerOrAdmin,
  };
}
