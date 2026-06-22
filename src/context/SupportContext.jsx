import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const SupportContext = createContext(null);
const STORAGE_KEY = 'market_support_tickets';

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveAll(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function SupportProvider({ children }) {
  const { user } = useAuth();
  const [version, setVersion] = useState(0);

  const tickets = useMemo(() => {
    if (!user?.email) return [];
    const all = readAll();
    return Array.isArray(all[user.email]) ? all[user.email] : [];
  }, [user?.email, version]);

  const addTicket = useCallback(
    async (ticket) => {
      if (!user?.email) return { ok: false, error: 'Войдите в аккаунт' };

      const entry = {
        id: Math.random().toString(36).slice(2, 10).toUpperCase(),
        topic: ticket.topic,
        message: ticket.message.trim(),
        orderId: ticket.orderId?.trim() || null,
        email: user.email,
        name: user.name || '',
        status: 'sent',
        createdAt: new Date().toISOString(),
      };

      const all = readAll();
      const existing = Array.isArray(all[user.email]) ? all[user.email] : [];
      all[user.email] = [entry, ...existing].slice(0, 30);
      saveAll(all);
      setVersion((v) => v + 1);

      return { ok: true, ticket: entry };
    },
    [user]
  );

  const value = useMemo(
    () => ({
      tickets,
      addTicket,
      supportEmail: 'support@market.ru',
    }),
    [tickets, addTicket]
  );

  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
}

export function useSupport() {
  const ctx = useContext(SupportContext);
  if (!ctx) throw new Error('useSupport must be used within SupportProvider');
  return ctx;
}
