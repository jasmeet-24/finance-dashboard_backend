const Transaction = require('../models/transaction.model');
const { NotFoundError } = require('../utils/errors');

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function mapTransaction(transaction) {
  const raw =
    typeof transaction.toJSON === 'function' ? transaction.toJSON() : transaction;

  return {
    ...raw,
    id: raw.id || raw._id.toString(),
    amount: roundMoney(raw.amount),
  };
}

async function createTransaction(data, userId) {
  const transaction = await new Transaction({
    ...data,
    createdBy: userId,
  }).save();

  return mapTransaction(transaction);
}

async function getTransaction(id) {
  const transaction = await Transaction.findOne({ _id: id, deletedAt: null });

  if (!transaction) {
    throw new NotFoundError('Transaction');
  }

  return mapTransaction(transaction);
}

async function listTransactions({
  type,
  category,
  startDate,
  endDate,
  page = 1,
  limit = 20,
}) {
  const query = { deletedAt: null };

  if (type) {
    query.type = type;
  }

  if (category) {
    query.category = category.toLowerCase();
  }

  if (startDate || endDate) {
    query.date = {};

    if (startDate) {
      query.date.$gte = startDate;
    }

    if (endDate) {
      query.date.$lte = endDate;
    }
  }

  const skip = (page - 1) * limit;
  const [results, total] = await Promise.all([
    Transaction.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(query),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    records: results.map(mapTransaction),
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

async function updateTransaction(id, updates) {
  const existingTransaction = await Transaction.findOne({
    _id: id,
    deletedAt: null,
  });

  if (!existingTransaction) {
    throw new NotFoundError('Transaction');
  }

  const sanitizedUpdates = { ...updates };

  if (sanitizedUpdates.category) {
    sanitizedUpdates.category = sanitizedUpdates.category.toLowerCase();
  }

  const updatedTransaction = await Transaction.findByIdAndUpdate(
    id,
    sanitizedUpdates,
    {
      new: true,
      runValidators: true,
    }
  );

  return mapTransaction(updatedTransaction);
}

async function deleteTransaction(id) {
  const existingTransaction = await Transaction.findOne({
    _id: id,
    deletedAt: null,
  });

  if (!existingTransaction) {
    throw new NotFoundError('Transaction');
  }

  await Transaction.findByIdAndUpdate(id, { deletedAt: new Date() });

  return { message: 'Transaction deleted successfully' };
}

module.exports = {
  createTransaction,
  getTransaction,
  listTransactions,
  updateTransaction,
  deleteTransaction,
};
