import { Link } from 'react-router-dom';
import { formatPrice } from '../data/restaurants.js';
import { useCart } from '../context/CartContext.jsx';

export default function CartBar() {
  const { totalQty, subtotal, restaurantName } = useCart();

  if (totalQty === 0) return null;

  return (
    <div className="cart-bar">
      <Link to="/cart" className="cart-bar__btn">
        <span className="cart-bar__qty">{totalQty}</span>
        <span className="cart-bar__label">Корзина · {restaurantName}</span>
        <span className="cart-bar__total">{formatPrice(subtotal)}</span>
      </Link>
    </div>
  );
}
