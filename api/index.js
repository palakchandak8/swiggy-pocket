// Vercel serverless entry. Vercel routes every /api/* request here (see vercel.json).
// The same Express app runs locally through backend/src/server.js.
import app from '../backend/src/app.js';

export default app;
