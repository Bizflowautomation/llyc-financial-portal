import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

// CORS for API routes
app.use('/api/*', cors());

// ---- API Routes ----
// Most data flows directly from frontend → Supabase client.
// These server routes are for any future server-side-only logic
// (e.g., webhook handlers, cron triggers, admin endpoints).

// Health check
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

export default app;
