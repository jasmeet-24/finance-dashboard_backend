const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { AuthenticationError } = require('../utils/errors');

const JWT_SECRET = process.env.JWT_SECRET || 'finance-dashboard-dev-secret';
const JWT_EXPIRES_IN = '8h';

async function login(email, password) {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  if (user.status === 'inactive') {
    throw new AuthenticationError(
      'Account is deactivated. Contact an administrator.'
    );
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AuthenticationError('Invalid email or password');
  }

  const token = jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      status: user.status,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    expiresIn: JWT_EXPIRES_IN,
    user: user.toJSON(),
  };
}

module.exports = {
  login,
};
