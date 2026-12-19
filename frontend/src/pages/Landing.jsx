import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Drumstick, Leaf, Receipt, Utensils, Users, Wallet } from 'lucide-react';
import { Button, Choice } from '../components/ui/index.jsx';
import { RoadScene, Thali, Tiffin, Friends, BookCup, Rider, Hostel } from '../components/art.jsx';
import BudgetNote from '../components/BudgetNote.jsx';
import { useStore } from '../state/store.jsx';
import { usePageTitle } from '../lib/hooks.js';

const WAYS = [
  { to: '/meals', title: 'Meals', line: 'Three picks under your budget', bg: '#CFC6FF', art: <Thali className="h-28" /> },
  { to: '/tiffin', title: 'Tiffin', line: 'Weekly plans, pause anytime', bg: '#FFD43B', art: <Tiffin className="h-28" mood="happy" /> },
  { to: '/split', title: 'SplitBite', line: 'One order, separate bills', bg: '#FFC9D6', art: <Friends className="h-28" /> },
  { to: '/study', title: 'StudyFuel', line: 'Fuel for exam nights', bg: '#8DE6DA', art: <BookCup className="h-28" /> },
];

const STEPS = [
  { title: 'Set your budget', art: <BudgetNote amount={120} className="scale-[0.8]" />, bg: '#E6E0FF' },
  { title: 'Pick a meal that fits', art: <Thali className="mx-auto h-32" />, bg: '#FFE9A8' },
  { title: 'Rider brings it', art: <div className="mx-auto flex w-56 items-end gap-1"><Rider parked className="w-36" /><Hostel className="w-16" /></div>, bg: '#BFF1EA' },
];

const WHY = [
  { icon: Receipt, text: 'The real total shows up last' },
  { icon: Wallet, text: 'Pocket money is small and uneven' },
  { icon: Users, text: 'Group orders mean chasing friends' },
];

export default function Landing() {
  usePageTitle('');
  const { state, setProfile } = useStore();
  const navigate = useNavigate();
  const [budget, setBudget] = useState(state.profile.budget || 120);
  const [diet, setDiet] = useState(state.profile.diet || 'any');

  function go(e) {
    e.preventDefault();
    setProfile({ budget: Number(budget), diet, onboarded: true });
    navigate('/meals');
  }

  return (
    <>
      <section className="border-b-[2.5px] border-ink" style={{ background: 'linear-gradient(#E6E0FF, #F4F1FF)' }}>
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-10 pt-9 md:grid-cols-[1.1fr_1fr] md:items-center md:pt-14">
          <div>
            <h1 className="text-[3.3rem] leading-[0.95] sm:text-7xl md:text-[5.6rem]">
              More food.
              <br />
              Less budget stress.
            </h1>
            <p className="mt-5 text-xl font-bold md:text-2xl">Set what you can spend. We bring the meal.</p>
          </div>

          <form onSubmit={go} className="card -rotate-1 bg-white p-5 md:p-6" aria-label="Start with your budget">
            <BudgetNote amount={Number(budget)} />
            <label htmlFor="hero-budget" className="sr-only">Budget in rupees</label>
            <input
              id="hero-budget"
              type="range"
              className="budget mt-6"
              min={20}
              max={300}
              step={5}
              value={budget}
              style={{ '--pct': `${((budget - 20) / 280) * 100}%` }}
              onChange={(e) => setBudget(Number(e.target.value))}
              aria-valuetext={`${budget} rupees`}
            />
            <div className="mt-5">
              <Choice
                label="Food preference"
                value={diet}
                onChange={setDiet}
                options={[
                  { value: 'any', label: 'Any', icon: Utensils },
                  { value: 'veg', label: 'Veg', icon: Leaf },
                  { value: 'nonveg', label: 'Non-veg', icon: Drumstick },
                ]}
              />
            </div>
            <Button type="submit" icon={ArrowRight} block className="mt-6 !min-h-14 !text-xl">Find my meals</Button>
          </form>
        </div>
        <RoadScene tag={`₹${budget}`} height={280} />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16" aria-labelledby="how">
        <h2 id="how" className="mb-8 text-4xl md:text-5xl">Three taps to lunch</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card overflow-hidden">
              <div className="grid h-52 place-items-center overflow-hidden" style={{ background: s.bg }}>{s.art}</div>
              <div className="flex items-center gap-3 border-t-[2.5px] border-ink px-5 py-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-orange font-display text-lg font-extrabold" aria-hidden="true">{i + 1}</span>
                <h3 className="text-2xl">{s.title}</h3>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y-[2.5px] border-ink bg-white" aria-labelledby="ways">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <h2 id="ways" className="mb-8 text-4xl md:text-5xl">Eat your way</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WAYS.map((w) => (
              <Link key={w.to} to={w.to} className="card group block overflow-hidden transition hover:-translate-y-1 hover:shadow-[5px_9px_0_#1e1b3a]">
                <div className="grid h-40 place-items-center transition group-hover:scale-105" style={{ background: w.bg }}>{w.art}</div>
                <div className="flex items-center justify-between gap-2 border-t-[2.5px] border-ink px-4 py-3">
                  <div>
                    <h3 className="text-2xl">{w.title}</h3>
                    <p className="text-sm font-semibold text-muted">{w.line}</p>
                  </div>
                  <ArrowRight className="shrink-0 transition group-hover:translate-x-1" size={24} strokeWidth={3} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 md:py-16" aria-labelledby="why">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <h2 id="why" className="text-4xl md:text-5xl">Why students need it</h2>
          <span className="badge badge-warn">Team hypotheses, being tested</span>
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {WHY.map((w) => (
            <li key={w.text} className="flex items-center gap-4 rounded-[22px] border-[2.5px] border-ink bg-lav/50 p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[2.5px] border-ink bg-yellow" style={{ boxShadow: '3px 3px 0 #1e1b3a' }}>
                <w.icon size={28} strokeWidth={2.6} aria-hidden="true" />
              </span>
              <p className="font-display text-xl font-extrabold leading-tight">{w.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t-[2.5px] border-ink bg-orange">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-10">
          <h2 className="text-4xl md:text-6xl">Hungry? Start with ₹.</h2>
          <Button to="/meals" variant="dark" icon={ArrowRight} className="!min-h-14 !text-xl">Find my meals</Button>
        </div>
      </section>
    </>
  );
}
