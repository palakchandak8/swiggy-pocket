import { createContext, useContext, useEffect, useReducer, useMemo } from 'react';

const KEY = 'pocket.demo.v1';

const initial = {
  profile: { name: '', college: '', diet: 'any', budget: 120, mealsPerDay: 2, onboarded: false },
  cart: [], // { kind: 'meal' | 'study', refId, qty }
  orders: [], // every simulated order, newest first
  subscriptions: [],
  group: null, // the SplitBite group in progress
  search: null, // last AI Meals search: { input, result }
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw);
    return { ...initial, ...parsed, profile: { ...initial.profile, ...(parsed.profile || {}) } };
  } catch {
    return initial;
  }
}

const lineKey = (l) => `${l.kind}:${l.refId}`;

function reducer(state, action) {
  switch (action.type) {
    case 'profile':
      return { ...state, profile: { ...state.profile, ...action.value } };
    case 'cart/add': {
      const existing = state.cart.find((l) => lineKey(l) === lineKey(action.line));
      const qty = Math.min(10, (existing ? existing.qty : 0) + (action.line.qty || 1));
      const cart = existing
        ? state.cart.map((l) => (lineKey(l) === lineKey(action.line) ? { ...l, qty } : l))
        : [...state.cart, { kind: action.line.kind, refId: action.line.refId, qty }];
      return { ...state, cart };
    }
    case 'cart/qty':
      return {
        ...state,
        cart: state.cart
          .map((l) => (lineKey(l) === action.key ? { ...l, qty: Math.max(0, Math.min(10, action.qty)) } : l))
          .filter((l) => l.qty > 0),
      };
    case 'cart/clear':
      return { ...state, cart: [] };
    case 'order/add':
      return { ...state, orders: [action.order, ...state.orders] };
    case 'sub/add':
      return { ...state, subscriptions: [action.sub, ...state.subscriptions] };
    case 'sub/update':
      return { ...state, subscriptions: state.subscriptions.map((s) => (s.id === action.sub.id ? action.sub : s)) };
    case 'group/set':
      return { ...state, group: action.group };
    case 'search/set':
      return { ...state, search: action.search };
    case 'reset':
      return initial;
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable, the demo still works for this session */
    }
  }, [state]);

  const value = useMemo(
    () => ({
      state,
      cartCount: state.cart.reduce((a, l) => a + l.qty, 0),
      setProfile: (value) => dispatch({ type: 'profile', value }),
      addToCart: (line) => dispatch({ type: 'cart/add', line }),
      setQty: (key, qty) => dispatch({ type: 'cart/qty', key, qty }),
      clearCart: () => dispatch({ type: 'cart/clear' }),
      addOrder: (order) => dispatch({ type: 'order/add', order }),
      addSubscription: (sub) => dispatch({ type: 'sub/add', sub }),
      updateSubscription: (sub) => dispatch({ type: 'sub/update', sub }),
      setGroup: (group) => dispatch({ type: 'group/set', group }),
      setSearch: (search) => dispatch({ type: 'search/set', search }),
      resetDemo: () => dispatch({ type: 'reset' }),
    }),
    [state]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}

export const cartLineKey = lineKey;
