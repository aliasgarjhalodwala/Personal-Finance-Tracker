import React, { useState } from 'react';
import { Wallet, Lock, Mail, User as UserIcon, ArrowRight, Eye, EyeOff, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api/auth';

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { success, error } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else if (mode === 'register') {
        if (!name.trim()) {
          error('Please enter your full name');
          return;
        }
        await register(name.trim(), email.trim(), password, 'INR');
      } else if (mode === 'forgot') {
        const res = await authApi.forgotPassword(email.trim());
        success(res.message);
        setMode('login');
      }
    } catch {
      // Toast displayed in context
    } finally {
      setIsSubmitting(false);
    }
  };

  const formTitle =
    mode === 'login' ? 'Welcome back.' : mode === 'register' ? 'Create your space.' : 'Reset your password.';

  const formSubtitle =
    mode === 'login'
      ? 'Sign in to pick up where you left off.'
      : mode === 'register'
      ? 'Start seeing your income, spending and savings in one calm place.'
      : 'Enter your email and we’ll send reset instructions.';

  return (
    <div className="auth-page">
      {/* Editorial brand panel */}
      <aside className="auth-showcase">
        <div className="auth-brand">
          <div className="brand-mark">
            <Wallet size={19} strokeWidth={2.3} />
          </div>
          <span>Personal Finance</span>
        </div>

        <div className="auth-showcase-body">
          <div className="auth-kicker">
            <Sparkles size={13} />
            A calmer money workspace
          </div>
          <h1 className="auth-headline">
            Money, in focus.
            <em>Life, in balance.</em>
          </h1>
          <p className="auth-sub">
            Track spending, shape budgets and understand your habits — with the quiet clarity of a well-kept notebook.
          </p>
        </div>

        <div className="auth-preview">
          <div>
            <div className="auth-preview-label">This month’s balance</div>
            <div className="auth-preview-value">₹96,476.50</div>
          </div>
          <span className="auth-preview-chip">↑ 2.46%</span>
        </div>
      </aside>

      {/* Form panel */}
      <main className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <div className="brand-mark">
              <Wallet size={19} strokeWidth={2.3} />
            </div>
            <span>Personal Finance</span>
          </div>

          <h2 className="auth-form-title">{formTitle}</h2>
          <p className="auth-form-sub">{formSubtitle}</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="auth-input-group">
                <label className="field-label" htmlFor="auth-name">Full name</label>
                <div className="auth-input-wrap">
                  <UserIcon size={17} />
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="e.g. Ali Khan"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth-input-group">
              <label className="field-label" htmlFor="auth-email">Email address</label>
              <div className="auth-input-wrap">
                <Mail size={17} />
                <input
                  id="auth-email"
                  type="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div className="auth-input-group">
                <div className="auth-input-label-row">
                  <label className="field-label" htmlFor="auth-password">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-link"
                      style={{ fontSize: 12, padding: 0 }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="auth-input-wrap">
                  <Lock size={17} />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="icon-ghost"
                    style={{ padding: 2 }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={isSubmitting}
            >
              <span>
                {isSubmitting
                  ? 'Just a moment…'
                  : mode === 'login'
                  ? 'Sign in'
                  : mode === 'register'
                  ? 'Create account'
                  : 'Send reset link'}
              </span>
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? (
              <>
                New to Personal Finance?
                <button type="button" onClick={() => setMode('register')}>
                  Create an account
                </button>
              </>
            ) : mode === 'forgot' ? (
              <>
                Remembered it?
                <button type="button" onClick={() => setMode('login')}>
                  Back to sign in
                </button>
              </>
            ) : (
              <>
                Already have an account?
                <button type="button" onClick={() => setMode('login')}>
                  Sign in
                </button>
              </>
            )}
          </div>

          <div className="auth-legal">
            <ShieldCheck size={13} />
            <span>Private by design. Your data stays in your workspace.</span>
          </div>
        </div>
      </main>
    </div>
  );
};
