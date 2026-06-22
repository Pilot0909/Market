import { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const key = `${action.restaurantId}:${action.item.id}`;
      const existing = state.items[key];
      return {
        ...state,
        restaurantId: action.restaurantId,
        restaurantName: action.restaurantName,
        items: {
          ...state.items,
          [key]: {
            item: action.item,
            qty: (existing?.qty ?? 0) + (action.qty ?? 1),
          },
        },
      };
    }
    case 'SET_QTY': {
      const { key, qty } = action;
      if (qty <= 0) {
        const { [key]: _, ...rest } = state.items;
        const next = { ...state, items: rest };
        if (Object.keys(rest).length === 0) {
          return { restaurantId: null, restaurantName: null, items: {} };
        }
        return next;
      }
      return {
        ...state,
        items: { ...state.items, [key]: { ...state.items[key], qty } },
      };
    }
    case 'CLEAR':
      return { restaurantId: null, restaurantName: null, items: {} };
    case 'REPLACE_ORDER': {
      return {
        restaurantId: action.restaurantId,
        restaurantName: action.restaurantName,
        items: action.items,
      };
    }
    default:
      return state;
  }
}

const initialState = { restaurantId: null, restaurantName: null, items: {} };

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const value = useMemo(() => {
    const entries = Object.entries(state.items);
    const totalQty = entries.reduce((s, [, v]) => s + v.qty, 0);
    const subtotal = entries.reduce((s, [, v]) => s + v.item.price * v.qty, 0);

    return {
      ...state,
      entries,
      totalQty,
      subtotal,
      addItem(restaurantId, restaurantName, item, qty = 1) {
        if (state.restaurantId && state.restaurantId !== restaurantId) {
          const ok = window.confirm(
            'В корзине блюда из другого ресторана. Очистить корзину и добавить новое?'
          );
          if (!ok) return false;
          dispatch({ type: 'CLEAR' });
        }
        dispatch({ type: 'ADD', restaurantId, restaurantName, item, qty });
        return true;
      },
      setQty(key, qty) {
        dispatch({ type: 'SET_QTY', key, qty });
      },
      clear() {
        dispatch({ type: 'CLEAR' });
      },
      replaceWithOrder(order) {
        if (!order?.items?.length) return false;
        if (state.totalQty > 0) {
          const ok = window.confirm('Текущая корзина будет очищена. Повторить этот заказ?');
          if (!ok) return false;
        }

        const restaurantId = order.restaurantId || `history:${order.id}`;
        const items = {};
        order.items.forEach((line, index) => {
          const id = line.id || `line-${index}`;
          const key = `${restaurantId}:${id}`;
          items[key] = {
            item: {
              id,
              name: line.name,
              price: Number(line.price) || 0,
              image:
                line.image ||
                'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
            },
            qty: Number(line.qty) > 0 ? Number(line.qty) : 1,
          };
        });

        dispatch({
          type: 'REPLACE_ORDER',
          restaurantId,
          restaurantName: order.restaurantName || 'Повтор заказа',
          items,
        });
        return true;
      },
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
