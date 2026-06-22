import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import FormField from '../components/FormField.jsx';
import {
  validateEmail,
  validateName,
  validatePhone,
  validateCity,
  validatePassword,
  validatePasswordConfirm,
} from '../utils/authValidation.js';

export default function Profile() {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { replaceWithOrder } = useCart();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    city: user?.city ?? '',
  });
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    next: '',
    confirm: '',
  });

  const [profileTouched, setProfileTouched] = useState({});
  const [passwordTouched, setPasswordTouched] = useState({});
  const [profileSubmitted, setProfileSubmitted] = useState(false);
  const [passwordSubmitted, setPasswordSubmitted] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileErrors = {
    name: validateName(profileForm.name),
    email: validateEmail(profileForm.email),
    phone: validatePhone(profileForm.phone),
    city: validateCity(profileForm.city),
  };

  const passwordErrors = {
    current: validatePassword(passwordForm.current),
    next: validatePassword(passwordForm.next),
    confirm: validatePasswordConfirm(passwordForm.next, passwordForm.confirm),
  };

  function profileError(field) {
    return (profileTouched[field] || profileSubmitted) && profileErrors[field];
  }

  function pwdError(field) {
    return (passwordTouched[field] || passwordSubmitted) && passwordErrors[field];
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileSubmitted(true);
    setProfileMessage({ type: '', text: '' });

    if (Object.values(profileErrors).some(Boolean)) return;

    setSavingProfile(true);
    const result = await updateProfile(profileForm);
    setSavingProfile(false);

    if (!result.ok) {
      setProfileMessage({ type: 'error', text: result.error });
      return;
    }
    setProfileMessage({ type: 'success', text: 'Профиль сохранён' });
    setTimeout(() => setProfileMessage({ type: '', text: '' }), 2000);
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordSubmitted(true);
    setPasswordMessage({ type: '', text: '' });

    if (Object.values(passwordErrors).some(Boolean)) return;

    setSavingPassword(true);
    const result = await changePassword(passwordForm.current, passwordForm.next);
    setSavingPassword(false);

    if (!result.ok) {
      setPasswordMessage({ type: 'error', text: result.error });
      return;
    }

    setPasswordForm({ current: '', next: '', confirm: '' });
    setPasswordTouched({});
    setPasswordSubmitted(false);
    setPasswordMessage({ type: 'success', text: 'Пароль изменён' });
    setTimeout(() => setPasswordMessage({ type: '', text: '' }), 2000);
  }

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  function handleRepeatOrder(order) {
    const ok = replaceWithOrder(order);
    if (ok) {
      navigate('/cart');
    }
  }

  function formatOrderDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div className="container page profile-page">
      <div className="profile-head">
        <h1>Профиль</h1>
        <button type="button" className="link-btn" onClick={handleLogout}>
          Выйти
        </button>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">{(user?.name?.[0] || 'U').toUpperCase()}</div>
        <div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
        </div>
      </div>

      <section className="profile-section">
        <h3>Личные данные</h3>
        {profileMessage.text && (
          <div className={`auth-alert auth-alert--${profileMessage.type}`} role="status">
            {profileMessage.text}
          </div>
        )}
        <form className="auth-form" onSubmit={handleProfileSubmit} noValidate>
          <FormField
            id="profile-name"
            label="Имя"
            value={profileForm.name}
            onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
            onBlur={() => setProfileTouched((t) => ({ ...t, name: true }))}
            error={profileError('name')}
          />
          <FormField
            id="profile-email"
            label="Email"
            type="email"
            value={profileForm.email}
            onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
            onBlur={() => setProfileTouched((t) => ({ ...t, email: true }))}
            error={profileError('email')}
          />
          <FormField
            id="profile-phone"
            label="Телефон"
            type="tel"
            value={profileForm.phone}
            onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
            onBlur={() => setProfileTouched((t) => ({ ...t, phone: true }))}
            error={profileError('phone')}
          />
          <FormField
            id="profile-city"
            label="Город"
            value={profileForm.city}
            onChange={(e) => setProfileForm((f) => ({ ...f, city: e.target.value }))}
            onBlur={() => setProfileTouched((t) => ({ ...t, city: true }))}
            error={profileError('city')}
          />
          <button type="submit" className="btn btn--primary" disabled={savingProfile}>
            {savingProfile ? 'Сохраняем...' : 'Сохранить'}
          </button>
        </form>
      </section>

      <section className="profile-section">
        <h3>Смена пароля</h3>
        {passwordMessage.text && (
          <div className={`auth-alert auth-alert--${passwordMessage.type}`} role="status">
            {passwordMessage.text}
          </div>
        )}
        <form className="auth-form" onSubmit={handlePasswordSubmit} noValidate>
          <FormField
            id="pwd-current"
            label="Текущий пароль"
            type="password"
            value={passwordForm.current}
            onChange={(e) => setPasswordForm((f) => ({ ...f, current: e.target.value }))}
            onBlur={() => setPasswordTouched((t) => ({ ...t, current: true }))}
            error={pwdError('current')}
            autoComplete="current-password"
          />
          <FormField
            id="pwd-next"
            label="Новый пароль"
            type="password"
            value={passwordForm.next}
            onChange={(e) => setPasswordForm((f) => ({ ...f, next: e.target.value }))}
            onBlur={() => setPasswordTouched((t) => ({ ...t, next: true }))}
            error={pwdError('next')}
            hint="Минимум 8 символов, буква и цифра"
            autoComplete="new-password"
          />
          <FormField
            id="pwd-confirm"
            label="Повторите новый пароль"
            type="password"
            value={passwordForm.confirm}
            onChange={(e) => setPasswordForm((f) => ({ ...f, confirm: e.target.value }))}
            onBlur={() => setPasswordTouched((t) => ({ ...t, confirm: true }))}
            error={pwdError('confirm')}
            autoComplete="new-password"
          />
          <button type="submit" className="btn btn--secondary" disabled={savingPassword}>
            {savingPassword ? 'Обновляем...' : 'Изменить пароль'}
          </button>
        </form>
      </section>

      <section className="profile-section profile-section--support">
        <h3>Поддержка</h3>
        <p className="profile-support__text">
          Вопросы по заказам, оплате и доставке — напишите нам на e-mail. Ответим в течение 24 часов.
        </p>
        <Link to="/support" className="btn btn--secondary">
          Написать в поддержку
        </Link>
      </section>

      <section className="profile-section">
        <h3>История заказов</h3>
        {!user?.orders?.length ? (
          <p className="profile-orders__empty">Пока нет заказов</p>
        ) : (
          <ul className="profile-orders">
            {user.orders.map((order) => (
              <li key={order.id + order.createdAt} className="profile-orders__item">
                <div className="profile-orders__head">
                  <strong>Заказ №{order.id}</strong>
                  <span>{formatOrderDate(order.createdAt)}</span>
                </div>
                <p className="profile-orders__meta">
                  {order.restaurantName} ·{' '}
                  {order.orderType === 'pickup' ? 'Самовывоз' : 'Доставка'} ·{' '}
                  {order.payment === 'card' ? 'Картой' : 'Наличными'}
                  {order.promoCode ? ` · Промокод ${order.promoCode}` : ''}
                </p>
                <p className="profile-orders__address">{order.address}</p>
                <ul className="profile-orders__lines">
                  {order.items?.map((line) => (
                    <li key={line.id}>
                      {line.name} × {line.qty}
                    </li>
                  ))}
                </ul>
                <div className="profile-orders__footer">
                  <div className="profile-orders__actions">
                    <button
                      type="button"
                      className="btn btn--secondary profile-orders__repeat"
                      onClick={() => handleRepeatOrder(order)}
                    >
                      Повторить заказ
                    </button>
                    <Link
                      to={`/support?order=${order.id}`}
                      className="btn btn--secondary profile-orders__support"
                    >
                      Поддержка
                    </Link>
                  </div>
                  <div className="profile-orders__total">{order.total.toLocaleString('ru-RU')} ₽</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
