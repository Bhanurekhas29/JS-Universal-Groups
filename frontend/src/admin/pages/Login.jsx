import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { brand as brandDefaults, passwordRuleError } from '../../config/brand.js';
import { useBrand } from '../../context/BrandContext.jsx';
import { api } from '../../services/api.js';
import { useAuth } from '../AuthContext.jsx';
import '../login.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon({ open }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M3 3l18 18" />}
    </svg>
  );
}

export default function Login() {
  const { admin, checking, login } = useAuth();
  const navigate = useNavigate();
  const brand = useBrand();
  const t = brandDefaults.adminLogin;

  const [view, setView] = useState('login'); // 'login' | 'forgot'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  if (checking) return <div className="lg-page"><div className="lg-spinner lg-spinner--lg" role="status" aria-label="Loading" /></div>;
  if (admin) return <Navigate to="/admin/dashboard" replace />;

  function fail(message) {
    setFormError(message);
    setShake(false);
    requestAnimationFrame(() => setShake(true));
  }

  function switchView(next) {
    setView(next);
    setErrors({});
    setFormError('');
    setNotice('');
  }

  async function onLogin(e) {
    e.preventDefault();
    setFormError('');
    const next = {};
    if (!username.trim()) next.username = 'Username or email is required.';
    if (!password) next.password = 'Password is required.';
    else {
      const rule = passwordRuleError(password);
      if (rule) next.password = rule;
    }
    setErrors(next);
    if (Object.keys(next).length) return fail('Please fix the highlighted fields.');

    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      fail(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function onForgot(e) {
    e.preventDefault();
    setFormError('');
    setNotice('');
    if (!email.trim()) {
      setErrors({ email: 'Email is required.' });
      return fail('Please enter your email.');
    }
    if (!EMAIL_RE.test(email.trim())) {
      setErrors({ email: 'Please enter a valid email address.' });
      return fail('Please enter a valid email address.');
    }
    setErrors({});
    setLoading(true);
    try {
      const d = await api.forgotPassword(email.trim());
      setNotice(d.message);
    } catch (err) {
      fail(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="lg-page">
      <div className="lg-bg" style={{ backgroundImage: `url(${t.background})` }} aria-hidden="true" />
      <div className="lg-glow lg-glow--gold" aria-hidden="true" />
      <div className="lg-glow lg-glow--teal" aria-hidden="true" />

      <section
        className={`lg-card${shake ? ' is-shaking' : ''}`}
        onAnimationEnd={(e) => e.animationName === 'lg-shake' && setShake(false)}
      >
        <header className="lg-head">
          <img className="lg-logo" src={brand.logo} alt={`${brand.name} logo`} />
          <h1 className="lg-name">{brand.name}</h1>
          {brand.tagline && <p className="lg-tagline">{brand.tagline}</p>}
          <span className="lg-badge">{t.badge}</span>
        </header>

        {view === 'login' ? (
          <form onSubmit={onLogin} noValidate key="login" className="lg-form">

            {formError && <div className="lg-alert" role="alert">{formError}</div>}

            <div className="lg-field lg-rise">
              <label htmlFor="username">Username or email</label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                aria-invalid={!!errors.username}
                onChange={(e) => setUsername(e.target.value)}
              />
              {errors.username && <span className="lg-err">{errors.username}</span>}
            </div>

            <div className="lg-field lg-rise">
              <label htmlFor="password">Password</label>
              <div className="lg-pw">
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={!!errors.password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="lg-eye" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                  <EyeIcon open={showPw} />
                </button>
              </div>
              {errors.password && <span className="lg-err">{errors.password}</span>}
            </div>

            <div className="lg-row lg-rise">
              <button type="button" className="lg-link" onClick={() => switchView('forgot')}>Forgot password?</button>
            </div>

            <button type="submit" className="lg-btn lg-rise" disabled={loading}>
              {loading ? <><span className="lg-spinner" /> Logging in…</> : 'Log in'}
            </button>
          </form>
        ) : (
          <form onSubmit={onForgot} noValidate key="forgot" className="lg-form">
            <h2 className="lg-title lg-rise">{t.forgotTitle}</h2>
            <p className="lg-sub lg-rise">{t.forgotSubtitle}</p>

            {formError && <div className="lg-alert" role="alert">{formError}</div>}
            {notice && <div className="lg-success" role="status">{notice}</div>}

            <div className="lg-field lg-rise">
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" value={email} aria-invalid={!!errors.email} onChange={(e) => setEmail(e.target.value)} />
              {errors.email && <span className="lg-err">{errors.email}</span>}
            </div>

            <button type="submit" className="lg-btn lg-rise" disabled={loading}>
              {loading ? <><span className="lg-spinner" /> Sending…</> : 'Send reset link'}
            </button>

            <div className="lg-row lg-row--center lg-rise">
              <button type="button" className="lg-link" onClick={() => switchView('login')}>← Back to login</button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
