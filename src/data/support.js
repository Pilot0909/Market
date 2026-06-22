export const SUPPORT_EMAIL = 'support@market.ru';

export const SUPPORT_TOPICS = [
  { id: 'order', label: 'Проблема с заказом' },
  { id: 'payment', label: 'Оплата и возврат' },
  { id: 'delivery', label: 'Доставка и самовывоз' },
  { id: 'account', label: 'Аккаунт и профиль' },
  { id: 'promo', label: 'Промокоды и акции' },
  { id: 'other', label: 'Другое' },
];

export function getTopicLabel(topicId) {
  return SUPPORT_TOPICS.find((t) => t.id === topicId)?.label ?? 'Обращение';
}

export function buildSupportMailto({ email, name, topic, message, orderId }) {
  const topicLabel = getTopicLabel(topic);
  const subject = `[Market] ${topicLabel}${orderId ? ` · заказ ${orderId}` : ''}`;
  const body = [
    `Имя: ${name || '—'}`,
    `E-mail: ${email}`,
    orderId ? `Номер заказа: ${orderId}` : null,
    `Тема: ${topicLabel}`,
    '',
    message,
    '',
    '---',
    'Отправлено с сайта Market',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const params = new URLSearchParams({
    subject,
    body,
  });

  return `mailto:${SUPPORT_EMAIL}?${params.toString()}`;
}

export function validateSupportMessage(message) {
  const text = String(message || '').trim();
  if (text.length < 10) return 'Опишите проблему не менее чем в 10 символов';
  if (text.length > 2000) return 'Сообщение слишком длинное (макс. 2000 символов)';
  return '';
}
