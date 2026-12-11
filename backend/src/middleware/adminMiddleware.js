const adminMiddleware = (req, res, next) => {
  // Check whether the authenticated user has ADMIN role
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required'
    });
  }

  return next();
};

module.exports = adminMiddleware;