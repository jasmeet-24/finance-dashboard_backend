import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import { formatCurrency, formatK } from '../../utils/formatters';

function IncomeExpenseBarChart({ data }) {
  if (!data?.length) {
    return (
      <Card>
        <EmptyState
          icon={BarChart3}
          title="No monthly comparison yet"
          description="Add more financial activity to compare income and expenses across months."
        />
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Income vs Expenses
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monthly comparison of incoming and outgoing cash flow.
        </p>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} />
          <YAxis
            tickFormatter={formatK}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend verticalAlign="top" />
          <Bar dataKey="income" fill="#22c55e" radius={[8, 8, 0, 0]} />
          <Bar dataKey="expense" fill="#ef4444" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

export default IncomeExpenseBarChart;
