import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import { capitalizeFirst, formatCurrency } from '../../utils/formatters';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#94a3b8'];

function normalizeData(data) {
  const sorted = [...data].sort((a, b) => b.expense - a.expense);
  const top = sorted.slice(0, 6);
  const remaining = sorted.slice(6);

  if (remaining.length) {
    top.push({
      category: 'other',
      expense: remaining.reduce((sum, item) => sum + item.expense, 0),
      income: remaining.reduce((sum, item) => sum + item.income, 0),
    });
  }

  return top.filter((item) => item.expense > 0);
}

function CategoryPieChart({ data }) {
  const normalizedData = normalizeData(data || []);

  if (!normalizedData.length) {
    return (
      <Card>
        <EmptyState
          icon={PieChartIcon}
          title="No category breakdown available"
          description="Expense categories will appear here once transactions are recorded."
        />
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Expense Breakdown
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Top expense categories contributing to overall spend.
        </p>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={normalizedData}
            dataKey="expense"
            nameKey="category"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={3}
          >
            {normalizedData.map((entry, index) => (
              <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatCurrency(value)}
            labelFormatter={(label) => capitalizeFirst(label)}
          />
          <Legend
            formatter={(value) => capitalizeFirst(value)}
            verticalAlign="bottom"
          />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}

export default CategoryPieChart;
