import { createContext, useContext, useMemo, useState } from 'react';
import { hashPassword } from '../utils/passwordHash.js';

const SESSION_KEY = 'market_session_v2';
const USERS_KEY = 'market_users_v2';

const AuthContext = createContext(null);

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveSession(user) {
  const session = {
    email: user.email,
    name: user.name,
    phone: user.phone,
    city: user.city,
    orders: user.orders ?? [],
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function publicUser(record) {
  return {
    email: record.email,
    name: record.name,
    phone: record.phone,
    city: record.city,
    orders: record.orders ?? [],
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readSession());

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),

      async register(payload) {
        const email = payload.email.trim().toLowerCase();
        const users = readUsers();

        if (users[email]) {
          return { ok: false, error: 'Пользователь с таким email уже зарегистрирован' };
        }

        const passwordHash = await hashPassword(payload.password);
        const record = {
          email,
          name: payload.name.trim(),
          phone: payload.phone.trim(),
          city: payload.city.trim(),
          orders: [],
          passwordHash,
        };

        users[email] = record;
        saveUsers(users);

        const sessionUser = publicUser(record);
        saveSession(sessionUser);
        setUser(sessionUser);
        return { ok: true };
      },

      async login(email, password) {
        const normalized = email.trim().toLowerCase();
        const users = readUsers();
        const record = users[normalized];

        if (!record) {
          return { ok: false, error: 'Неверный email или пароль' };
        }

        const passwordHash = await hashPassword(password);
        if (record.passwordHash !== passwordHash) {
          return { ok: false, error: 'Неверный email или пароль' };
        }

        const sessionUser = publicUser(record);
        saveSession(sessionUser);
        setUser(sessionUser);
        return { ok: true };
      },

      logout() {
        localStorage.removeItem(SESSION_KEY);
        setUser(null);
      },

      async updateProfile(patch) {
        if (!user) return { ok: false, error: 'Не авторизован' };

        const users = readUsers();
        const current = users[user.email];
        if (!current) return { ok: false, error: 'Пользователь не найден' };

        const nextEmail = (patch.email ?? user.email).trim().toLowerCase();
        if (nextEmail !== user.email && users[nextEmail]) {
          return { ok: false, error: 'Этот email уже занят' };
        }

        const updated = {
          ...current,
          name: (patch.name ?? current.name).trim(),
          phone: (patch.phone ?? current.phone).trim(),
          city: (patch.city ?? current.city).trim(),
          email: nextEmail,
        };

        if (nextEmail !== user.email) {
          delete users[user.email];
        }
        users[nextEmail] = updated;
        saveUsers(users);

        const sessionUser = publicUser(updated);
        saveSession(sessionUser);
        setUser(sessionUser);
        return { ok: true };
      },

      async changePassword(currentPassword, newPassword) {
        if (!user) return { ok: false, error: 'Не авторизован' };

        const users = readUsers();
        const record = users[user.email];
        if (!record) return { ok: false, error: 'Пользователь не найден' };

        const currentHash = await hashPassword(currentPassword);
        if (record.passwordHash !== currentHash) {
          return { ok: false, error: 'Неверный текущий пароль' };
        }

        record.passwordHash = await hashPassword(newPassword);
        users[user.email] = record;
        saveUsers(users);
        return { ok: true };
      },

      async addOrder(order) {
        if (!user) return { ok: false, error: 'Не авторизован' };

        const users = readUsers();
        const record = users[user.email];
        if (!record) return { ok: false, error: 'Пользователь не найден' };

        const nextOrder = {
          id: order.id,
          restaurantId: order.restaurantId ?? null,
          restaurantName: order.restaurantName,
          orderType: order.orderType ?? 'delivery',
          pickupAddress: order.pickupAddress ?? null,
          subtotal: Number(order.subtotal) || Number(order.total) || 0,
          deliveryFee: Number(order.deliveryFee) || 0,
          promoCode: order.promoCode ?? null,
          promoTitle: order.promoTitle ?? null,
          promoDiscount: Number(order.promoDiscount) || 0,
          total: Number(order.total) || 0,
          payment: order.payment,
          address: order.address,
          comment: order.comment ?? '',
          status: 'created',
          eta: order.eta,
          createdAt: new Date().toISOString(),
          items: Array.isArray(order.items) ? order.items : [],
        };

        const existing = Array.isArray(record.orders) ? record.orders : [];
        record.orders = [nextOrder, ...existing].slice(0, 20);
        users[user.email] = record;
        saveUsers(users);

        const sessionUser = publicUser(record);
        saveSession(sessionUser);
        setUser(sessionUser);
        return { ok: true };
      },
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export async function seedDemoUser() {
  const users = readUsers();
  if (users['demo@market.ru']) return;

  const passwordHash = await hashPassword('Demo1234');
  users['demo@market.ru'] = {
    email: 'demo@market.ru',
    name: 'Демо Пользователь',
    phone: '+7 (999) 000-00-00',
    city: 'Москва',
    orders: [],
    passwordHash,
  };
  saveUsers(users);
}
