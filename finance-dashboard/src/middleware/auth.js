const jwt = require('jsonwebtoken');
const { AuthenticationError } = require('../utils/errors');

const JWT_SECRET = process.env.JWT_SECRET || 'finance-dashboard-dev-secret';

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new AuthenticationError(
        'No token provided. Use: Authorization: Bearer <token>'
      )
    );
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token has expired'));
    }

    return next(new AuthenticationError('Invalid token'));
  }
}

module.exports = authenticate;
