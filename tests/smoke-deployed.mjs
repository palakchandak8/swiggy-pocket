// Smoke test for a deployed copy. Usage (PowerShell):
//   node tests/smoke-deployed.mjs https://your-project.vercel.app
// It only calls read-only and simulated endpoints, so it is safe to run against a showcase site.
const base = (process.argv[2] || '').replace(/\/$/, '');
if (!/^https?:\/\//.test(base)) {
  console.error('Usage: node tests/smoke-deployed.mjs https://your-deployment-url');
  process.exit(2);
}

let failed = 0;
const check = (name, cond, detail = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
  if (!cond) failed += 1;
};
const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, body: await r.json() }));
const get = (path) => fetch(base + path).then(async (r) => ({ status: r.status, body: await r.json() }));

try {
  const page = await fetch(base + '/');
  const html = await page.text();
  check('home page loads', page.status === 200 && html.includes('id="root"'));
  const deep = await fetch(base + '/tiffin');
  check('deep link /tiffin serves the app (SPA rewrite)', deep.status === 200 && (await deep.text()).includes('id="root"'));

  const health = await get('/api/health');
  check('API health', health.status === 200 && health.body.ok === true);

  const rec = await post('/api/meals/recommend', { budget: 120, diet: 'veg', mealType: 'lunch', hunger: 'heavy' });
  check('recommendations returned', rec.status === 200 && rec.body.recommendations.length > 0);
  check('every recommendation within budget', rec.body.recommendations.every((r) => r.total <= 120));

  const nl = await post('/api/meals/recommend', { budget: 300, query: 'veg lunch under 120, quick' });
  check('natural language search parsed', nl.body.params && nl.body.params.budget === 120);

  const tiffin = await get('/api/tiffin');
  check('tiffin providers listed', tiffin.body.providers && tiffin.body.providers.length >= 3);

  const bundles = await get('/api/study/bundles');
  check('StudyFuel bundles listed', bundles.body.bundles && bundles.body.bundles.length >= 3);

  const kpis = await get('/api/analytics');
  check('analytics labelled illustrative', /illustrative/i.test(kpis.body.label || ''));

  const bad = await post('/api/meals/recommend', { budget: 3 });
  check('validation error returns 400', bad.status === 400);
} catch (err) {
  check('deployment reachable', false, err.message);
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
