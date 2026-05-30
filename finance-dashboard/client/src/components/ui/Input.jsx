function Input({
  label,
  error,
  placeholder,
  type = 'text',
  value,
  onChange,
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <label className="block">
      {label ? (
        <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </span>
      ) : null}
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        ) : null}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`focus-ring w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900 transition-all duration-200 placeholder:text-slate-400 dark:bg-slate-900 dark:text-slate-100 ${
            Icon ? 'pl-10' : ''
          } ${
            error
              ? 'border-danger'
              : 'border-slate-200 dark:border-slate-700'
          } ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </label>
  );
}

export default Input;
