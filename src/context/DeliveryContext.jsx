import { createContext, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'market_delivery_point_v1';
const HISTORY_KEY = 'market_delivery_history_v1';
const DeliveryContext = createContext(null);

function readStoredPoint() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    const base = parsed || {
      lat: 55.751244,
      lon: 37.618423,
      address: 'ул. Тверская, 12',
    };
    return {
      lat: Number(base.lat),
      lon: Number(base.lon),
      address: base.address || 'Точка на карте',
      house: base.house || '',
      entrance: base.entrance || '',
      apartment: base.apartment || '',
    };
  } catch {
    return {
      lat: 55.751244,
      lon: 37.618423,
      address: 'ул. Тверская, 12',
      house: '',
      entrance: '',
      apartment: '',
    };
  }
}

function readStoredHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function serializeAddress(point) {
  const details = [
    point.house ? `д. ${point.house}` : '',
    point.entrance ? `под. ${point.entrance}` : '',
    point.apartment ? `кв. ${point.apartment}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  return details ? `${point.address}, ${details}` : point.address;
}

export function DeliveryProvider({ children }) {
  const [point, setPoint] = useState(() => readStoredPoint());
  const [history, setHistory] = useState(() => readStoredHistory());

  const value = useMemo(
    () => ({
      point,
      setDeliveryPoint(nextPoint) {
        const next = {
          lat: Number(nextPoint.lat),
          lon: Number(nextPoint.lon),
          address: nextPoint.address || 'Точка на карте',
          house: nextPoint.house ?? point.house ?? '',
          entrance: nextPoint.entrance ?? point.entrance ?? '',
          apartment: nextPoint.apartment ?? point.apartment ?? '',
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setPoint(next);

        const display = serializeAddress(next);
        const entry = { ...next, display };
        const nextHistory = [entry, ...history.filter((h) => h.display !== display)].slice(0, 8);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
        setHistory(nextHistory);
      },
      selectFromHistory(entry) {
        const next = {
          lat: Number(entry.lat),
          lon: Number(entry.lon),
          address: entry.address || 'Точка на карте',
          house: entry.house || '',
          entrance: entry.entrance || '',
          apartment: entry.apartment || '',
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setPoint(next);
      },
      clearHistory() {
        localStorage.removeItem(HISTORY_KEY);
        setHistory([]);
      },
      history,
    }),
    [point, history]
  );

  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>;
}

export function useDelivery() {
  const ctx = useContext(DeliveryContext);
  if (!ctx) throw new Error('useDelivery must be used within DeliveryProvider');
  return ctx;
}
