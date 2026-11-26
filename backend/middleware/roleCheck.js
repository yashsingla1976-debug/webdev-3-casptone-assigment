const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. Please sign in.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' is not authorized to perform this action. Required: ${allowedRoles.join(', ')}`,
      });
    }

    next();
  };
};

const requireAdmin = requireRole('Admin');
const requireAuthor = requireRole('Author', 'Admin');

module.exports = { requireRole, requireAdmin, requireAuthor };
