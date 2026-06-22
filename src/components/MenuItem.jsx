import { useState } from 'react';
import { formatPrice } from '../data/restaurants.js';
import { useCart } from '../context/CartContext.jsx';

export default function MenuItem({ item, restaurantId, restaurantName }) {
  const { addItem, entries } = useCart();
  const key = `${restaurantId}:${item.id}`;
  const inCart = entries.find(([k]) => k === key);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (addItem(restaurantId, restaurantName, item)) {
      setAdded(true);
      setTimeout(() => setAdded(false), 600);
    }
  }

  return (
    <article className="menu-item">
      <div className="menu-item__info">
        {item.popular && <span className="menu-item__badge">Хит</span>}
        <h4 className="menu-item__name">{item.name}</h4>
        <p className="menu-item__desc">{item.description}</p>
        <p className="menu-item__meta">
          <span className="menu-item__price">{formatPrice(item.price)}</span>
          <span className="dot">·</span>
          <span>{item.weight}</span>
        </p>
        {inCart ? (
          <p className="menu-item__in-cart">В корзине: {inCart[1].qty} шт.</p>
        ) : null}
        <button
          type="button"
          className={`menu-item__add ${added ? 'menu-item__add--pulse' : ''}`}
          onClick={handleAdd}
          aria-label={`Добавить ${item.name}`}
        >
          +
        </button>
      </div>
      <img src={item.image} alt="" className="menu-item__image" loading="lazy" />
    </article>
  );
}
