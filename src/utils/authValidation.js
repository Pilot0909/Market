const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const NAME_RE = /^[а-яА-ЯёЁa-zA-Z\s-]{2,50}$/;
const PASSWORD_RE = /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,64}$/;

export function validateEmail(value) {
  const v = value.trim();
  if (!v) return 'Введите email';
  if (!EMAIL_RE.test(v)) return 'Некорректный email';
  return '';
}

export function validatePassword(value) {
  if (!value) return 'Введите пароль';
  if (value.length < 8) return 'Минимум 8 символов';
  if (!PASSWORD_RE.test(value)) return 'Нужны буква и цифра';
  return '';
}

export function validatePasswordConfirm(password, confirm) {
  if (!confirm) return 'Повторите пароль';
  if (password !== confirm) return 'Пароли не совпадают';
  return '';
}

export function validateName(value) {
  const v = value.trim();
  if (!v) return 'Введите имя';
  if (!NAME_RE.test(v)) return 'Только буквы, от 2 символов';
  return '';
}

export function validatePhone(value) {
  const v = value.trim();
  if (!v) return 'Введите телефон';
  const digits = v.replace(/\D/g, '');
  if (digits.length !== 11 || !(digits.startsWith('7') || digits.startsWith('8'))) {
    return 'Формат: +7 (999) 000-00-00';
  }
  return '';
}

export function validateCity(value) {
  const v = value.trim();
  if (!v) return 'Введите город';
  if (v.length < 2) return 'Минимум 2 символа';
  return '';
}

export function normalizePhone(value) {
  const digits = value.replace(/\D/g, '');
  const d = digits.startsWith('8') ? '7' + digits.slice(1) : digits;
  const n = d.startsWith('7') ? d : '7' + d;
  return `+${n[0]} (${n.slice(1, 4)}) ${n.slice(4, 7)}-${n.slice(7, 9)}-${n.slice(9, 11)}`;
}
