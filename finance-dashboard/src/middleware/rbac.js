const {
  AuthenticationError,
  AuthorizationError,
} = require('../utils/errors');

const ROLE_LEVELS = {
  viewer: 1,
  analyst: 2,
  admin: 3,
};

function ensureAuthenticated(req, next) {
  if (!req.user) {
    next(new AuthenticationError());
    return false;
  }

  return true;
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!ensureAuthenticated(req, next)) {
      return;
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AuthorizationError(
          `Access denied. Required role: ${roles.join(
            ', '
          )}. Current role: ${req.user.role}`
        )
      );
    }

    return next();
  };
}

function requireMinRole(minRole) {
  return (req, res, next) => {
    if (!ensureAuthenticated(req, next)) {
      return;
    }

    const userLevel = ROLE_LEVELS[req.user.role] || 0;
    const minLevel = ROLE_LEVELS[minRole] || 0;

    if (userLevel < minLevel) {
      return next(
        new AuthorizationError(
          `Access denied. Minimum role required: ${minRole}. Current role: ${req.user.role}`
        )
      );
    }

    return next();
  };
}

function requireActive() {
  return (req, res, next) => {
    if (!ensureAuthenticated(req, next)) {
      return;
    }

    if (req.user.status === 'inactive') {
      return next(
        new AuthorizationError(
          'Your account has been deactivated. Contact an administrator.'
        )
      );
    }

    return next();
  };
}

module.exports = {
  requireRole,
  requireMinRole,
  requireActive,
};
