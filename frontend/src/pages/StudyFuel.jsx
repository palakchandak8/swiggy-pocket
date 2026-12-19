import { useEffect, useState } from 'react';
import { Check, FolderKanban, Laptop, PencilRuler, ShoppingBag, Sparkles, Users } from 'lucide-react';
import { api } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { usePageTitle } from '../lib/hooks.js';
import { Badge, Button, Choice, EmptyState, ErrorList, Img, PageHead, Section, Spinner } from '../components/ui/index.jsx';
import { BookCup, Tiffin } from '../components/art.jsx';
import { useStore } from '../state/store.jsx';

const OCCASIONS = [
  { value: 'all', label: 'All', icon: Sparkles },
  { value: 'exam', label: 'Exam', icon: PencilRuler },
  { value: 'hackathon', label: 'Hackathon', icon: Laptop },
  { value: 'project', label: 'Project', icon: FolderKanban },
  { value: 'group', label: 'Group study', icon: Users },
];

export default function StudyFuel() {
  usePageTitle('StudyFuel');
  const { addToCart, state } = useStore();
  const [occasion, setOccasion] = useState('all');
  const [bundles, setBundles] = useState(null);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState({});
  const budget = state.profile.budget;

  useEffect(() => {
    let live = true;
    setBundles(null);
    api(`/api/study/bundles?occasion=${occasion}`)
      .then((d) => live && (setBundles(d.bundles), setError(null)))
      .catch((e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [occasion]);

  return (
    <>
      <PageHead title="Fuel for the long night" tone="teal" art={<BookCup className="w-full" />} />
      <Section>
        <div className="mb-7"><Choice label="Occasion" value={occasion} onChange={setOccasion} options={OCCASIONS} /></div>
        {error && <ErrorList error={error} />}
        {!bundles && !error && <Spinner label="Packing bundles" />}
        {bundles && bundles.length === 0 && <EmptyState art={<Tiffin mood="sad" />} title="No bundles for this yet" />}
        {bundles && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bundles.map((b) => {
              const perPerson = Math.round(b.price / b.serves);
              const occ = OCCASIONS.find((o) => o.value === b.occasion);
              return (
                <article key={b.id} className="card flex flex-col overflow-hidden">
                  <div className="relative border-b-[2.5px] border-ink">
                    <Img src={b.image} alt={b.name} label={b.name} ratio="16 / 10" />
                    <div className="absolute left-3 top-3 flex gap-2">
                      <Badge tone="warn" icon={occ.icon}>{occ.label}</Badge>
                      <Badge icon={Users}>{b.serves}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-2xl">{b.name}</h2>
                    <p className="mt-1 text-sm font-bold text-muted">{b.restaurant.name}</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {b.lines.map((l) => <li key={l.itemId}><Badge tone="lav">{l.qty} x {l.name}</Badge></li>)}
                    </ul>
                    <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <p className="font-display text-5xl font-extrabold leading-none tabular">{inr(perPerson)}</p>
                        <p className="mt-1 text-sm font-bold text-muted">each, {inr(b.price)} total</p>
                      </div>
                      <Badge tone={perPerson <= budget ? 'ok' : 'warn'}>{perPerson <= budget ? `Fits your ${inr(budget)}` : `Over your ${inr(budget)}`}</Badge>
                    </div>
                    <div className="mt-auto flex gap-3 pt-5">
                      <Button icon={added[b.id] ? Check : ShoppingBag} block disabled={!b.available} onClick={() => { addToCart({ kind: 'study', refId: b.id, qty: 1 }); setAdded((a) => ({ ...a, [b.id]: true })); }}>
                        {!b.available ? 'Not today' : added[b.id] ? 'Add another' : 'Add to cart'}
                      </Button>
                      {added[b.id] && <Button to="/cart" variant="dark" iconOnly icon={ShoppingBag} aria-label="Go to cart" />}
                      {b.serves > 1 && <Button to="/split" variant="light" iconOnly icon={Users} aria-label="Split with friends" title="Split with friends" />}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Section>
    </>
  );
}
