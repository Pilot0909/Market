import { Link } from 'react-router-dom';
import { formatPrice } from '../data/restaurants.js';

export default function RestaurantCard({ restaurant }) {
  const { id, name, image, rating, reviews, deliveryTime, deliveryFee, tags, promo } = restaurant;

  return (
    <Link to={`/restaurant/${id}`} className="restaurant-card">
      <div className="restaurant-card__image-wrap">
        <img src={image} alt={name} className="restaurant-card__image" loading="lazy" />
        {promo && <span className="restaurant-card__promo">{promo}</span>}
      </div>
      <div className="restaurant-card__body">
        <h3 className="restaurant-card__name">{name}</h3>
        <p className="restaurant-card__meta">
          <span className="restaurant-card__rating">★ {rating}</span>
          <span>({reviews})</span>
          <span className="dot">·</span>
          <span>{deliveryTime} мин</span>
        </p>
        <p className="restaurant-card__tags">{tags.join(' · ')}</p>
        <p className="restaurant-card__delivery">
          {deliveryFee === 0 ? (
            <span className="text-green">Бесплатная доставка</span>
          ) : (
            <>Доставка {formatPrice(deliveryFee)}</>
          )}
        </p>
      </div>
    </Link>
  );
}
