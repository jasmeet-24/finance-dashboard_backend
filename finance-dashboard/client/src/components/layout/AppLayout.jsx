import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="md:pl-16 xl:pl-60">
        <Topbar />
        <main className="px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
