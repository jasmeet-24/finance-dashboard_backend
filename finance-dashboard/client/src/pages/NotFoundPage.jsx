import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <div className="max-w-xl text-center">
        <p className="text-7xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-slate-100">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          The route you requested could not be found. Head back to the dashboard
          to continue navigating FinanceFlow.
        </p>
        <div className="mt-6">
          <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
