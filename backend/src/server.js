// Node server for local use and for hosts such as Render. On Vercel the same app is served
// through api/index.js and the static site is served by Vercel itself.
//
// If frontend/dist exists (after `npm run build`), this server also serves the website, so one
// process can host the whole product. During development the Vite dev server is used instead.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../../frontend/dist');

if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  // Single page app: any non-API path serves index.html so deep links such as /tiffin work.
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Swiggy POCKET (mock data, simulated payments) on http://localhost:${port}`);
});
