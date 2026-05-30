import { Bell, Moon, Sun } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';

const titleMap = {
  '/dashboard': 'Finance Dashboard',
  '/transactions': 'Transactions',
  '/users': 'User Management',
};

function getTitle(pathname) {
  if (pathname.startsWith('/transactions/')) {
    return 'Transaction Details';
  }

  return titleMap[pathname] || 'FinanceFlow';
}

function Topbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            FinanceFlow
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
            {getTitle(location.pathname)}
          </h1>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <Button variant="ghost" className="h-10 w-10 px-0" onClick={toggleTheme}>
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-all duration-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Bell className="h-4 w-4" />
          </button>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Signed in as {user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
