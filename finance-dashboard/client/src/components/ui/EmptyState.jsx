import Button from './Button';

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/60">
      {Icon ? (
        <div className="mb-4 rounded-2xl bg-primary-light p-4 text-primary dark:bg-primary/15 dark:text-indigo-200">
          <Icon className="h-8 w-8" />
        </div>
      ) : null}
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {description}
      </p>
      {action ? (
        <Button
          className="mt-5"
          variant={action.variant || 'primary'}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}

export default EmptyState;
