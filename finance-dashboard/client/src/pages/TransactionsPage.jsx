import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  WalletCards,
} from 'lucide-react';
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction,
} from '../api/transactions.api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import {
  capitalizeFirst,
  formatCurrency,
  formatDate,
  truncateText,
} from '../utils/formatters';
import {
  canCreateTransaction,
  canDeleteTransaction,
  canEditTransaction,
} from '../utils/roleGuard';

const defaultTransactionForm = {
  amount: '',
  type: 'income',
  category: '',
  date: '',
  notes: '',
};

function getErrorMessage(error, fallback) {
  return error?.error?.message || error?.message || fallback;
}

function getFiltersFromSearch(searchParams) {
  return {
    type: searchParams.get('type') || '',
    category: searchParams.get('category') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    page: Number(searchParams.get('page') || 1),
    limit: Number(searchParams.get('limit') || 10),
  };
}

function TransactionForm({ form, setForm }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Input
        label="Amount"
        type="number"
        value={form.amount}
        onChange={(event) =>
          setForm((current) => ({ ...current, amount: event.target.value }))
        }
        placeholder="85000"
        step="0.01"
      />
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Type
        </span>
        <select
          value={form.type}
          onChange={(event) =>
            setForm((current) => ({ ...current, type: event.target.value }))
          }
          className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </label>
      <Input
        label="Category"
        value={form.category}
        onChange={(event) =>
          setForm((current) => ({ ...current, category: event.target.value }))
        }
        placeholder="salary"
      />
      <Input
        label="Date"
        type="date"
        value={form.date}
        onChange={(event) =>
          setForm((current) => ({ ...current, date: event.target.value }))
        }
      />
      <label className="block md:col-span-2">
        <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Notes (optional)
        </span>
        <textarea
          value={form.notes}
          onChange={(event) =>
            setForm((current) => ({ ...current, notes: event.target.value }))
          }
          rows={4}
          placeholder="Add context for this transaction"
          className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </label>
    </div>
  );
}

function TransactionsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [filters, setFilters] = useState(getFiltersFromSearch(searchParams));
  const [transactions, setTransactions] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [form, setForm] = useState(defaultTransactionForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const currentFilters = useMemo(
    () => getFiltersFromSearch(searchParams),
    [searchParams]
  );

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getTransactions(currentFilters);

      if (!response.success) {
        throw response;
      }

      setTransactions(response.data);
      setMeta(response.meta);
    } catch (err) {
      const message = getErrorMessage(err, 'Unable to load transactions.');
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [searchParams]);

  const updateQueryParams = (nextFilters) => {
    const nextParams = new URLSearchParams();

    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        nextParams.set(key, String(value));
      }
    });

    setSearchParams(nextParams);
  };

  const applyFilters = () => {
    updateQueryParams({ ...filters, page: 1 });
  };

  const clearFilters = () => {
    const reset = {
      type: '',
      category: '',
      startDate: '',
      endDate: '',
      page: 1,
      limit: 10,
    };
    setFilters(reset);
    updateQueryParams({ page: 1, limit: 10 });
  };

  const openCreateModal = () => {
    setForm(defaultTransactionForm);
    setIsCreateOpen(true);
  };

  const openEditModal = (transaction) => {
    setSelectedTransaction(transaction);
    setForm({
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
      notes: transaction.notes || '',
    });
    setIsEditOpen(true);
  };

  const openDeleteModal = (transaction) => {
    setSelectedTransaction(transaction);
    setIsDeleteOpen(true);
  };

  const validateForm = () => {
    if (!form.amount || Number(form.amount) <= 0) {
      showToast('Enter a valid transaction amount.', 'warning');
      return false;
    }

    if (!form.category.trim() || !form.date) {
      showToast('Category and date are required.', 'warning');
      return false;
    }

    return true;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    setSaving(true);

    try {
      const response = await createTransaction({
        amount: Number(form.amount),
        type: form.type,
        category: form.category.trim(),
        date: form.date,
        notes: form.notes.trim() || null,
      });

      if (!response.success) throw response;

      showToast('Transaction created successfully.', 'success');
      setIsCreateOpen(false);
      fetchTransactions();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to create transaction.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateForm()) return;
    setSaving(true);

    try {
      const response = await updateTransaction(selectedTransaction.id, {
        amount: Number(form.amount),
        type: form.type,
        category: form.category.trim(),
        date: form.date,
        notes: form.notes.trim() || null,
      });

      if (!response.success) throw response;

      showToast('Transaction updated successfully.', 'success');
      setIsEditOpen(false);
      setSelectedTransaction(null);
      fetchTransactions();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to update transaction.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      const response = await deleteTransaction(selectedTransaction.id);

      if (!response.success) throw response;

      showToast('Transaction deleted successfully.', 'success');
      setIsDeleteOpen(false);
      setSelectedTransaction(null);
      fetchTransactions();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to delete transaction.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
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
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div
          className="flex items-center gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => navigate(`/transactions/${row.id}`)}
            className="rounded-lg p-2 text-slate-500 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <Eye className="h-4 w-4" />
          </button>
          {canEditTransaction(user) ? (
            <button
              type="button"
              onClick={() => openEditModal(row)}
              className="rounded-lg p-2 text-slate-500 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Pencil className="h-4 w-4" />
            </button>
          ) : null}
          {canDeleteTransaction(user) ? (
            <button
              type="button"
              onClick={() => openDeleteModal(row)}
              className="rounded-lg p-2 text-slate-500 transition-all duration-200 hover:bg-danger-light hover:text-danger dark:hover:bg-danger/15"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Type
              </span>
              <select
                value={filters.type}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    type: event.target.value,
                  }))
                }
                className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>

            <Input
              label="Category"
              value={filters.category}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
              placeholder="Search by category"
              icon={Search}
            />

            <Input
              label="Start date"
              type="date"
              value={filters.startDate}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  startDate: event.target.value,
                }))
              }
            />

            <Input
              label="End date"
              type="date"
              value={filters.endDate}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  endDate: event.target.value,
                }))
              }
            />

            <div className="hidden rounded-xl bg-slate-50 p-4 dark:bg-slate-900 xl:block">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Live filters
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Search state stays in the URL so refresh and back navigation
                feel reliable.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={applyFilters}>Search</Button>
            <Button variant="secondary" onClick={clearFilters}>
              Clear
            </Button>
            {canCreateTransaction(user) ? (
              <Button onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                Add Transaction
              </Button>
            ) : null}
          </div>
        </div>
      </Card>

      {error && !loading ? (
        <Card>
          <EmptyState
            icon={WalletCards}
            title="Could not load transactions"
            description={error}
            action={{ label: 'Retry', onClick: fetchTransactions }}
          />
        </Card>
      ) : null}

      {!error ? (
        !loading && transactions.length === 0 ? (
          <EmptyState
            icon={WalletCards}
            title="No transactions match these filters"
            description="Try changing the type, category, or date range to widen the result set."
            action={
              canCreateTransaction(user)
                ? { label: 'Add Transaction', onClick: openCreateModal }
                : undefined
            }
          />
        ) : (
          <Table
            columns={columns}
            data={transactions}
            loading={loading}
            emptyMessage="No transactions found."
            onRowClick={(row) => navigate(`/transactions/${row.id}`)}
          />
        )
      ) : null}

      <Pagination
        page={meta?.page || currentFilters.page}
        totalPages={meta?.totalPages || 0}
        onPageChange={(pageNumber) =>
          updateQueryParams({ ...currentFilters, page: pageNumber })
        }
      />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Transaction"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={handleCreate}>
              Create Transaction
            </Button>
          </div>
        }
      >
        <TransactionForm form={form} setForm={setForm} />
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Transaction"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={handleUpdate}>
              Save Changes
            </Button>
          </div>
        }
      >
        <TransactionForm form={form} setForm={setForm} />
      </Modal>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Transaction"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete this transaction?
        </p>
      </Modal>
    </div>
  );
}

export default TransactionsPage;
