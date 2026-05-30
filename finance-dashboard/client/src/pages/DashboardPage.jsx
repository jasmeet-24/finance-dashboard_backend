import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarRange,
  CircleAlert,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { getRecentActivity } from '../api/dashboard.api';
import { useDashboard } from '../hooks/useDashboard';
import { useToast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import TrendLineChart from '../components/charts/TrendLineChart';
import {
  capitalizeFirst,
  formatCurrency,
  formatDate,
  truncateText,
} from '../utils/formatters';

function getErrorMessage(error, fallback) {
  return error?.error?.message || error?.message || fallback;
}

function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="animate-pulse">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-6 h-8 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
          </Card>
        ))}
      </div>
      <Card className="animate-pulse">
        <div className="h-10 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
      </Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="h-[410px] animate-pulse bg-slate-100 dark:bg-slate-900" />
        <Card className="h-[410px] animate-pulse bg-slate-100 dark:bg-slate-900" />
      </div>
      <Card className="h-[410px] animate-pulse bg-slate-100 dark:bg-slate-900" />
    </div>
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { overview, loading, error, noAccess, fetchDashboard } = useDashboard();
  const [filters, setFilters] = useState({ startDate: '', endDate: '' });
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);

  const loadRecent = async () => {
    setRecentLoading(true);

    try {
      const response = await getRecentActivity(8);

      if (response.success) {
        setRecentActivity(response.data);
      } else {
        throw response;
      }
    } catch (err) {
      if (err?.error?.code !== 403) {
        showToast(
          getErrorMessage(err, 'Unable to load recent activity.'),
          'error'
        );
      }
    } finally {
      setRecentLoading(false);
    }
  };

  useEffect(() => {
    loadRecent();
  }, []);

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
  }, [error, showToast]);

  const applyFilters = async () => {
    const params = {};

    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const result = await fetchDashboard(params);

    if (!result.success && result.statusCode !== 403) {
      showToast(result.message, 'error');
      return;
    }

    await loadRecent();
  };

  const resetFilters = async () => {
    setFilters({ startDate: '', endDate: '' });
    const result = await fetchDashboard({});

    if (!result.success && result.statusCode !== 403) {
      showToast(result.message, 'error');
      return;
    }

    await loadRecent();
  };

  const summaryCards = useMemo(() => {
    const summary = overview?.summary;

    return [
      {
        title: 'Total Income',
        value: formatCurrency(summary?.totalIncome || 0),
        icon: TrendingUp,
        tone: 'text-success',
        bg: 'bg-success-light dark:bg-success/10',
      },
      {
        title: 'Total Expenses',
        value: formatCurrency(summary?.totalExpenses || 0),
        icon: TrendingDown,
        tone: 'text-danger',
        bg: 'bg-danger-light dark:bg-danger/10',
      },
      {
        title: 'Net Balance',
        value: formatCurrency(summary?.netBalance || 0),
        icon: Wallet,
        tone:
          (summary?.netBalance || 0) >= 0 ? 'text-success' : 'text-danger',
        bg: 'bg-primary-light dark:bg-primary/10',
      },
      {
        title: 'Transactions',
        value: `${summary?.transactionCount || 0}`,
        icon: Receipt,
        tone: 'text-slate-700 dark:text-slate-100',
        bg: 'bg-slate-100 dark:bg-slate-800',
      },
    ];
  }, [overview]);

  const recentColumns = [
    { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
    {
      key: 'category',
      label: 'Category',
      render: (row) => capitalizeFirst(row.category),
    },
    {
      key: 'type',
      label: 'Type',
      render: (row) => (
        <Badge variant={row.type === 'income' ? 'success' : 'danger'}>
          {row.type}
        </Badge>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => (
        <span
          className={`font-semibold ${
            row.type === 'income' ? 'text-success' : 'text-danger'
          }`}
        >
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'notes',
      label: 'Notes',
      render: (row) => truncateText(row.notes || '-', 40),
    },
  ];

  if (loading && !overview) {
    return <DashboardLoading />;
  }

  if (noAccess) {
    return (
      <Card className="max-w-2xl">
        <EmptyState
          icon={CircleAlert}
          title="You don't have access to analytics"
          description="This backend restricts dashboard analytics by role. Ask an administrator to grant analyst access if you need these insights."
        />
      </Card>
    );
  }

  if (error && !overview) {
    return (
      <Card className="max-w-2xl">
        <EmptyState
          icon={CircleAlert}
          title="Unable to load dashboard"
          description={error}
          action={{ label: 'Retry', onClick: applyFilters }}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="relative overflow-hidden">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {item.title}
                  </p>
                  <p className={`mt-4 text-2xl font-bold ${item.tone}`}>
                    {item.value}
                  </p>
                </div>
                <div className={`rounded-2xl p-3 ${item.bg}`}>
                  <Icon className={`h-5 w-5 ${item.tone}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Start date
              </span>
              <input
                type="date"
                value={filters.startDate}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    startDate: event.target.value,
                  }))
                }
                className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                End date
              </span>
              <input
                type="date"
                value={filters.endDate}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    endDate: event.target.value,
                  }))
                }
                className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </label>
            <div className="hidden items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 lg:flex">
              <div className="text-center">
                <CalendarRange className="mx-auto h-5 w-5 text-primary" />
                <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  Refine the analytics window
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={applyFilters}>Apply</Button>
            <Button variant="secondary" onClick={resetFilters}>
              Reset
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <IncomeExpenseBarChart data={overview?.monthlyTrends || []} />
        <CategoryPieChart data={overview?.categoryBreakdown || []} />
      </div>

      <TrendLineChart data={overview?.monthlyTrends || []} />

      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Recent Activity
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Latest eight transactions across the system.
          </p>
        </div>
        <Table
          columns={recentColumns}
          data={recentActivity}
          loading={recentLoading}
          emptyMessage="No recent activity is available."
          onRowClick={(row) => navigate(`/transactions/${row.id}`)}
        />
      </div>
    </div>
  );
}

export default DashboardPage;
