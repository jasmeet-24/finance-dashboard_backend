import { useEffect, useState } from 'react';
import { Plus, Trash2, UserRound, UserRoundPen } from 'lucide-react';
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from '../api/users.api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { formatDate } from '../utils/formatters';
import { canManageUsers, isAdmin } from '../utils/roleGuard';

const defaultUserForm = {
  name: '',
  email: '',
  password: '',
  role: 'viewer',
  status: 'active',
};

function getErrorMessage(error, fallback) {
  return error?.error?.message || error?.message || fallback;
}

function UsersPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [filters, setFilters] = useState({ role: '', status: '' });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState(defaultUserForm);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};
      if (filters.role) params.role = filters.role;
      if (filters.status) params.status = filters.status;

      const response = await getUsers(params);

      if (!response.success) {
        throw response;
      }

      setUsers(response.data);
    } catch (err) {
      const message = getErrorMessage(err, 'Unable to load users.');
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filters.role, filters.status]);

  const openCreateModal = () => {
    setForm(defaultUserForm);
    setIsCreateOpen(true);
  };

  const openEditModal = (targetUser) => {
    setSelectedUser(targetUser);
    setForm({
      name: targetUser.name,
      email: targetUser.email,
      password: '',
      role: targetUser.role,
      status: targetUser.status,
    });
    setIsEditOpen(true);
  };

  const openDeleteModal = (targetUser) => {
    setSelectedUser(targetUser);
    setIsDeleteOpen(true);
  };

  const validateCreateForm = () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      showToast('Name, email, and password are required.', 'warning');
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      showToast('Enter a valid email address.', 'warning');
      return false;
    }

    return true;
  };

  const validateEditForm = () => {
    if (!form.name.trim()) {
      showToast('Name is required.', 'warning');
      return false;
    }

    if (selectedUser?.id === user?.id && form.status === 'inactive') {
      showToast('You cannot deactivate your own account.', 'warning');
      return false;
    }

    return true;
  };

  const handleCreate = async () => {
    if (!validateCreateForm()) return;
    setSaving(true);

    try {
      const response = await createUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      if (!response.success) throw response;

      showToast('User created successfully.', 'success');
      setIsCreateOpen(false);
      fetchUsers();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to create user.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateEditForm()) return;
    setSaving(true);

    try {
      const response = await updateUser(selectedUser.id, {
        name: form.name.trim(),
        role: form.role,
        status: form.status,
      });

      if (!response.success) throw response;

      showToast('User updated successfully.', 'success');
      setIsEditOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to update user.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      const response = await deleteUser(selectedUser.id);

      if (!response.success) throw response;

      showToast('User deleted successfully.', 'success');
      setIsDeleteOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to delete user.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light font-semibold text-primary dark:bg-primary/15 dark:text-indigo-200">
            {row.name
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {row.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {row.id === user?.id ? 'Current account' : 'Team member'}
            </p>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => <Badge variant="info">{row.role}</Badge>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'gray'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined date',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="rounded-lg p-2 text-slate-500 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <UserRoundPen className="h-4 w-4" />
          </button>
          {row.id !== user?.id ? (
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
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Role
              </span>
              <select
                value={filters.role}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    role: event.target.value,
                  }))
                }
                className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">All</option>
                <option value="viewer">viewer</option>
                <option value="analyst">analyst</option>
                <option value="admin">admin</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Status
              </span>
              <select
                value={filters.status}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    status: event.target.value,
                  }))
                }
                className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">All</option>
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </label>

            <div className="hidden rounded-xl bg-slate-50 p-4 dark:bg-slate-900 xl:block">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Access rules
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Self-delete is hidden and self-deactivation is blocked in the
                edit flow.
              </p>
            </div>
          </div>

          {canManageUsers(user) ? (
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Create User
            </Button>
          ) : null}
        </div>
      </Card>

      {error && !loading ? (
        <Card>
          <EmptyState
            icon={UserRound}
            title="Could not load users"
            description={error}
            action={{ label: 'Retry', onClick: fetchUsers }}
          />
        </Card>
      ) : null}

      {!error ? (
        !loading && users.length === 0 ? (
          <EmptyState
            icon={UserRound}
            title="No users match this filter"
            description="Try a different role or status filter to find the team members you need."
            action={
              canManageUsers(user)
                ? { label: 'Create User', onClick: openCreateModal }
                : undefined
            }
          />
        ) : (
          <Table columns={columns} data={users} loading={loading} />
        )
      ) : null}

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create User"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={handleCreate}>
              Create User
            </Button>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Name"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
          />
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Role
            </span>
            <select
              value={form.role}
              onChange={(event) =>
                setForm((current) => ({ ...current, role: event.target.value }))
              }
              className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="viewer">viewer</option>
              <option value="analyst">analyst</option>
              <option value="admin">admin</option>
            </select>
          </label>
        </div>
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit User"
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
            label="Name"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
          />
          <Input label="Email" value={form.email} disabled />
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Role
            </span>
            <select
              value={form.role}
              onChange={(event) =>
                setForm((current) => ({ ...current, role: event.target.value }))
              }
              className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="viewer">viewer</option>
              <option value="analyst">analyst</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Status
            </span>
            <select
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({ ...current, status: event.target.value }))
              }
              disabled={selectedUser?.id === user?.id}
              className="focus-ring w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
            {selectedUser?.id === user?.id && isAdmin(user) ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Your own account cannot be set to inactive from the UI.
              </p>
            ) : null}
          </label>
        </div>
      </Modal>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete User"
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
          Are you sure you want to delete this user?
        </p>
      </Modal>
    </div>
  );
}

export default UsersPage;
