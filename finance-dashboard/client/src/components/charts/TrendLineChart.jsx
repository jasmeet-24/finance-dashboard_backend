import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity } from 'lucide-react';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import { formatCurrency, formatK } from '../../utils/formatters';

function TrendLineChart({ data }) {
  if (!data?.length) {
    return (
      <Card>
        <EmptyState
          icon={Activity}
          title="No trend data yet"
          description="Monthly trend lines will appear here once the dashboard has enough data to chart."
        />
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Monthly Trend Lines
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Compare income, expense, and net balance over time.
        </p>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} />
          <YAxis
            tickFormatter={formatK}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <Tooltip formatter={(value) => formatCurrency(value)} />
          <Legend verticalAlign="top" />
          <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
          <Line
            type="monotone"
            dataKey="income"
            stroke="#22c55e"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="expense"
            stroke="#ef4444"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="net"
            stroke="#6366f1"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export default TrendLineChart;
