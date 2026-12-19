import express from 'express';
import cors from 'cors';
import { DISCLOSURE } from './data.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'swiggy-pocket-api', disclosure: DISCLOSURE }));

// Routers are mounted one by one. If a router file has not been merged yet (the team merges
// modules in separate pull requests), it is skipped so the rest of the API still runs.
// Any other error, including a bug inside a router, still stops the server loudly.
async function mount(path, load, file) {
  try {
    const mod = await load();
    app.use(path, mod.default);
  } catch (err) {
    const missingThisFile = err && err.code === 'ERR_MODULE_NOT_FOUND' && String(err.message).includes(file);
    if (!missingThisFile) throw err;
    console.warn(`[api] ${file} is not merged yet, skipping ${path}`);
  }
}

await mount('/api/meals', () => import('./routes/meals.js'), 'routes/meals.js');
await mount('/api/tiffin', () => import('./routes/tiffin.js'), 'routes/tiffin.js');
await mount('/api/split', () => import('./routes/split.js'), 'routes/split.js');
await mount('/api', () => import('./routes/misc.js'), 'routes/misc.js');

app.use('/api', (_req, res) => res.status(404).json({ ok: false, errors: [{ field: 'url', message: 'Unknown API route.' }] }));

// Malformed JSON and unexpected failures return JSON, never a stack trace.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, errors: [{ field: 'body', message: 'Request body is not valid JSON.' }] });
  }
  console.error(err);
  return res.status(500).json({ ok: false, errors: [{ field: 'server', message: 'Something went wrong on our side. Please try again.' }] });
});

export default app;
