import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getRestaurant, formatPrice } from '../data/restaurants.js';
import { validatePromoCode, calculateOrderTotal } from '../data/promoCodes.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDelivery } from '../context/DeliveryContext.jsx';
import PromoCodeField from '../components/PromoCodeField.jsx';

function buildDeliveryAddress(point) {
  const details = [
    point?.house ? `д. ${point.house}` : '',
    point?.entrance ? `под. ${point.entrance}` : '',
    point?.apartment ? `кв. ${point.apartment}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  return details ? `${point.address}, ${details}` : point.address;
}

export default function Checkout() {
  const { subtotal, restaurantId, totalQty, clear, entries } = useCart();
  const { user, addOrder } = useAuth();
  const { point } = useDelivery();
  const navigate = useNavigate();
  const restaurant = restaurantId ? getRestaurant(restaurantId) : null;
  const [orderType, setOrderType] = useState('delivery');
  const isPickup = orderType === 'pickup';
  const baseDeliveryFee = isPickup ? 0 : (restaurant?.deliveryFee ?? 0);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  const { discount, deliveryDiscount, finalDelivery, total } = calculateOrderTotal({
    subtotal,
    deliveryFee: baseDeliveryFee,
    promo: appliedPromo,
  });

  const eta = isPickup ? restaurant?.pickupTime : restaurant?.deliveryTime;

  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    address: buildDeliveryAddress(point),
    comment: '',
    payment: 'card',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardHolder: user?.name ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const appliedPromoCode = appliedPromo?.code;

  useEffect(() => {
    if (!appliedPromoCode) return;
    const result = validatePromoCode(appliedPromoCode, {
      subtotal,
      deliveryFee: baseDeliveryFee,
      restaurantId,
      orderType,
    });
    if (!result.ok) {
      setAppliedPromo(null);
      setPromoError(result.error);
      return;
    }
    setAppliedPromo((prev) => {
      if (
        prev?.discount === result.promo.discount &&
        prev?.deliveryDiscount === result.promo.deliveryDiscount
      ) {
        return prev;
      }
      return result.promo;
    });
    setPromoError('');
  }, [appliedPromoCode, subtotal, baseDeliveryFee, restaurantId, orderType]);

  if (totalQty === 0) {
    return (
      <div className="container page">
        <p className="empty-state">Корзина пуста</p>
        <Link to="/" className="btn btn--primary">
          На главную
        </Link>
      </div>
    );
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function formatCardNumber(value) {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  }

  function formatCardExpiry(value) {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length < 3) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  function formatCardCvv(value) {
    return value.replace(/\D/g, '').slice(0, 3);
  }

  function handleApplyPromo() {
    const result = validatePromoCode(promoInput, {
      subtotal,
      deliveryFee: baseDeliveryFee,
      restaurantId,
      orderType,
    });
    if (!result.ok) {
      setPromoError(result.error);
      setAppliedPromo(null);
      return;
    }
    setAppliedPromo(result.promo);
    setPromoError('');
    setPromoInput('');
  }

  function handleRemovePromo() {
    setAppliedPromo(null);
    setPromoError('');
    setPromoInput('');
  }

  function validateCard() {
    if (form.payment !== 'card') return true;

    const nextErrors = {};
    const numberDigits = form.cardNumber.replace(/\s/g, '');
    const [mmRaw, yyRaw] = form.cardExpiry.split('/');
    const mm = Number(mmRaw);
    const yy = Number(yyRaw);
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;

    if (numberDigits.length !== 16) {
      nextErrors.cardNumber = 'Введите 16 цифр номера карты';
    }
    if (!mmRaw || !yyRaw || mm < 1 || mm > 12) {
      nextErrors.cardExpiry = 'Неверный срок действия';
    } else if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
      nextErrors.cardExpiry = 'Карта просрочена';
    }
    if (form.cardCvv.length !== 3) {
      nextErrors.cardCvv = 'CVV должен содержать 3 цифры';
    }
    if (form.cardHolder.trim().length < 2) {
      nextErrors.cardHolder = 'Введите имя держателя';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function validateForm() {
    if (!isPickup && !form.address.trim()) {
      setErrors((prev) => ({ ...prev, address: 'Укажите адрес доставки' }));
      return false;
    }
    return validateCard();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    const orderId = Math.random().toString(36).slice(2, 10).toUpperCase();

    const orderItems = entries.map(([, { item, qty }]) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      qty,
    }));

    const pickupAddress = restaurant?.pickupAddress ?? '';
    const orderAddress = isPickup ? `Самовывоз: ${pickupAddress}` : form.address;

    setTimeout(async () => {
      await addOrder({
        id: orderId,
        restaurantId: restaurant?.id ?? null,
        restaurantName: restaurant?.name ?? 'Ресторан',
        orderType,
        pickupAddress: isPickup ? pickupAddress : null,
        subtotal,
        deliveryFee: finalDelivery,
        promoCode: appliedPromo?.code ?? null,
        promoTitle: appliedPromo?.title ?? null,
        promoDiscount: discount + deliveryDiscount,
        total,
        payment: form.payment,
        address: orderAddress,
        comment: form.comment,
        eta,
        items: orderItems,
      });
      clear();
      navigate(`/order/${orderId}`, {
        state: {
          total,
          restaurantName: restaurant?.name,
          eta,
          orderType,
          pickupAddress,
        },
      });
    }, 1200);
  }

  return (
    <div className="container page checkout-page">
      <h1>Оформление заказа</h1>
      <p className="checkout-page__from">{restaurant?.name}</p>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <fieldset className="payment-options order-type-options">
          <legend>Способ получения</legend>
          <label className="payment-option">
            <input
              type="radio"
              name="orderType"
              value="delivery"
              checked={orderType === 'delivery'}
              onChange={() => setOrderType('delivery')}
            />
            <span>
              Доставка
              {restaurant?.deliveryFee
                ? ` · ${formatPrice(restaurant.deliveryFee)}`
                : ' · бесплатно'}
            </span>
          </label>
          <label className="payment-option">
            <input
              type="radio"
              name="orderType"
              value="pickup"
              checked={orderType === 'pickup'}
              onChange={() => setOrderType('pickup')}
            />
            <span>
              Самовывоз · бесплатно · {restaurant?.pickupTime ?? '15–20'} мин
            </span>
          </label>
        </fieldset>

        <PromoCodeField
          promo={appliedPromo}
          promoInput={promoInput}
          promoError={promoError}
          onInputChange={(value) => {
            setPromoInput(value);
            setPromoError('');
          }}
          onApply={handleApplyPromo}
          onRemove={handleRemovePromo}
        />

        <label className="field">
          <span>Имя</span>
          <input
            type="text"
            required
            placeholder="Как к вам обращаться"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />
        </label>

        <label className="field">
          <span>Телефон</span>
          <input
            type="tel"
            required
            placeholder="+7 (999) 000-00-00"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
          />
        </label>

        {isPickup ? (
          <div className="pickup-info">
            <p className="pickup-info__label">Адрес ресторана</p>
            <p className="pickup-info__address">{restaurant?.pickupAddress}</p>
            <p className="pickup-info__hint">
              Заберите заказ в ресторане. Покажите номер заказа на кассе.
            </p>
          </div>
        ) : (
          <label className={`field ${errors.address ? 'field--error' : ''}`}>
            <span>Адрес доставки</span>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
            />
            {errors.address && <span className="field__error">{errors.address}</span>}
          </label>
        )}

        <label className="field">
          <span>{isPickup ? 'Комментарий к заказу' : 'Комментарий курьеру'}</span>
          <textarea
            rows={2}
            placeholder={
              isPickup ? 'Время приезда, пожелания...' : 'Домофон, подъезд...'
            }
            value={form.comment}
            onChange={(e) => update('comment', e.target.value)}
          />
        </label>

        <fieldset className="payment-options">
          <legend>Способ оплаты</legend>
          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="card"
              checked={form.payment === 'card'}
              onChange={() => update('payment', 'card')}
            />
            <span>Картой онлайн</span>
          </label>
          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="cash"
              checked={form.payment === 'cash'}
              onChange={() => update('payment', 'cash')}
            />
            <span>{isPickup ? 'Наличными в ресторане' : 'Наличными курьеру'}</span>
          </label>
        </fieldset>

        {form.payment === 'card' && (
          <div className="card-form">
            <p className="card-form__title">Данные банковской карты</p>

            <label className={`field ${errors.cardNumber ? 'field--error' : ''}`}>
              <span>Номер карты</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                value={form.cardNumber}
                onChange={(e) => update('cardNumber', formatCardNumber(e.target.value))}
              />
              {errors.cardNumber && <span className="field__error">{errors.cardNumber}</span>}
            </label>

            <div className="card-form__row">
              <label className={`field ${errors.cardExpiry ? 'field--error' : ''}`}>
                <span>Срок</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={form.cardExpiry}
                  onChange={(e) => update('cardExpiry', formatCardExpiry(e.target.value))}
                />
                {errors.cardExpiry && <span className="field__error">{errors.cardExpiry}</span>}
              </label>

              <label className={`field ${errors.cardCvv ? 'field--error' : ''}`}>
                <span>CVV</span>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="123"
                  value={form.cardCvv}
                  onChange={(e) => update('cardCvv', formatCardCvv(e.target.value))}
                />
                {errors.cardCvv && <span className="field__error">{errors.cardCvv}</span>}
              </label>
            </div>

            <label className={`field ${errors.cardHolder ? 'field--error' : ''}`}>
              <span>Имя держателя</span>
              <input
                type="text"
                autoComplete="cc-name"
                placeholder="IVAN IVANOV"
                value={form.cardHolder}
                onChange={(e) => update('cardHolder', e.target.value.toUpperCase())}
              />
              {errors.cardHolder && <span className="field__error">{errors.cardHolder}</span>}
            </label>
          </div>
        )}

        <div className="cart-summary checkout-summary">
          <div className="cart-summary__row">
            <span>Блюда</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="cart-summary__row">
            <span>{isPickup ? 'Самовывоз' : 'Доставка'}</span>
            <span>
              {finalDelivery === 0
                ? deliveryDiscount > 0
                  ? `Бесплатно (−${formatPrice(deliveryDiscount)})`
                  : 'Бесплатно'
                : formatPrice(finalDelivery)}
            </span>
          </div>
          {appliedPromo && discount > 0 && (
            <div className="cart-summary__row cart-summary__row--discount">
              <span>Промокод {appliedPromo.code}</span>
              <span>−{formatPrice(discount)}</span>
            </div>
          )}
          <div className="cart-summary__row cart-summary__row--total">
            <span>К оплате</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Оформляем...' : `Оплатить ${formatPrice(total)}`}
        </button>
      </form>
    </div>
  );
}
