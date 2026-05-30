import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Users,
  WalletCards,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { canManageUsers } from '../../utils/roleGuard';

const getNavItems = (user) =>
  [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: LayoutDashboard,
      show: true,
    },
    {
      label: 'Transactions',
      to: '/transactions',
      icon: ArrowLeftRight,
      show: true,
    },
    {
      label: 'Users',
      to: '/users',
      icon: Users,
      show: canManageUsers(user),
    },
  ].filter((item) => item.show);

function NavItem({ item, mobile = false }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        mobile
          ? `flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-medium transition-all duration-200 ${
              isActive
                ? 'bg-primary-light text-primary dark:bg-primary/15 dark:text-indigo-200'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`
          : `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-primary text-white shadow-soft'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
            }`
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className={mobile ? '' : 'hidden xl:inline'}>{item.label}</span>
    </NavLink>
  );
}

function Sidebar() {
  const { user, logout } = useAuth();
  const navItems = getNavItems(user);

  return (
    <>
      <aside className="fixed left-0 top-0 hidden h-screen border-r border-slate-200 bg-white/90 backdrop-blur-xl md:flex md:w-16 md:flex-col md:justify-between dark:border-slate-800 dark:bg-slate-950/90 xl:w-60">
        <div>
          <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800 xl:px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-soft">
              <WalletCards className="h-5 w-5" />
            </div>
            <div className="hidden xl:block">
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">
                FinanceFlow
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Performance workspace
              </p>
            </div>
          </div>

          <nav className="space-y-2 p-3 xl:p-4">
            {navItems.map((item) => (
              <NavItem key={item.to} item={item} />
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800 xl:p-4">
          <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary dark:bg-primary/15 dark:text-indigo-200">
                {user?.name?.slice(0, 2).toUpperCase() || 'FF'}
              </div>
              <div className="hidden min-w-0 flex-1 xl:block">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user?.name}
                </p>
                <Badge variant="info">{user?.role}</Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              className="mt-3 w-full justify-start"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden xl:inline">Logout</span>
            </Button>
          </div>
        </div>
      </aside>

      <nav className="fixed bottom-3 left-3 right-3 z-40 md:hidden">
        <div className="flex items-center gap-2 rounded-3xl border border-slate-200 bg-white/90 p-2 shadow-soft backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90">
          {navItems.map((item) => (
            <NavItem key={item.to} item={item} mobile />
          ))}
        </div>
      </nav>
    </>
  );
}

export default Sidebar;
