import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';

function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const credentials = useMemo(
    () => [
      { label: 'Admin', email: 'admin@demo.com', password: 'Admin@12345' },
      {
        label: 'Analyst',
        email: 'analyst@demo.com',
        password: 'Analyst@12345',
      },
      { label: 'Viewer', email: 'viewer@demo.com', password: 'Viewer@12345' },
    ],
    []
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateForm = () => {
    const errors = {};

    if (!email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password.trim()) {
      errors.password = 'Password is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      showToast('Please correct the highlighted fields.', 'warning');
      return;
    }

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (!result.success) {
      showToast(result.message, 'error');
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-slate-950 text-white lg:flex">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.45),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(34,197,94,0.18),_transparent_28%)]" />
          <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-14">
            <div>
              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
                <div className="rounded-xl bg-primary p-2 text-white">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-bold">FinanceFlow</p>
                  <p className="text-sm text-slate-300">
                    Visual command center for modern finance teams
                  </p>
                </div>
              </div>
            </div>

            <div className="max-w-lg">
              <h1 className="text-4xl font-extrabold leading-tight">
                Monitor cash flow, act on trends, and manage operations from
                one polished workspace.
              </h1>
              <p className="mt-5 text-base text-slate-300">
                Connect live backend analytics with a role-aware interface for
                finance leaders, analysts, and reviewers.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <p className="text-sm text-slate-300">Insight snapshot</p>
                  <p className="mt-3 text-3xl font-bold">₹2.6L</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Monthly inflow tracked across salary, bonuses, and
                    investment returns.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                  <p className="text-sm text-slate-300">Operations</p>
                  <p className="mt-3 text-3xl font-bold">30</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Seeded transactions ready to inspect, filter, and compare.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-300">
              <ShieldCheck className="h-4 w-4 text-success" />
              JWT-secured access with active role enforcement
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center p-4 sm:p-6 lg:p-10">
          <Card className="w-full max-w-xl border-slate-200/80 shadow-soft dark:border-slate-800">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">
                Welcome back
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-slate-100">
                Sign in to FinanceFlow
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Use one of the demo accounts below or log in with your own
                backend credentials.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <Input
                label="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                icon={Mail}
                error={formErrors.email}
              />

              <div className="relative">
                <Input
                  label="Password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  error={formErrors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-[41px] rounded-md p-1 text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <Button type="submit" className="w-full" loading={submitting}>
                Continue to dashboard
                {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
              </Button>
            </form>

            <div className="mt-8 rounded-2xl border border-primary/20 bg-primary-light/60 p-5 dark:border-primary/20 dark:bg-primary/10">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Demo credentials
              </p>
              <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                {credentials.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col gap-1 rounded-xl bg-white/80 p-3 dark:bg-slate-900/70"
                  >
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </span>
                    <span>{item.email}</span>
                    <span>{item.password}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
