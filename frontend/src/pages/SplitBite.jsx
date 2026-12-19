import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bike, Check, Copy, Package, Plus, Trash2, UserPlus, Users, Wallet, X } from 'lucide-react';
import { api, ApiError } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { usePageTitle, wait } from '../lib/hooks.js';
import { Avatar, Badge, Button, ErrorList, Field, PageHead, RiderLoader, Section, SplitBar, Stepper, Toggle, VegMark } from '../components/ui/index.jsx';
import { Friends } from '../components/art.jsx';
import { useStore } from '../state/store.jsx';

const rid = () => Math.random().toString(36).slice(2, 8);
const makeCode = () => `POCKET-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
const STATUS_TONE = { pending: 'warn', paid: 'ok', covered: 'lav', removed: 'bad' };
const STATUS_LABEL = { pending: 'Not paid', paid: 'Paid', covered: 'Host covers', removed: 'Removed' };
const SLICE = ['#FF6B1A', '#19C3B0', '#FFD43B', '#6C5CE7', '#FF9EB5', '#C5E86C', '#8DE6DA', '#CFC6FF'];

function Donut({ rows, total }) {
  const R = 52;
  const CIRC = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="relative mx-auto h-44 w-44">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={`Bill shares: ${rows.map((r) => `${r.name} ${inr(r.value)}`).join(', ')}`}>
        <circle cx="70" cy="70" r={R + 14} fill="none" stroke="#1E1B3A" strokeWidth="2.5" />
        <circle cx="70" cy="70" r={R - 14} fill="none" stroke="#1E1B3A" strokeWidth="2.5" />
        {rows.map((r, i) => {
          const len = (r.value / total) * CIRC;
          const el = (
            <circle key={r.name} cx="70" cy="70" r={R} fill="none" stroke={SLICE[i % SLICE.length]} strokeWidth="28" strokeDasharray={`${Math.max(0, len - 2.5)} ${CIRC}`} strokeDashoffset={-offset} style={{ transition: 'stroke-dasharray 500ms, stroke-dashoffset 500ms' }} />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-3xl font-extrabold leading-none tabular">{inr(total)}</span>
        <span className="text-xs font-bold text-muted">together</span>
      </div>
    </div>
  );
}

function CreateGroup({ restaurants, prefill }) {
  const { state, setGroup } = useStore();
  const [name, setName] = useState('');
  const [host, setHost] = useState(state.profile.name || '');
  const [restaurantId, setRestaurantId] = useState((prefill && prefill.restaurantId) || '');
  const [errors, setErrors] = useState({});

  function create(e) {
    e.preventDefault();
    const next = {};
    if (name.trim().length < 2 || name.trim().length > 40) next.name = 'Give the group a name, 2 to 40 characters.';
    if (host.trim().length < 2 || host.trim().length > 30) next.host = 'Enter your name, 2 to 30 characters.';
    if (!restaurantId) next.restaurantId = 'Pick a restaurant.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const hostId = `m${rid()}`;
    const items = [];
    if (prefill && prefill.itemId && prefill.restaurantId === restaurantId) items.push({ id: rid(), memberId: hostId, itemId: prefill.itemId, qty: 1 });
    setGroup({
      id: rid(),
      name: name.trim(),
      code: makeCode(),
      restaurantId,
      hostId,
      members: [{ id: hostId, name: host.trim(), paymentStatus: 'pending', reminders: 0 }],
      items,
    });
  }

  return (
    <form onSubmit={create} className="card mx-auto grid max-w-xl gap-5 p-6" noValidate>
      <h2 className="text-4xl">Start a group</h2>
      <Field id="gname" label="Group name" error={errors.name}>
        <input id="gname" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Lab batch dinner" aria-invalid={!!errors.name} />
      </Field>
      <Field id="host" label="Your name (host)" error={errors.host}>
        <input id="host" className="input" value={host} onChange={(e) => setHost(e.target.value)} aria-invalid={!!errors.host} />
      </Field>
      <Field id="rest" label="Restaurant" error={errors.restaurantId}>
        <select id="rest" className="input" value={restaurantId} onChange={(e) => setRestaurantId(e.target.value)} aria-invalid={!!errors.restaurantId}>
          <option value="">Choose one</option>
          {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name} (min {inr(r.minOrder)})</option>)}
        </select>
      </Field>
      {prefill && prefill.itemId && <Badge tone="lime" className="justify-self-start">Your meal will be added</Badge>}
      <Button type="submit" icon={Users} block className="!min-h-14 !text-xl">Create group</Button>
    </form>
  );
}

function GroupView({ group, restaurant, menu }) {
  const { setGroup, addOrder } = useStore();
  const navigate = useNavigate();
  const [viewAs, setViewAs] = useState(group.hostId);
  const [friend, setFriend] = useState('');
  const [friendError, setFriendError] = useState('');
  const [shareAll, setShareAll] = useState(false);
  const [bills, setBills] = useState(null);
  const [calcError, setCalcError] = useState(null);
  const [memberErrors, setMemberErrors] = useState({});
  const [placeError, setPlaceError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const seq = useRef(0);

  const active = group.members.filter((m) => m.paymentStatus !== 'removed');
  const viewer = active.find((m) => m.id === viewAs) || active[0];

  // Recalculate bills on the server whenever the group changes.
  useEffect(() => {
    const mine = ++seq.current;
    api('/api/split/calculate', { method: 'POST', body: { group } })
      .then((d) => {
        if (mine !== seq.current) return;
        setBills(d);
        setCalcError(null);
      })
      .catch((e) => mine === seq.current && setCalcError(e));
  }, [group]);

  useEffect(() => {
    if (!active.some((m) => m.id === viewAs)) setViewAs(group.hostId);
  }, [active, viewAs, group.hostId]);

  const update = (patch) => setGroup({ ...group, ...patch });

  function addFriend(e) {
    e.preventDefault();
    const n = friend.trim();
    if (n.length < 2 || n.length > 30) return setFriendError('Name needs 2 to 30 characters.');
    if (group.members.some((m) => m.name.toLowerCase() === n.toLowerCase())) return setFriendError('Already in the group.');
    if (group.members.length >= 12) return setFriendError('Up to 12 people per group.');
    const id = `m${rid()}`;
    update({ members: [...group.members, { id, name: n, paymentStatus: 'pending', reminders: 0 }] });
    setViewAs(id);
    setFriend('');
    setFriendError('');
  }

  function addItem(item) {
    const sharedWith = shareAll ? active.map((m) => m.id) : undefined;
    const sig = (it) => `${it.memberId}|${it.itemId}|${(it.sharedWith || []).slice().sort().join(',')}`;
    const probe = { memberId: viewer.id, itemId: item.id, sharedWith };
    const existing = group.items.find((it) => sig(it) === sig(probe));
    if (existing) {
      update({ items: group.items.map((it) => (it === existing ? { ...it, qty: Math.min(10, it.qty + 1) } : it)) });
    } else {
      update({ items: [...group.items, { id: rid(), memberId: viewer.id, itemId: item.id, qty: 1, ...(sharedWith ? { sharedWith } : {}) }] });
    }
  }

  const setItemQty = (id, qty) => update({ items: group.items.map((it) => (it.id === id ? { ...it, qty } : it)).filter((it) => it.qty > 0) });

  async function memberAction(memberId, action) {
    setMemberErrors((e) => ({ ...e, [memberId]: null }));
    try {
      const d = await api('/api/split/member-action', { method: 'POST', body: { group, memberId, action } });
      setGroup(d.group);
    } catch (err) {
      setMemberErrors((e) => ({ ...e, [memberId]: err instanceof ApiError ? err : new ApiError([{ message: 'Something went wrong.' }], 0) }));
    }
  }

  async function place() {
    setPlaceError(null);
    setBusy(true);
    try {
      const [{ order }] = await Promise.all([api('/api/split/confirm', { method: 'POST', body: { group } }), wait(1100)]);
      addOrder(order);
      setGroup(null);
      navigate(`/confirmation/${order.id}`);
    } catch (err) {
      setPlaceError(err instanceof ApiError ? err : new ApiError([{ message: 'Something went wrong. Try again.' }], 0));
      setBusy(false);
    }
  }

  async function copyInvite() {
    const text = `Join my POCKET group order "${group.name}" with code ${group.code}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this invite:', text);
    }
  }

  const progress = bills && restaurant.minOrder ? Math.min(1, bills.subtotal / restaurant.minOrder) : 0;
  const itemsByMember = useMemo(() => active.map((m) => ({ m, rows: group.items.filter((it) => it.memberId === m.id) })).filter((x) => x.rows.length), [group, active]);
  const shares = bills ? bills.bills.filter((b) => b.total > 0).map((b) => ({ name: b.name, value: b.total })) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
      <div className="grid content-start gap-6">
        <div className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-4xl">{group.name}</h2>
              <p className="mt-1 text-lg font-bold text-muted">{restaurant.name}</p>
            </div>
            <Button size="sm" variant="ghost" icon={Trash2} onClick={() => { if (window.confirm('Delete this group and start over?')) setGroup(null); }}>Delete</Button>
          </div>
          <p className="mt-3 flex flex-wrap gap-2">
            <Badge icon={Package} tone="lav">Min {inr(restaurant.minOrder)}</Badge>
            <Badge icon={Bike} tone="lav">Delivery {inr(restaurant.deliveryFee)}</Badge>
            <Badge tone="lime">Free above {inr(restaurant.freeDeliveryAbove)}</Badge>
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[2.5px] border-dashed border-ink bg-yellow/60 px-4 py-3">
            <p className="font-display text-3xl font-extrabold tracking-wide tabular">{group.code}</p>
            <Button size="sm" variant="light" icon={copied ? Check : Copy} onClick={copyInvite}>{copied ? 'Copied' : 'Copy invite'}</Button>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-3xl">Who's in</h3>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-4">
            {group.members.map((m) => (
              <li key={m.id} className="flex flex-col items-center gap-2 text-center">
                <Avatar name={m.name} size={48} ring={m.paymentStatus} />
                <span className="max-w-20 truncate text-sm font-bold">{m.name}{m.id === group.hostId && ' (host)'}</span>
              </li>
            ))}
          </ul>
          <form onSubmit={addFriend} className="mt-5 flex flex-wrap items-start gap-3" noValidate>
            <div className="min-w-[11rem] flex-1">
              <Field id="friend" error={friendError}>
                <input id="friend" aria-label="Friend's name" placeholder="Friend's name" className="input" value={friend} onChange={(e) => setFriend(e.target.value)} aria-invalid={!!friendError} />
              </Field>
            </div>
            <Button type="submit" variant="dark" icon={UserPlus}>Add</Button>
          </form>
        </div>

        <div className="card p-5">
          <h3 className="text-3xl">Add food</h3>
          <p className="mb-2 mt-4 text-sm font-extrabold">Ordering as</p>
          <ul className="flex flex-wrap gap-2">
            {active.map((m) => (
              <li key={m.id}>
                <button type="button" aria-pressed={viewer.id === m.id} onClick={() => setViewAs(m.id)} className={`choice !min-h-12 !pl-1.5 ${viewer.id === m.id ? '' : ''}`}>
                  <Avatar name={m.name} size={34} />{m.name}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4"><Toggle checked={shareAll} onChange={setShareAll} label="Share next item with everyone" /></div>
          <ul className="mt-4 divide-y-2 divide-ink/10">
            {menu.map((it) => (
              <li key={it.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-display text-lg font-extrabold leading-tight"><VegMark veg={it.veg} /> {it.name}</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">{it.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-display text-xl font-extrabold tabular">{inr(it.price)}</span>
                  {it.available ? <Button size="sm" variant="yellow" iconOnly icon={Plus} aria-label={`Add ${it.name} for ${viewer.name}`} onClick={() => addItem(it)} /> : <Badge tone="bad">Sold out</Badge>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid content-start gap-6">
        <div className="card p-5">
          <h3 className="text-3xl">Order so far</h3>
          {itemsByMember.length === 0 && <p className="mt-3 font-bold text-muted">Pick a person, then tap + on a dish.</p>}
          {itemsByMember.map(({ m, rows }) => (
            <div key={m.id} className="mt-4">
              <p className="mb-1 flex items-center gap-2 font-bold"><Avatar name={m.name} size={26} />{m.name}</p>
              <ul>
                {rows.map((it) => {
                  const menuItem = menu.find((x) => x.id === it.itemId);
                  return (
                    <li key={it.id} className="flex items-center justify-between gap-2 py-1 text-sm font-bold">
                      <span>
                        {menuItem ? menuItem.name : it.itemId}
                        {it.sharedWith && it.sharedWith.length > 1 && <Badge tone="lav" className="ml-2" icon={Users}>{it.sharedWith.length}</Badge>}
                      </span>
                      <Stepper value={it.qty} onChange={(q) => setItemQty(it.id, q)} label={`Quantity of ${menuItem ? menuItem.name : 'item'}`} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="card p-5">
          <h3 className="text-3xl">Who pays what</h3>
          {calcError && <div className="mt-3"><ErrorList error={calcError} /></div>}
          {bills && (
            <>
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-sm font-bold">
                  <span>{bills.minOrderMet ? 'Minimum reached' : `${inr(bills.shortBy)} more to reach the minimum`}</span>
                  <span className="tabular text-muted">{inr(bills.subtotal)} / {inr(bills.restaurant.minOrder)}</span>
                </div>
                <div className="relative">
                  <div className="meter !h-[20px]" role="img" aria-label={`Minimum order progress ${Math.round(progress * 100)} percent`}><span style={{ width: `${progress * 100}%`, background: bills.minOrderMet ? '#19C3B0' : '#FFD43B' }} /></div>
                  <span className="absolute top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[2.5px] border-ink bg-white transition-all duration-500" style={{ left: `${Math.min(94, Math.max(6, progress * 100))}%` }} aria-hidden="true"><Bike size={18} strokeWidth={2.8} /></span>
                </div>
              </div>

              {shares.length > 0 && <div className="mt-6"><Donut rows={shares} total={bills.grandTotal} /></div>}

              <ul className="mt-5 grid gap-3">
                {bills.bills.map((b, i) => (
                  <li key={b.memberId} className="rounded-2xl border-[2.5px] border-ink p-3">
                    <div className="flex items-center gap-3">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-ink" style={{ background: SLICE[shares.findIndex((s) => s.name === b.name) % SLICE.length], visibility: b.total > 0 ? 'visible' : 'hidden' }} aria-hidden="true" />
                      <Avatar name={b.name} size={36} ring={b.paymentStatus} />
                      <p className="min-w-0 flex-1 truncate font-bold">{b.name}</p>
                      <p className="font-display text-2xl font-extrabold tabular">{inr(b.total)}</p>
                    </div>
                    {b.lines.length > 0 && (
                      <details className="mt-1 text-xs font-semibold text-muted">
                        <summary className="cursor-pointer">What's in it</summary>
                        <ul className="mt-1">
                          {b.lines.map((l, j) => <li key={j}>{l.qty} x {l.name}{l.shared ? ' (shared)' : ''}: {inr(l.amount)}</li>)}
                          <li>Delivery share: {inr(b.deliveryShare)}</li>
                        </ul>
                      </details>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone={STATUS_TONE[b.paymentStatus]}>{STATUS_LABEL[b.paymentStatus]}</Badge>
                      {b.owes && b.paymentStatus === 'pending' && (
                        <>
                          <Button size="sm" onClick={() => memberAction(b.memberId, 'markPaid')}>Pay {inr(b.total)}</Button>
                          {!b.isHost && (
                            <>
                              <Button size="sm" variant="light" iconOnly icon={Bell} aria-label={`Remind ${b.name}, ${b.reminders} of 3 sent`} title={`Remind (${b.reminders}/3)`} onClick={() => memberAction(b.memberId, 'remind')} />
                              <Button size="sm" variant="light" iconOnly icon={Wallet} aria-label={`Host covers ${b.name}`} title="Host covers" onClick={() => memberAction(b.memberId, 'cover')} />
                              <Button size="sm" variant="light" iconOnly icon={X} aria-label={`Remove ${b.name}`} title="Remove" onClick={() => { if (window.confirm(`Remove ${b.name} and their items from this order?`)) memberAction(b.memberId, 'remove'); }} />
                            </>
                          )}
                        </>
                      )}
                      {b.reminders > 0 && b.paymentStatus === 'pending' && <span className="text-xs font-bold text-muted">{b.reminders} reminder{b.reminders > 1 ? 's' : ''} sent (demo)</span>}
                    </div>
                    {memberErrors[b.memberId] && <div className="mt-2"><ErrorList error={memberErrors[b.memberId]} /></div>}
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <SplitBar
                  parts={[
                    { label: 'Paid', value: bills.collected, text: inr(bills.collected), color: '#19C3B0' },
                    { label: 'Host covers', value: bills.coveredByHost, text: inr(bills.coveredByHost), color: '#6C5CE7' },
                    { label: 'Pending', value: bills.pending, text: inr(bills.pending), color: '#FFD43B' },
                  ]}
                />
              </div>
              <dl className="mt-4 grid gap-1 font-bold">
                <div className="flex justify-between text-muted"><dt>Food</dt><dd className="tabular">{inr(bills.subtotal)}</dd></div>
                <div className="flex justify-between text-muted"><dt>Delivery, shared</dt><dd className="tabular">{bills.deliveryFee === 0 ? 'Free' : inr(bills.deliveryFee)}</dd></div>
              </dl>

              {placeError && <div className="mt-4"><ErrorList error={placeError} /></div>}
              <Button className="mt-5 !min-h-16 !text-xl" block onClick={place} disabled={busy || !bills.hasItems}>Place group order</Button>
              <p className="mt-3 text-center"><Badge tone="warn">Demo: nothing is charged</Badge></p>
            </>
          )}
        </div>
      </div>
      {busy && <RiderLoader label="Placing the group order" />}
    </div>
  );
}

export default function SplitBite() {
  usePageTitle('SplitBite');
  const { state } = useStore();
  const location = useLocation();
  const [restaurants, setRestaurants] = useState([]);
  const [menus, setMenus] = useState({});
  const [loadError, setLoadError] = useState(null);

  const group = state.group;

  useEffect(() => {
    api('/api/meals/restaurants').then((d) => setRestaurants(d.restaurants)).catch(setLoadError);
  }, []);

  useEffect(() => {
    if (!group || menus[group.restaurantId]) return;
    api(`/api/meals/restaurants/${group.restaurantId}/menu`)
      .then((d) => setMenus((m) => ({ ...m, [group.restaurantId]: d.items })))
      .catch(setLoadError);
  }, [group, menus]);

  const restaurant = group && restaurants.find((r) => r.id === group.restaurantId);

  return (
    <>
      <PageHead title="Order together, pay your share" tone="pink" art={<Friends className="w-full" />} />
      <Section>
        {loadError && <ErrorList error={loadError} />}
        {!group && restaurants.length > 0 && <CreateGroup restaurants={restaurants} prefill={location.state} />}
        {!group && restaurants.length === 0 && !loadError && <p className="font-display text-xl font-bold text-muted">Loading restaurants...</p>}
        {group && restaurant && menus[group.restaurantId] && <GroupView group={group} restaurant={restaurant} menu={menus[group.restaurantId]} />}
        {group && (!restaurant || !menus[group.restaurantId]) && !loadError && <p className="font-display text-xl font-bold text-muted">Loading the menu...</p>}
      </Section>
    </>
  );
}
