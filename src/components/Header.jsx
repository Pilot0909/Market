import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDelivery } from '../context/DeliveryContext.jsx';
import DeliveryMapModal from './DeliveryMapModal.jsx';

export default function Header() {
  const { totalQty } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { point, history, selectFromHistory, clearHistory } = useDelivery();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [mapOpen, setMapOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const details = [point.house && `д. ${point.house}`, point.entrance && `под. ${point.entrance}`, point.apartment && `кв. ${point.apartment}`]
    .filter(Boolean)
    .join(', ');

  useEffect(() => {
    setHistoryOpen(false);
  }, [location.pathname]);

  return (
    <header className="header">
      <div className="header__inner container">
        <Link to="/" className="header__logo">
          <span className="header__logo-icon">M</span>
          <span className="header__logo-text">Market</span>
        </Link>

        {isHome && (
          <div className="header__address-wrap">
            <button
              type="button"
              className="header__address"
              aria-label="Адрес доставки"
              onClick={() => setHistoryOpen((v) => !v)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"
                  fill="currentColor"
                />
              </svg>
              <span>
                <small>Доставка</small>
                <strong>{details ? `${point.address}, ${details}` : point.address}</strong>
              </span>
              <svg className="header__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden>
                <path d="M8 10l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            </button>
            {historyOpen && (
              <div className="header__address-history">
                {history.length > 0 && (
                  <div className="header__address-actions">
                    <button
                      type="button"
                      className="header__address-clear"
                      onClick={() => {
                        clearHistory();
                        setHistoryOpen(false);
                      }}
                    >
                      Очистить историю
                    </button>
                  </div>
                )}
                {history.length === 0 ? (
                  <p className="header__address-empty">История адресов пока пуста</p>
                ) : (
                  history.map((item, index) => (
                    <button
                      key={`${item.display}-${index}`}
                      type="button"
                      className="header__address-item"
                      onClick={() => {
                        selectFromHistory(item);
                        setHistoryOpen(false);
                      }}
                    >
                      {item.display}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        <nav className="header__nav">
          <button
            type="button"
            className="header__map-btn"
            aria-label="Открыть карту доставки"
            onClick={() => {
              setHistoryOpen(false);
              setMapOpen(true);
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.6a2.6 2.6 0 110-5.2 2.6 2.6 0 010 5.2z"
                fill="currentColor"
              />
            </svg>
          </button>
          <Link to="/support" className="header__support" title="Поддержка по e-mail">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M22 6l-10 7L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="header__support-text">Помощь</span>
          </Link>
          {isAuthenticated ? (
            <Link to="/profile" className="header__profile">
              <span className="header__profile-avatar">{(user?.name?.[0] || 'U').toUpperCase()}</span>
              <span className="header__profile-name">{user?.name}</span>
            </Link>
          ) : (
            <Link to="/login" className="header__login">
              Войти
            </Link>
          )}
          <Link to="/cart" className="header__cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M6 6h15l-1.5 9h-12L6 6zm0 0L5 3H2M9 20a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {totalQty > 0 && <span className="header__badge">{totalQty}</span>}
            <span className="sr-only">Корзина</span>
          </Link>
        </nav>
      </div>
      <DeliveryMapModal open={mapOpen} onClose={() => setMapOpen(false)} />
    </header>
  );
}
