import { Component, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Home, RotateCw } from 'lucide-react';
import Layout from './components/Layout.jsx';
import Landing from './pages/Landing.jsx';
import { Button, EmptyState, Section } from './components/ui/index.jsx';
import { Rider, Tiffin } from './components/art.jsx';
import { usePageTitle } from './lib/hooks.js';

const Meals = lazy(() => import('./pages/Meals.jsx'));
const Results = lazy(() => import('./pages/Results.jsx'));
const Tiffin_ = lazy(() => import('./pages/Tiffin.jsx'));
const SplitBite = lazy(() => import('./pages/SplitBite.jsx'));
const StudyFuel = lazy(() => import('./pages/StudyFuel.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Confirmation = lazy(() => import('./pages/Confirmation.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));

function NotFound() {
  usePageTitle('Wrong turn');
  return (
    <Section className="py-14">
      <EmptyState art={<Rider parked className="w-full" />} title="Wrong turn. That page doesn't exist.">
        <Button to="/" icon={Home}>Back home</Button>
      </EmptyState>
    </Section>
  );
}

class Boundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Section className="py-14">
        <EmptyState art={<Tiffin mood="sad" />} title="Something spilled.">
          <Button icon={RotateCw} onClick={() => window.location.reload()}>Reload</Button>
          <Button to="/" variant="light" icon={Home}>Home</Button>
        </EmptyState>
      </Section>
    );
  }
}

export default function App() {
  return (
    <Boundary>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="meals" element={<Meals />} />
          <Route path="meals/results" element={<Results />} />
          <Route path="tiffin" element={<Tiffin_ />} />
          <Route path="split" element={<SplitBite />} />
          <Route path="study" element={<StudyFuel />} />
          <Route path="cart" element={<Cart />} />
          <Route path="confirmation/:id" element={<Confirmation />} />
          <Route path="admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Boundary>
  );
}
