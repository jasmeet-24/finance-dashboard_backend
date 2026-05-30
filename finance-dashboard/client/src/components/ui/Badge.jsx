function Badge({ variant = 'gray', children, className = '' }) {
  const variants = {
    success:
      'bg-success-light text-success dark:bg-success/15 dark:text-green-300',
    danger: 'bg-danger-light text-danger dark:bg-danger/15 dark:text-red-300',
    warning:
      'bg-warning-light text-amber-700 dark:bg-warning/15 dark:text-amber-200',
    info: 'bg-primary-light text-primary dark:bg-primary/15 dark:text-indigo-200',
    gray: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
