import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { Suspense, useEffect } from 'react';
import { BarChart3, BookOpen, CookingPot, RotateCcw, ShoppingBag, Users, Utensils } from 'lucide-react';
import { useStore } from '../state/store.jsx';
import { Logo } from './art.jsx';
import { Spinner } from './ui/index.jsx';

const NAV = [
  { to: '/meals', label: 'Meals', icon: Utensils },
  { to: '/tiffin', label: 'Tiffin', icon: CookingPot },
  { to: '/split', label: 'Split', icon: Users },
  { to: '/study', label: 'Study', icon: BookOpen },
];

function CartBadge({ count }) {
  if (!count) return null;
  return (
    <span key={count} className="bump absolute -right-1.5 -top-2 grid h-6 min-w-6 place-items-center rounded-full border-2 border-ink bg-orange px-1 text-xs font-extrabold text-ink tabular">
      {count}
    </span>
  );
}

export default function Layout() {
  const { cartCount, state, resetDemo } = useStore();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const pill = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-full border-[2.5px] px-4 py-2 font-display text-[0.98rem] font-bold transition ${isActive ? 'border-ink bg-yellow shadow-[0_3px_0_#1e1b3a] -translate-y-0.5' : 'border-transparent hover:border-ink hover:bg-white'}`;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-yellow focus:px-4 focus:py-2 focus:font-bold">Skip to content</a>

      <div className="bg-ink px-4 py-1.5 text-center text-[0.78rem] font-bold text-yellow">
        Concept demo for Swiggy. Mock data, fake payments.
      </div>

      <header className="sticky top-0 z-30 border-b-[2.5px] border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label="POCKET home"><Logo /></Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={pill}>
                <n.icon size={19} strokeWidth={2.6} aria-hidden="true" />
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <NavLink to="/admin" className="hidden h-11 w-11 place-items-center rounded-full border-[2.5px] border-transparent hover:border-ink hover:bg-white md:grid" aria-label="Business insights" title="Business insights">
              <BarChart3 size={21} strokeWidth={2.6} />
            </NavLink>
            <Link to="/cart" className="btn btn-dark btn-sm relative" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={19} strokeWidth={2.6} aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              <CartBadge count={cartCount} />
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Suspense fallback={<Spinner label="Loading" />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="border-t-[2.5px] border-ink bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pb-28 pt-6 md:pb-6">
          <div>
            <p className="font-display text-xl font-extrabold">POCKET: more food, less budget stress.</p>
            <p className="mt-1 max-w-xl text-sm text-lav">
              Made for the Food for Thought Challenge 2.0 by Palak Chandak, Palak Nagar and Rahee Bhoomkar. A concept, not a Swiggy product. No real orders or payments.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin" className="btn btn-light btn-sm" ><BarChart3 size={18} strokeWidth={2.6} aria-hidden="true" />Insights</Link>
            <button
              type="button"
              className="btn btn-yellow btn-sm"
              onClick={() => {
                if (window.confirm('Clear all demo data on this device (profile, cart, orders, subscriptions, group)?')) resetDemo();
              }}
            >
              <RotateCcw size={18} strokeWidth={2.6} aria-hidden="true" />
              Reset demo{state.orders.length > 0 ? ` (${state.orders.length})` : ''}
            </button>
          </div>
        </div>
      </footer>

      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-[26px] border-[2.5px] border-ink bg-white p-1.5 shadow-[0_5px_0_#1e1b3a] md:hidden" aria-label="Main mobile">
        {[...NAV, { to: '/cart', label: 'Cart', icon: ShoppingBag, count: cartCount }].map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) => `relative flex flex-col items-center gap-0.5 rounded-[20px] py-1.5 font-display text-[0.72rem] font-bold ${isActive ? 'bg-yellow' : ''}`}
          >
            <n.icon size={22} strokeWidth={2.6} aria-hidden="true" />
            {n.label}
            {n.count > 0 && <span key={n.count} className="bump absolute right-3 top-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-ink bg-orange px-1 text-[0.65rem] font-extrabold">{n.count}</span>}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
