import { useEffect, useRef, useState } from 'react';
import {
  loadYandexMaps,
  createRestaurantPlacemark,
  createDeliveryPlacemark,
  fitMapToPoints,
} from '../utils/yandexMaps.js';

export default function RestaurantMap({
  restaurants = [],
  highlightId = null,
  deliveryPoint = null,
  height = 320,
  className = '',
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  const validRestaurants = restaurants.filter(
    (r) => Number.isFinite(r.lat) && Number.isFinite(r.lon)
  );
  const restaurantsKey = validRestaurants.map((r) => `${r.id}:${r.lat}:${r.lon}`).join('|');
  const deliveryKey = deliveryPoint ? `${deliveryPoint.lat}:${deliveryPoint.lon}` : '';

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!mapRef.current || validRestaurants.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setLoadError('');
        const ymaps = await loadYandexMaps();
        await new Promise((resolve) => ymaps.ready(resolve));
        if (cancelled || !mapRef.current) return;

        const centerRestaurant =
          validRestaurants.find((r) => r.id === highlightId) || validRestaurants[0];

        const map = new ymaps.Map(mapRef.current, {
          center: [centerRestaurant.lat, centerRestaurant.lon],
          zoom: highlightId ? 15 : 12,
          controls: ['zoomControl'],
        });

        const collection = new ymaps.GeoObjectCollection();

        validRestaurants.forEach((restaurant) => {
          collection.add(
            createRestaurantPlacemark(ymaps, restaurant, {
              highlighted: restaurant.id === highlightId,
            })
          );
        });

        if (deliveryPoint?.lat && deliveryPoint?.lon) {
          collection.add(createDeliveryPlacemark(ymaps, deliveryPoint));
        }

        map.geoObjects.add(collection);

        const points = validRestaurants.map((r) => [r.lat, r.lon]);
        if (deliveryPoint?.lat && deliveryPoint?.lon) {
          points.push([deliveryPoint.lat, deliveryPoint.lon]);
        }
        fitMapToPoints(map, points);
        setTimeout(() => map.container.fitToViewport(), 0);

        mapInstanceRef.current = map;
      } catch (error) {
        setLoadError(error.message || 'Не удалось загрузить карту');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
    };
  }, [restaurantsKey, highlightId, deliveryKey, reloadTick]);

  if (!validRestaurants.length) {
    return null;
  }

  return (
    <div className={`restaurant-map ${className}`.trim()}>
      {loadError ? (
        <div className="restaurant-map__error">
          <p>{loadError}</p>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              setLoadError('');
              setReloadTick((v) => v + 1);
            }}
          >
            Повторить
          </button>
        </div>
      ) : (
        <div className="restaurant-map__wrap" style={{ height }}>
          {isLoading && <div className="restaurant-map__loading">Загружаем карту...</div>}
          <div className="restaurant-map__canvas" ref={mapRef} />
        </div>
      )}
      <div className="restaurant-map__legend">
        <span className="restaurant-map__legend-item restaurant-map__legend-item--cafe">
          Кафе и рестораны
        </span>
        {deliveryPoint && (
          <span className="restaurant-map__legend-item restaurant-map__legend-item--delivery">
            Ваш адрес доставки
          </span>
        )}
      </div>
    </div>
  );
}
