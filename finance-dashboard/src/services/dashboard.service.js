const Transaction = require('../models/transaction.model');

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function buildMatch({ startDate, endDate }) {
  const match = { deletedAt: null };
  const dateFilter = {};

  if (startDate) {
    dateFilter.$gte = startDate;
  }

  if (endDate) {
    dateFilter.$lte = endDate;
  }

  if (Object.keys(dateFilter).length > 0) {
    match.date = dateFilter;
  }

  return match;
}

function getISOWeekKey(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayNumber = date.getUTCDay() || 7;

  date.setUTCDate(date.getUTCDate() + 4 - dayNumber);

  const isoYear = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNumber = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);

  return `${isoYear}-W${String(weekNumber).padStart(2, '0')}`;
}

function mapRecentTransaction(transaction) {
  return {
    id: transaction._id.toString(),
    amount: roundMoney(transaction.amount),
    type: transaction.type,
    category: transaction.category,
    date: transaction.date,
    notes: transaction.notes,
    createdBy: transaction.createdBy
      ? transaction.createdBy.toString()
      : transaction.createdBy,
    deletedAt: transaction.deletedAt,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
  };
}

async function getSummary({ startDate, endDate }) {
  const pipeline = [
    { $match: buildMatch({ startDate, endDate }) },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        totalExpenses: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
        count: { $sum: 1 },
      },
    },
  ];

  const [result] = await Transaction.aggregate(pipeline);
  const totalIncome = roundMoney(result ? result.totalIncome : 0);
  const totalExpenses = roundMoney(result ? result.totalExpenses : 0);

  return {
    totalIncome,
    totalExpenses,
    netBalance: roundMoney(totalIncome - totalExpenses),
    transactionCount: result ? result.count : 0,
    dateRange: {
      startDate: startDate || null,
      endDate: endDate || null,
    },
  };
}

async function getCategoryBreakdown({ startDate, endDate }) {
  const pipeline = [
    { $match: buildMatch({ startDate, endDate }) },
    {
      $group: {
        _id: '$category',
        income: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        expense: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
      },
    },
    {
      $addFields: {
        net: { $subtract: ['$income', '$expense'] },
      },
    },
    { $sort: { expense: -1 } },
    {
      $project: {
        _id: 0,
        category: '$_id',
        income: 1,
        expense: 1,
        net: 1,
      },
    },
  ];

  const results = await Transaction.aggregate(pipeline);

  return results.map((item) => ({
    category: item.category,
    income: roundMoney(item.income),
    expense: roundMoney(item.expense),
    net: roundMoney(item.net),
  }));
}

async function getMonthlyTrends({ startDate, endDate }) {
  const pipeline = [
    { $match: buildMatch({ startDate, endDate }) },
    {
      $group: {
        _id: { $substr: ['$date', 0, 7] },
        income: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        expense: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        month: '$_id',
        income: 1,
        expense: 1,
        net: { $subtract: ['$income', '$expense'] },
      },
    },
  ];

  const results = await Transaction.aggregate(pipeline);

  return results.map((item) => ({
    month: item.month,
    income: roundMoney(item.income),
    expense: roundMoney(item.expense),
    net: roundMoney(item.net),
  }));
}

async function getWeeklyTrends({ startDate, endDate }) {
  const query = buildMatch({ startDate, endDate });
  const records = await Transaction.find(query).sort({ date: 1 }).lean();
  const grouped = new Map();

  for (const record of records) {
    const week = getISOWeekKey(record.date);

    if (!grouped.has(week)) {
      grouped.set(week, {
        week,
        income: 0,
        expense: 0,
      });
    }

    const current = grouped.get(week);

    if (record.type === 'income') {
      current.income += record.amount;
    } else {
      current.expense += record.amount;
    }
  }

  return Array.from(grouped.values())
    .sort((a, b) => a.week.localeCompare(b.week))
    .map((item) => ({
      week: item.week,
      income: roundMoney(item.income),
      expense: roundMoney(item.expense),
      net: roundMoney(item.income - item.expense),
    }));
}

async function getRecentActivity(limit = 10) {
  const records = await Transaction.find({ deletedAt: null })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return records.map(mapRecentTransaction);
}

async function getOverview({ startDate, endDate }) {
  const [summary, categoryBreakdown, monthlyTrends] = await Promise.all([
    getSummary({ startDate, endDate }),
    getCategoryBreakdown({ startDate, endDate }),
    getMonthlyTrends({ startDate, endDate }),
  ]);

  const recentActivity = await getRecentActivity(5);

  return {
    summary,
    categoryBreakdown,
    monthlyTrends,
    recentActivity,
  };
}

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
  getOverview,
};
