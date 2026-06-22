export const promoCodes = [
  {
    code: 'MARKET10',
    title: 'Скидка 10% на заказ',
    type: 'percent',
    value: 10,
    minOrder: 500,
  },
  {
    code: 'SALE300',
    title: '300 ₽ при заказе от 1000 ₽',
    type: 'fixed',
    value: 300,
    minOrder: 1000,
  },
  {
    code: 'FREEDEL',
    title: 'Бесплатная доставка',
    type: 'free_delivery',
    deliveryOnly: true,
  },
  {
    code: 'PIZZA15',
    title: '15% в Додо Пицца',
    type: 'percent',
    value: 15,
    restaurantId: 'dodopizza',
    minOrder: 399,
  },
];

export function validatePromoCode(code, { subtotal, deliveryFee, restaurantId, orderType }) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: 'Введите промокод' };
  }

  const promo = promoCodes.find((p) => p.code === normalized);
  if (!promo) {
    return { ok: false, error: 'Промокод не найден' };
  }
  if (promo.minOrder && subtotal < promo.minOrder) {
    return {
      ok: false,
      error: `Минимальный заказ для промокода — ${promo.minOrder.toLocaleString('ru-RU')} ₽`,
    };
  }
  if (promo.restaurantId && promo.restaurantId !== restaurantId) {
    return { ok: false, error: 'Промокод не действует в этом ресторане' };
  }
  if (promo.deliveryOnly && orderType === 'pickup') {
    return { ok: false, error: 'Промокод действует только при доставке' };
  }

  let discount = 0;
  let deliveryDiscount = 0;

  switch (promo.type) {
    case 'percent':
      discount = Math.round((subtotal * promo.value) / 100);
      break;
    case 'fixed':
      discount = Math.min(promo.value, subtotal);
      break;
    case 'free_delivery':
      deliveryDiscount = deliveryFee;
      break;
    default:
      break;
  }

  return {
    ok: true,
    promo: {
      code: promo.code,
      title: promo.title,
      type: promo.type,
      discount,
      deliveryDiscount,
      totalDiscount: discount + deliveryDiscount,
    },
  };
}

export function calculateOrderTotal({ subtotal, deliveryFee, promo }) {
  const discount = promo?.discount ?? 0;
  const deliveryDiscount = promo?.deliveryDiscount ?? 0;
  const finalDelivery = Math.max(0, deliveryFee - deliveryDiscount);
  const total = Math.max(0, subtotal - discount + finalDelivery);

  return { discount, deliveryDiscount, finalDelivery, total };
}
