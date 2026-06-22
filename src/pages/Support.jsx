import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSupport } from '../context/SupportContext.jsx';
import {
  SUPPORT_EMAIL,
  SUPPORT_TOPICS,
  buildSupportMailto,
  getTopicLabel,
  validateSupportMessage,
} from '../data/support.js';

function formatTicketDate(iso) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Support() {
  const { user } = useAuth();
  const { tickets, addTicket } = useSupport();
  const [searchParams] = useSearchParams();
  const orderFromUrl = searchParams.get('order') ?? '';

  const [form, setForm] = useState({
    topic: 'order',
    orderId: orderFromUrl,
    message: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const messageError = validateSupportMessage(form.message);
    if (messageError) {
      setError(messageError);
      return;
    }

    setSending(true);
    const result = await addTicket(form);
    setSending(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const mailto = buildSupportMailto({
      email: user.email,
      name: user.name,
      topic: form.topic,
      message: form.message.trim(),
      orderId: form.orderId.trim(),
    });

    window.location.href = mailto;

    setSuccess(
      'Обращение сохранено. Если почтовый клиент не открылся, напишите нам напрямую на ' +
        SUPPORT_EMAIL
    );
    setForm((f) => ({ ...f, message: '' }));
  }

  return (
    <div className="container page support-page">
      <div className="support-page__head">
        <h1>Поддержка</h1>
        <p className="support-page__lead">
          Напишите нам на{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="support-page__email">
            {SUPPORT_EMAIL}
          </a>
          . Мы отвечаем в течение 24 часов в рабочие дни.
        </p>
      </div>

      <div className="support-layout">
        <section className="support-card">
          <h2>Новое обращение</h2>
          {success && (
            <div className="auth-alert auth-alert--success" role="status">
              {success}
            </div>
          )}
          {error && (
            <div className="auth-alert auth-alert--error" role="alert">
              {error}
            </div>
          )}

          <form className="support-form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Ваш e-mail</span>
              <input type="email" value={user?.email ?? ''} readOnly />
            </label>

            <label className="field">
              <span>Тема</span>
              <select
                value={form.topic}
                onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))}
              >
                {SUPPORT_TOPICS.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Номер заказа</span>
              <input
                type="text"
                placeholder="Необязательно"
                value={form.orderId}
                onChange={(e) => setForm((f) => ({ ...f, orderId: e.target.value.toUpperCase() }))}
                list="support-orders"
              />
              <datalist id="support-orders">
                {user?.orders?.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.restaurantName}
                  </option>
                ))}
              </datalist>
            </label>

            <label className="field">
              <span>Сообщение</span>
              <textarea
                rows={5}
                required
                placeholder="Опишите проблему как можно подробнее"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              />
            </label>

            <button type="submit" className="btn btn--primary btn--block" disabled={sending}>
              {sending ? 'Отправляем...' : 'Отправить на e-mail'}
            </button>
          </form>
        </section>

        <aside className="support-aside">
          <div className="support-info">
            <h3>Как мы помогаем</h3>
            <ul className="support-info__list">
              <li>Вопросы по статусу заказа и доставке</li>
              <li>Возвраты и проблемы с оплатой</li>
              <li>Промокоды и акции</li>
              <li>Настройка профиля и аккаунта</li>
            </ul>
          </div>

          <div className="support-info">
            <h3>Быстрые ссылки</h3>
            <Link to="/profile" className="support-info__link">
              История заказов
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="support-info__link">
              Написать на {SUPPORT_EMAIL}
            </a>
          </div>
        </aside>
      </div>

      <section className="support-history">
        <h2>Мои обращения</h2>
        {!tickets.length ? (
          <p className="support-history__empty">Вы ещё не отправляли обращений</p>
        ) : (
          <ul className="support-tickets">
            {tickets.map((ticket) => (
              <li key={ticket.id + ticket.createdAt} className="support-ticket">
                <div className="support-ticket__head">
                  <strong>№ {ticket.id}</strong>
                  <span>{formatTicketDate(ticket.createdAt)}</span>
                </div>
                <p className="support-ticket__meta">
                  {getTopicLabel(ticket.topic)}
                  {ticket.orderId ? ` · заказ ${ticket.orderId}` : ''}
                </p>
                <p className="support-ticket__message">{ticket.message}</p>
                <p className="support-ticket__status">Отправлено на {SUPPORT_EMAIL}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
