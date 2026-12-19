const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 });

export function inr(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '';
  return `₹${nf.format(n)}`;
}

// Public Unsplash photo URL with sizing parameters. Returns null for missing images.
export function photo(url, width = 800) {
  if (!url) return null;
  return `${url}?auto=format&fit=crop&w=${width}&q=70`;
}

export function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export function addDaysISO(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function fmtDate(iso) {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function fmtDateTime(iso) {
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
}

// Curated public photos for page headers. All are Unsplash URLs listed in data/image-sources.json.
export const HERO = {
  landing: 'https://images.unsplash.com/photo-1625398407796-82650a8c135f',
  landingSecondary: 'https://images.unsplash.com/photo-1779231127187-fe90c5d669c9',
  meals: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976',
  tiffin: 'https://images.unsplash.com/photo-1786227905994-235e1799292e',
  split: 'https://images.unsplash.com/photo-1728910156510-77488f19b152',
  study: 'https://images.unsplash.com/photo-1695297516740-6f9ceff51404',
};
