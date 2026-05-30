import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, ReceiptText, Trash2 } from 'lucide-react';
import {
  deleteTransaction,
  getTransaction,
  updateTransaction,
} from '../api/transactions.api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatters';
import {
  canDeleteTransaction,
  canEditTransaction,
} from '../utils/roleGuard';

function getErrorMessage(error, fallback) {
  return error?.error?.message || error?.message || fallback;
}

function TransactionDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    amount: '',
    type: 'income',
    category: '',
    date: '',
    notes: '',
  });

  const fetchTransaction = async () => {
    setLoading(true);
    setError('');
    setNotFound(false);

    try {
      const response = await getTransaction(id);

      if (!response.success) {
        throw response;
      }

      setTransaction(response.data);
      setForm({
        amount: response.data.amount,
        type: response.data.type,
        category: response.data.category,
        date: response.data.date,
        notes: response.data.notes || '',
      });
    } catch (err) {
      if (err?.error?.code === 404) {
        setNotFound(true);
      } else {
        const message = getErrorMessage(err, 'Unable to load transaction.');
        setError(message);
        showToast(message, 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransaction();
  }, [id]);

  const handleUpdate = async () => {
    if (!form.amount || Number(form.amount) <= 0 || !form.category || !form.date) {
      showToast('Amount, category, and date are required.', 'warning');
      return;
    }

    setSaving(true);

    try {
      const response = await updateTransaction(id, {
        amount: Number(form.amount),
        type: form.type,
        category: form.category,
        date: form.date,
        notes: form.notes.trim() || null,
      });

      if (!response.success) {
        throw response;
      }

      setTransaction(response.data);
      setIsEditOpen(false);
      showToast('Transaction updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to update transaction.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      const response = await deleteTransaction(id);

      if (!response.success) {
        throw response;
      }

      showToast('Transaction deleted successfully.', 'success');
      navigate('/transactions', { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to delete transaction.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Card className="animate-pulse">
        <div className="h-8 w-32 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-8 h-12 w-48 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-20 rounded-xl bg-slate-100 dark:bg-slate-900"
            />
          ))}
        </div>
      </Card>
    );
  }

  if (notFound) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="Transaction not found"
        description="The transaction you are looking for does not exist or may have been deleted."
        action={{
          label: 'Back to Transactions',
          onClick: () => navigate('/transactions'),
        }}
      />
    );
  }

  if (error) {
    return (
      <Card>
        <EmptyState
          icon={ReceiptText}
          title="Unable to load transaction"
          description={error}
          action={{ label: 'Retry', onClick: fetchTransaction }}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="secondary" onClick={() => navigate('/transactions')}>
        <ArrowLeft className="h-4 w-4" />
        Back to Transactions
      </Button>

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-primary/10 via-white to-success/10 p-6 dark:from-primary/15 dark:via-slate-900 dark:to-success/10">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Transaction Amount
              </p>
              <h1
                className={`mt-3 text-4xl font-extrabold ${
                  transaction.type === 'income' ? 'text-success' : 'text-danger'
                }`}
              >
                {formatCurrency(transaction.amount)}
              </h1>
              <div className="mt-4">
                <Badge variant={transaction.type === 'income' ? 'success' : 'danger'}>
                  {transaction.type}
                </Badge>
              </div>
            </div>

            <div className="flex gap-3">
              {canEditTransaction(user) ? (
                <Button variant="secondary" onClick={() => setIsEditOpen(true)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
              ) : null}
              {canDeleteTransaction(user) ? (
                <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Category
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {transaction.category}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Date
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {formatDate(transaction.date)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900 md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Notes
            </p>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-200">
              {transaction.notes || 'No notes were added for this transaction.'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900 md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Created At
            </p>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-200">
              {formatDate(transaction.createdAt)}
            </p>
          </div>
        </div>
      </Card>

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
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Amount"
            type="number"
            value={form.amount}
            onChange={(event) =>
              setForm((current) => ({ ...current, amount: event.target.value }))
            }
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
              Notes
            </span>
            <textarea
              rows={4}
              value={form.notes}
              onChange={(event) =>
                setForm((current) => ({ ...current, notes: event.target.value }))
              }
              className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
        </div>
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

export default TransactionDetailPage;
