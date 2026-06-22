import { useEffect, useRef, useState } from 'react';
import { restaurants } from '../data/restaurants.js';
import { useDelivery } from '../context/DeliveryContext.jsx';
import {
  loadYandexMaps,
  createRestaurantPlacemark,
  createDeliveryPlacemark,
  fitMapToPoints,
} from '../utils/yandexMaps.js';

export default function DeliveryMapModal({ open, onClose }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const placemarkRef = useRef(null);
  const { point, setDeliveryPoint } = useDelivery();
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [draftPoint, setDraftPoint] = useState(point);
  const [draftDetails, setDraftDetails] = useState({
    house: point.house || '',
    entrance: point.entrance || '',
    apartment: point.apartment || '',
  });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (open) {
      setDraftPoint(point);
      setDraftDetails({
        house: point.house || '',
        entrance: point.entrance || '',
        apartment: point.apartment || '',
      });
      setLoadError('');
    }
  }, [open, point]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function initMap() {
      try {
        setIsLoading(true);
        const ymaps = await loadYandexMaps();
        await new Promise((resolve) => ymaps.ready(resolve));
        if (cancelled || !mapRef.current) return;

        const map = new ymaps.Map(mapRef.current, {
          center: [draftPoint.lat, draftPoint.lon],
          zoom: 12,
          controls: ['zoomControl', 'geolocationControl'],
        });

        const restaurantCollection = new ymaps.GeoObjectCollection();
        restaurants.forEach((restaurant) => {
          if (Number.isFinite(restaurant.lat) && Number.isFinite(restaurant.lon)) {
            restaurantCollection.add(createRestaurantPlacemark(ymaps, restaurant));
          }
        });
        map.geoObjects.add(restaurantCollection);

        const placemark = createDeliveryPlacemark(ymaps, draftPoint);
        map.geoObjects.add(placemark);

        const points = restaurants
          .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lon))
          .map((r) => [r.lat, r.lon]);
        points.push([draftPoint.lat, draftPoint.lon]);
        fitMapToPoints(map, points);
        setTimeout(() => map.container.fitToViewport(), 0);

        map.events.add('click', async (e) => {
          const coords = e.get('coords');
          const [lat, lon] = coords;
          placemark.geometry.setCoordinates(coords);

          let address = `Точка на карте (${lat.toFixed(5)}, ${lon.toFixed(5)})`;
          try {
            const result = await ymaps.geocode(coords);
            const first = result.geoObjects.get(0);
            if (first) {
              address = first.getAddressLine();
            }
          } catch {
            // keep coordinates fallback
          }

          setDraftPoint({ lat, lon, address });
        });

        mapInstanceRef.current = map;
        placemarkRef.current = placemark;
      } catch (error) {
        setLoadError(error.message || 'Не удалось загрузить карту');
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
      placemarkRef.current = null;
    };
  }, [open, reloadTick]);

  function handleConfirm() {
    setDeliveryPoint({
      ...draftPoint,
      house: draftDetails.house.trim(),
      entrance: draftDetails.entrance.trim(),
      apartment: draftDetails.apartment.trim(),
    });
    onClose();
  }

  if (!open) return null;

  return (
    <div className="map-modal" role="dialog" aria-modal="true" aria-label="Выбор точки доставки">
      <div className="map-modal__overlay" onClick={onClose} />
      <div className="map-modal__window">
        <div className="map-modal__head">
          <h3>Выберите точку доставки</h3>
          <button type="button" className="map-modal__close" onClick={onClose} aria-label="Закрыть окно карты">
            ×
          </button>
        </div>
        <p className="map-modal__address">{draftPoint.address}</p>
        <p className="map-modal__hint">Оранжевые метки — кафе и рестораны, зелёная — ваш адрес</p>
        {loadError ? (
          <div className="map-modal__error-wrap">
            <p className="map-modal__error">{loadError}</p>
            <p className="map-modal__error-help">
              Проверьте интернет/блокировщики и нажмите «Повторить».
            </p>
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
          <div className="map-modal__map-wrap">
            {isLoading && <div className="map-modal__loading">Загружаем карту...</div>}
            <div className="map-modal__map" ref={mapRef} />
          </div>
        )}
        <div className="map-modal__details">
          <label className="field">
            <span>Дом (необязательно)</span>
            <input
              type="text"
              placeholder="например, 12к1"
              value={draftDetails.house}
              onChange={(e) => setDraftDetails((p) => ({ ...p, house: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>Подъезд (необязательно)</span>
            <input
              type="text"
              placeholder="например, 3"
              value={draftDetails.entrance}
              onChange={(e) => setDraftDetails((p) => ({ ...p, entrance: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>Квартира (необязательно)</span>
            <input
              type="text"
              placeholder="например, 45"
              value={draftDetails.apartment}
              onChange={(e) => setDraftDetails((p) => ({ ...p, apartment: e.target.value }))}
            />
          </label>
        </div>
        <div className="map-modal__actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="button" className="btn btn--primary" onClick={handleConfirm}>
            Подтвердить адрес
          </button>
        </div>
      </div>
    </div>
  );
}
