import { Link, useLocation, useParams } from 'react-router-dom';
import { formatPrice } from '../data/restaurants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { generateReceiptPdf } from '../utils/receiptPdf.js';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const total = state?.total ?? 0;
  const restaurantName = state?.restaurantName ?? 'Ресторан';
  const eta = state?.eta ?? '30–40';
  const order = user?.orders?.find((o) => o.id === orderId);
  const isPickup = (order?.orderType ?? state?.orderType) === 'pickup';
  const pickupAddress = order?.pickupAddress ?? state?.pickupAddress ?? '';

  async function handleDownloadReceipt() {
    await generateReceiptPdf({
      orderId,
      order,
      total,
      restaurantName,
      isPickup,
    });
  }

  return (
    <div className="container page order-success">
      <div className="order-success__card">
        <div className="order-success__icon">✓</div>
        <h1>Заказ оформлен!</h1>
        <p className="order-success__id">№ {orderId}</p>
        {isPickup ? (
          <p>
            {restaurantName} готовит ваш заказ. Заберите его по адресу:{' '}
            <strong>{pickupAddress}</strong>. Готовность через <strong>{eta} мин</strong>.
          </p>
        ) : (
          <p>
            {restaurantName} готовит ваш заказ. Ожидаемое время доставки:{' '}
            <strong>{eta} мин</strong>
          </p>
        )}
        {total > 0 && <p className="order-success__total">Сумма: {formatPrice(total)}</p>}

        <p className="order-success__note">
          Детали заказа и историю можно посмотреть в профиле в разделе «История заказов».
        </p>

        <div className="order-success__actions">
          <button type="button" className="btn btn--secondary btn--block" onClick={handleDownloadReceipt}>
            Скачать чек PDF
          </button>
          <Link to={`/support?order=${orderId}`} className="btn btn--secondary btn--block">
            Написать в поддержку
          </Link>
          <Link to="/" className="btn btn--primary btn--block">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
