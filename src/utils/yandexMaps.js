const YANDEX_SCRIPT_ID = 'yandex-maps-script';
const YANDEX_SCRIPT_SRC = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';

export function loadYandexMaps() {
  return new Promise((resolve, reject) => {
    if (window.ymaps) {
      resolve(window.ymaps);
      return;
    }

    const existing = document.getElementById(YANDEX_SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.ymaps), { once: true });
      existing.addEventListener('error', () => reject(new Error('Не удалось загрузить Yandex Maps')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = YANDEX_SCRIPT_ID;
    script.src = YANDEX_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(window.ymaps);
    script.onerror = () => reject(new Error('Не удалось загрузить Yandex Maps'));
    document.body.appendChild(script);
  });
}

export function createRestaurantPlacemark(ymaps, restaurant, { highlighted = false } = {}) {
  const rating = restaurant.rating ? `★ ${restaurant.rating}` : '';
  const body = [
    restaurant.pickupAddress || '',
    rating,
    restaurant.deliveryTime ? `Доставка ${restaurant.deliveryTime} мин` : '',
  ]
    .filter(Boolean)
    .join('<br/>');

  return new ymaps.Placemark(
    [restaurant.lat, restaurant.lon],
    {
      balloonContentHeader: `<strong>${restaurant.name}</strong>`,
      balloonContentBody: body,
      hintContent: restaurant.name,
    },
    {
      preset: highlighted ? 'islands#redFoodIcon' : 'islands#orangeFoodIcon',
    }
  );
}

export function createDeliveryPlacemark(ymaps, point) {
  return new ymaps.Placemark(
    [point.lat, point.lon],
    {
      balloonContentHeader: 'Точка доставки',
      balloonContentBody: point.address || 'Выбранный адрес',
      hintContent: 'Ваш адрес',
    },
    { preset: 'islands#greenDotIcon', draggable: false }
  );
}

export function fitMapToPoints(map, points, padding = 40) {
  if (!points.length) return;
  if (points.length === 1) {
    map.setCenter(points[0], 15);
    return;
  }
  const bounds = points.reduce(
    (acc, [lat, lon]) => [
      [Math.min(acc[0][0], lat), Math.min(acc[0][1], lon)],
      [Math.max(acc[1][0], lat), Math.max(acc[1][1], lon)],
    ],
    [
      [points[0][0], points[0][1]],
      [points[0][0], points[0][1]],
    ]
  );
  map.setBounds(bounds, { checkZoomRange: true, zoomMargin: padding });
}
