import { createContext, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    icon: CheckCircle2,
    wrapper:
      'border-success/30 bg-white text-slate-800 dark:border-success/20 dark:bg-slate-900 dark:text-slate-100',
    accent: 'text-success',
  },
  error: {
    icon: AlertCircle,
    wrapper:
      'border-danger/30 bg-white text-slate-800 dark:border-danger/20 dark:bg-slate-900 dark:text-slate-100',
    accent: 'text-danger',
  },
  warning: {
    icon: TriangleAlert,
    wrapper:
      'border-warning/30 bg-white text-slate-800 dark:border-warning/20 dark:bg-slate-900 dark:text-slate-100',
    accent: 'text-warning',
  },
  info: {
    icon: Info,
    wrapper:
      'border-primary/30 bg-white text-slate-800 dark:border-primary/20 dark:bg-slate-900 dark:text-slate-100',
    accent: 'text-primary',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const showToast = (message, type = 'info') => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message, type }]);

    window.setTimeout(() => {
      removeToast(id);
    }, 3000);
  };

  const value = useMemo(() => ({ showToast }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
        {toasts.map((toast) => {
          const config = toastStyles[toast.type] || toastStyles.info;
          const Icon = config.icon;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-soft transition-all duration-200 ${config.wrapper}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 ${config.accent}`} />
              <div className="flex-1 text-sm font-medium">{toast.message}</div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-md p-1 text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
}
