import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false, password: false });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameInvalid = touched.name && name.trim().length === 0;
  const emailInvalid = touched.email && !EMAIL_REGEX.test(email.trim());
  const passwordInvalid = touched.password && password.length < 8;

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setFormError('');

    if (name.trim().length === 0 || !EMAIL_REGEX.test(email.trim()) || password.length < 8) {
      setFormError('Please fix the highlighted fields before creating your account.');
      return;
    }

    setSubmitting(true);
    try {
      await signup(name.trim(), email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setFormError(err.message || 'Unable to create your account right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-navy-ground text-on-surface">
      {/* Left Motivational Panel */}
      <section className="relative flex flex-col justify-between gap-gutter-xl p-gutter-lg md:p-gutter-xl lg:p-12 bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant/40 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-tl from-cyan-accent/20 via-violet-accent/15 to-transparent blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between gap-gutter-sm">
          <BrandLogo to="/" />
          <Link to="/" className="font-label text-label-md text-on-surface-variant hover:text-on-surface">
            ← Back to home
          </Link>
        </div>

        <div className="relative z-10 flex flex-col gap-gutter-lg my-auto py-gutter-lg max-w-lg">
          <span
            role="status"
            className="self-start inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-surface-container/80 border border-outline-variant/60 text-secondary font-label"
          >
            <span className="w-2 h-2 rounded-full bg-secondary" />
            <span className="font-label text-label-sm">Free starter mock included</span>
          </span>

          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Turn interview nerves into offers.
          </h1>

          <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
            Build calm, structured answers before interview day. Practice with role-specific prompts
            and get actionable feedback after every round.
          </p>

          <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-on-surface">
                Average 4-Session Improvement
              </span>
              <span
                role="status"
                className="shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-success/15 border border-success/40 text-success font-label tabular-nums"
              >
                <span className="font-label text-label-sm">+24% Clarity</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded-md bg-surface-dim/70 border border-outline-variant/40 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-outline">Session 1</span>
                <span className="font-headline text-headline-md text-on-surface-variant tabular-nums">
                  68%
                </span>
              </div>
              <div className="p-gutter-md rounded-md bg-surface-dim/70 border border-secondary/40 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-secondary">Session 4</span>
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  92%
                </span>
              </div>
            </div>
          </article>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-gutter-lg text-outline">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              No credit card needed
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              Voice or text mode
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              Private practice history
            </span>
          </div>
        </div>
      </section>

      {/* Right Form Panel */}
      <section className="flex items-center justify-center p-gutter-lg md:p-gutter-xl lg:p-12">
        <div className="w-full max-w-md flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-2xl">
          <header className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Create your account</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Start your first free mock interview in under a minute.
            </p>
          </header>

          {formError && (
            <div
              role="alert"
              className="p-gutter-md rounded-md bg-error/10 border border-error/40 flex items-start gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-sm text-error">{formError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="signup-name" className="font-label text-label-md text-on-surface">
                Full name
              </label>
              <input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError('');
                }}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                placeholder="Jordan Patel"
                aria-invalid={nameInvalid ? 'true' : undefined}
                aria-describedby={nameInvalid ? 'signup-name-error' : undefined}
                className={`w-full px-3.5 py-2.5 rounded-md bg-surface-dim/90 border text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary ${
                  nameInvalid ? 'border-error/70' : 'border-outline-variant/70'
                }`}
              />
              {nameInvalid && (
                <p id="signup-name-error" className="font-body text-body-sm text-error flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    error_outline
                  </span>
                  <span>Please enter your name.</span>
                </p>
              )}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="signup-email" className="font-label text-label-md text-on-surface">
                Email address
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormError('');
                }}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                placeholder="you@university.edu"
                aria-invalid={emailInvalid ? 'true' : undefined}
                aria-describedby={emailInvalid ? 'signup-email-error' : undefined}
                className={`w-full px-3.5 py-2.5 rounded-md bg-surface-dim/90 border text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary ${
                  emailInvalid ? 'border-error/70' : 'border-outline-variant/70'
                }`}
              />
              {emailInvalid && (
                <p id="signup-email-error" className="font-body text-body-sm text-error flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    error_outline
                  </span>
                  <span>Enter a complete email address (e.g., name@domain.com).</span>
                </p>
              )}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="signup-password" className="font-label text-label-md text-on-surface">
                Password
              </label>

              <div className="relative">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormError('');
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  placeholder="At least 8 characters"
                  aria-invalid={passwordInvalid ? 'true' : undefined}
                  aria-describedby={
                    passwordInvalid ? 'signup-password-hint signup-password-error' : 'signup-password-hint'
                  }
                  className={`w-full pl-3.5 pr-11 py-2.5 rounded-md bg-surface-dim/90 border text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary ${
                    passwordInvalid ? 'border-error/70' : 'border-outline-variant/70'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 px-3 flex items-center justify-center text-outline hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-r-md"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>

              <p id="signup-password-hint" className="font-label text-label-sm text-outline">
                Use 8 or more characters with a mix of letters and numbers.
              </p>
              {passwordInvalid && (
                <p id="signup-password-error" className="font-body text-body-sm text-error flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    error_outline
                  </span>
                  <span>Password must be at least 8 characters.</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-gutter-xs w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change ease-state-change"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-surface-dim border-t-transparent animate-spin" />
                  <span>Creating account…</span>
                </>
              ) : (
                <span>Start free interview</span>
              )}
            </button>
          </form>

          <footer className="pt-gutter-md border-t border-outline-variant/40 flex flex-col gap-gutter-sm text-center">
            <p className="font-body text-body-sm text-on-surface-variant">
              Already have an account?
              <Link to="/login" className="font-label text-label-md text-secondary hover:underline ml-1">
                Log in
              </Link>
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
