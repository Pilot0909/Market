import { Link, useNavigate } from 'react-router-dom';
import { getRestaurant, formatPrice } from '../data/restaurants.js';
import { useCart } from '../context/CartContext.jsx';
import QtyControl from '../components/QtyControl.jsx';

export default function Cart() {
  const { entries, subtotal, restaurantId, restaurantName, setQty, clear, totalQty } = useCart();
  const navigate = useNavigate();
  const restaurant = restaurantId ? getRestaurant(restaurantId) : null;
  const deliveryFee = restaurant?.deliveryFee ?? 0;
  const total = subtotal + deliveryFee;

  if (totalQty === 0) {
    return (
      <div className="container page cart-page">
        <h1>Корзина</h1>
        <div className="empty-cart">
          <span className="empty-cart__icon">🛒</span>
          <p>Корзина пуста</p>
          <Link to="/" className="btn btn--primary">
            Выбрать ресторан
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page cart-page">
      <div className="cart-page__head">
        <h1>Корзина</h1>
        <button type="button" className="link-btn" onClick={clear}>
          Очистить
        </button>
      </div>

      <p className="cart-page__restaurant">
        <Link to={`/restaurant/${restaurantId}`}>{restaurantName}</Link>
      </p>

      <ul className="cart-list">
        {entries.map(([key, { item, qty }]) => (
          <li key={key} className="cart-list__item">
            <img src={item.image} alt="" className="cart-list__img" />
            <div className="cart-list__info">
              <h3>{item.name}</h3>
              <p>{formatPrice(item.price)}</p>
            </div>
            <QtyControl
              qty={qty}
              onDecrease={() => setQty(key, qty - 1)}
              onIncrease={() => setQty(key, qty + 1)}
            />
            <span className="cart-list__sum">{formatPrice(item.price * qty)}</span>
          </li>
        ))}
      </ul>

      <div className="cart-summary">
        <div className="cart-summary__row">
          <span>Блюда</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="cart-summary__row">
          <span>Доставка</span>
          <span>{deliveryFee === 0 ? 'Бесплатно' : formatPrice(deliveryFee)}</span>
        </div>
        <div className="cart-summary__row cart-summary__row--total">
          <span>Итого</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      <button type="button" className="btn btn--primary btn--block" onClick={() => navigate('/checkout')}>
        Оформить заказ · {formatPrice(total)}
      </button>
    </div>
  );
}
