import { useRef } from 'react';
import { useDelivery } from '../context/DeliveryContext.jsx';

export default function DeliveryMapPicker() {
  const mapRef = useRef(null);
  const { point, setPointByPercent } = useDelivery();

  function handleSelect(e) {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointByPercent(x, y);
  }

  return (
    <section className="delivery-map">
      <div className="delivery-map__header">
        <h2 className="section-title">Точка доставки</h2>
        <p className="delivery-map__hint">Кликните на карте, чтобы указать место доставки</p>
      </div>
      <div
        ref={mapRef}
        className="delivery-map__canvas"
        role="button"
        tabIndex={0}
        onClick={handleSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const rect = mapRef.current?.getBoundingClientRect();
            if (!rect) return;
            setPointByPercent(50, 50);
          }
        }}
        aria-label="Карта для выбора точки доставки"
      >
        <div className="delivery-map__grid" />
        <div className="delivery-map__marker" style={{ left: `${point.x}%`, top: `${point.y}%` }} />
      </div>
      <p className="delivery-map__address">{point.address}</p>
    </section>
  );
}
