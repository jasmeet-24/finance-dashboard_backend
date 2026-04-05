const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const {
  ConflictError,
  NotFoundError,
  AuthorizationError,
} = require('../utils/errors');

function mapUserDocument(user) {
  const mappedUser = {
    ...user,
    id: user._id.toString(),
  };

  delete mappedUser._id;
  delete mappedUser.__v;
  delete mappedUser.passwordHash;

  return mappedUser;
}

async function createUser({ name, email, password, role }) {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ConflictError(`A user with email '${email}' already exists`);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await new User({ name, email, passwordHash, role }).save();

  return user.toJSON();
}

async function getUser(id) {
  const user = await User.findById(id);

  if (!user) {
    throw new NotFoundError('User');
  }

  return user.toJSON();
}

async function listUsers({ role, status }) {
  const filter = {};

  if (role !== undefined) {
    filter.role = role;
  }

  if (status !== undefined) {
    filter.status = status;
  }

  const users = await User.find(filter)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();

  return users.map(mapUserDocument);
}

async function updateUser(id, updates, requestingUserId) {
  const existingUser = await User.findById(id);

  if (!existingUser) {
    throw new NotFoundError('User');
  }

  if (updates.status === 'inactive' && id === requestingUserId) {
    throw new AuthorizationError('You cannot deactivate your own account');
  }

  const updatedUser = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  return updatedUser.toJSON();
}

async function deleteUser(id, requestingUserId) {
  if (id === requestingUserId) {
    throw new AuthorizationError('You cannot delete your own account');
  }

  const existingUser = await User.findById(id);

  if (!existingUser) {
    throw new NotFoundError('User');
  }

  await User.findByIdAndDelete(id);

  return { message: 'User deleted successfully' };
}

module.exports = {
  createUser,
  getUser,
  listUsers,
  updateUser,
  deleteUser,
};
