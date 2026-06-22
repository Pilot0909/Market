import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
  validateName,
  validatePhone,
  validateCity,
  normalizePhone,
} from '../utils/authValidation.js';

const DEMO_HINT = 'Демо: demo@market.ru / Demo1234';

function validateLoginForm(values) {
  return {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };
}

function validateRegisterForm(values) {
  return {
    name: validateName(values.name),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone),
    city: validateCity(values.city),
    password: validatePassword(values.password),
    confirmPassword: validatePasswordConfirm(values.password, values.confirmPassword),
  };
}

function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}

export default function Login() {
  const { login, register, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from?.pathname || '/profile';

  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Москва',
    password: '',
    confirmPassword: '',
  });

  if (isAuthenticated) return <Navigate to="/profile" replace />;

  const loginErrors = validateLoginForm(loginForm);
  const registerErrors = validateRegisterForm(registerForm);
  const activeErrors = mode === 'login' ? loginErrors : registerErrors;

  function touch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function showError(field) {
    return (touched[field] || submitted) && activeErrors[field];
  }

  function switchMode(next) {
    setMode(next);
    setFormError('');
    setTouched({});
    setSubmitted(false);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setSubmitted(true);
    setFormError('');

    if (hasErrors(loginErrors)) return;

    setSubmitting(true);
    const result = await login(loginForm.email, loginForm.password);
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate(from, { replace: true });
  }

  async function handleRegister(e) {
    e.preventDefault();
    setSubmitted(true);
    setFormError('');

    if (hasErrors(registerErrors)) return;

    setSubmitting(true);
    const result = await register({
      name: registerForm.name,
      email: registerForm.email,
      phone: normalizePhone(registerForm.phone),
      city: registerForm.city,
      password: registerForm.password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate(from, { replace: true });
  }

  return (
    <div className="container page auth-page">
      <div className="auth-card">
        <h1>{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
        <p className="auth-card__sub">
          {mode === 'login'
            ? 'Войдите, чтобы оформлять заказы и управлять профилем'
            : 'Создайте аккаунт — пароль хранится в зашифрованном виде (демо)'}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tabs__btn ${mode === 'login' ? 'auth-tabs__btn--active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Вход
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tabs__btn ${mode === 'register' ? 'auth-tabs__btn--active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Регистрация
          </button>
        </div>

        {formError && (
          <div className="auth-alert" role="alert">
            {formError}
          </div>
        )}

        {mode === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <FormField
              id="login-email"
              label="Email"
              type="email"
              value={loginForm.email}
              onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
              onBlur={() => touch('email')}
              error={showError('email') && loginErrors.email}
              placeholder="name@mail.com"
              autoComplete="email"
            />
            <FormField
              id="login-password"
              label="Пароль"
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
              onBlur={() => touch('password')}
              error={showError('password') && loginErrors.password}
              placeholder="Минимум 8 символов"
              autoComplete="current-password"
            />

            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Входим...' : 'Войти'}
            </button>

            <p className="auth-card__demo">{DEMO_HINT}</p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRegister} noValidate>
            <FormField
              id="reg-name"
              label="Имя"
              value={registerForm.name}
              onChange={(e) => setRegisterForm((f) => ({ ...f, name: e.target.value }))}
              onBlur={() => touch('name')}
              error={showError('name') && registerErrors.name}
              placeholder="Иван"
              autoComplete="name"
            />
            <FormField
              id="reg-email"
              label="Email"
              type="email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
              onBlur={() => touch('email')}
              error={showError('email') && registerErrors.email}
              placeholder="name@mail.com"
              autoComplete="email"
            />
            <FormField
              id="reg-phone"
              label="Телефон"
              type="tel"
              value={registerForm.phone}
              onChange={(e) => setRegisterForm((f) => ({ ...f, phone: e.target.value }))}
              onBlur={() => touch('phone')}
              error={showError('phone') && registerErrors.phone}
              placeholder="+7 (999) 000-00-00"
              autoComplete="tel"
            />
            <FormField
              id="reg-city"
              label="Город"
              value={registerForm.city}
              onChange={(e) => setRegisterForm((f) => ({ ...f, city: e.target.value }))}
              onBlur={() => touch('city')}
              error={showError('city') && registerErrors.city}
              autoComplete="address-level2"
            />
            <FormField
              id="reg-password"
              label="Пароль"
              type="password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
              onBlur={() => touch('password')}
              error={showError('password') && registerErrors.password}
              hint="Минимум 8 символов, буква и цифра"
              autoComplete="new-password"
            />
            <FormField
              id="reg-confirm"
              label="Повторите пароль"
              type="password"
              value={registerForm.confirmPassword}
              onChange={(e) => setRegisterForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              onBlur={() => touch('confirmPassword')}
              error={showError('confirmPassword') && registerErrors.confirmPassword}
              autoComplete="new-password"
            />

            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Регистрируем...' : 'Создать аккаунт'}
            </button>
          </form>
        )}

        <p className="auth-card__hint">
          <Link to="/">На главную</Link>
        </p>
      </div>
    </div>
  );
}
