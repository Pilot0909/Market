import { useMemo, useState } from 'react';
import { categories, restaurants } from '../data/restaurants.js';
import { useDelivery } from '../context/DeliveryContext.jsx';
import CategoryFilter from '../components/CategoryFilter.jsx';
import RestaurantCard from '../components/RestaurantCard.jsx';
import RestaurantMap from '../components/RestaurantMap.jsx';

export default function Home() {
  const { point } = useDelivery();
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = restaurants;
    if (category !== 'all') {
      list = list.filter((r) => r.category === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q)) ||
          r.menu.some(
            (item) =>
              item.name.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q)
          )
      );
    }
    return list;
  }, [category, search]);

  return (
    <div className="page home">
      <section className="hero">
        <div className="container">
          <h1 className="hero__title">Еда с доставкой за 30 минут</h1>
          <p className="hero__subtitle">Пицца, суши, бургеры и ещё 1000+ ресторанов рядом с вами</p>
          <div className="search">
            <svg className="search__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden>
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" />
            </svg>
            <input
              type="search"
              className="search__input"
              placeholder="Ресторан или блюдо"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="container home-map-section">
        <h2 className="section-title">Кафе и рестораны на карте</h2>
        <p className="home-map-section__hint">
          Нажмите на метку, чтобы увидеть адрес. Зелёная точка — ваш адрес доставки.
        </p>
        <RestaurantMap restaurants={restaurants} deliveryPoint={point} height={380} />
      </div>

      <div className="container">
        <CategoryFilter categories={categories} active={category} onChange={setCategory} />

        <h2 className="section-title">
          {category === 'all' ? 'Популярное рядом' : categories.find((c) => c.id === category)?.name}
          <span className="section-title__count">{filtered.length}</span>
        </h2>

        {filtered.length === 0 ? (
          <p className="empty-state">Ничего не найдено. Попробуйте другой запрос.</p>
        ) : (
          <div className="restaurant-grid">
            {filtered.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
