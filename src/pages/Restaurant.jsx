import { Link, useParams } from 'react-router-dom';
import { getRestaurant, formatPrice } from '../data/restaurants.js';
import MenuItem from '../components/MenuItem.jsx';
import CartBar from '../components/CartBar.jsx';
import RestaurantMap from '../components/RestaurantMap.jsx';

export default function Restaurant() {
  const { id } = useParams();
  const restaurant = getRestaurant(id);

  if (!restaurant) {
    return (
      <div className="container page">
        <p className="empty-state">Ресторан не найден.</p>
        <Link to="/" className="btn btn--primary">
          На главную
        </Link>
      </div>
    );
  }

  const popular = restaurant.menu.filter((m) => m.popular);
  const rest = restaurant.menu.filter((m) => !m.popular);

  return (
    <div className="page restaurant-page">
      <div className="restaurant-hero">
        <img src={restaurant.image} alt="" className="restaurant-hero__bg" />
        <div className="restaurant-hero__overlay" />
        <div className="container restaurant-hero__content">
          <Link to="/" className="back-link">
            ← Назад
          </Link>
          <h1>{restaurant.name}</h1>
          <p className="restaurant-hero__meta">
            <span>★ {restaurant.rating}</span>
            <span className="dot">·</span>
            <span>{restaurant.deliveryTime} мин</span>
            <span className="dot">·</span>
            <span>
              {restaurant.deliveryFee === 0
                ? 'Бесплатная доставка'
                : `Доставка ${formatPrice(restaurant.deliveryFee)}`}
            </span>
            <span className="dot">·</span>
            <span>Самовывоз {restaurant.pickupTime} мин</span>
          </p>
          {restaurant.pickupAddress && (
            <p className="restaurant-hero__pickup">Самовывоз: {restaurant.pickupAddress}</p>
          )}
          <p className="restaurant-hero__tags">{restaurant.tags.join(' · ')}</p>
          {restaurant.promo && (
            <span className="restaurant-hero__promo">{restaurant.promo}</span>
          )}
          <p className="restaurant-hero__min">Минимальный заказ {formatPrice(restaurant.minOrder)}</p>
        </div>
      </div>

      <div className="container restaurant-location">
        <h2 className="section-title">Расположение на карте</h2>
        <p className="restaurant-location__address">{restaurant.pickupAddress}</p>
        <RestaurantMap restaurants={[restaurant]} highlightId={restaurant.id} height={360} />
      </div>

      <div className="container menu-section">
        {popular.length > 0 && (
          <>
            <h2 className="menu-section__title">Популярное</h2>
            <div className="menu-list">
              {popular.map((item) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  restaurantId={restaurant.id}
                  restaurantName={restaurant.name}
                />
              ))}
            </div>
          </>
        )}

        {rest.length > 0 && (
          <>
            <h2 className="menu-section__title">Меню</h2>
            <div className="menu-list">
              {rest.map((item) => (
                <MenuItem
                  key={item.id}
                  item={item}
                  restaurantId={restaurant.id}
                  restaurantName={restaurant.name}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <CartBar />
    </div>
  );
}
