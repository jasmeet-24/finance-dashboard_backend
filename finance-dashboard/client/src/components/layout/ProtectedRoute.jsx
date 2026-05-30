import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../ui/Spinner';
import Card from '../ui/Card';
import Button from '../ui/Button';

function ProtectedRoute({ children, allowedRoles }) {
  const navigate = useNavigate();
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user?.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <Card className="max-w-lg text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-danger-light text-danger dark:bg-danger/15 dark:text-red-300">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Access denied
          </h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            You do not have permission to view this page with your current role.
          </p>
          <div className="mt-6">
            <Button onClick={() => navigate(-1)}>Go back</Button>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
