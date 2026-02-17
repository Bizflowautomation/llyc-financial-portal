import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

// CORS for API routes
app.use('/api/*', cors());

// ---- API Routes ----

// Auth
app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json();
  if (email === 'client@llyc.net' && password === 'Portal2026!') {
    return c.json({
      success: true,
      data: {
        user: {
          id: 'u1',
          email: 'client@llyc.net',
          name: 'Sarah Mitchell',
          role: 'admin',
          company: 'LLYC Partners',
        },
        token: 'mock-jwt-' + Date.now(),
      },
    });
  }
  return c.json({ success: false, message: 'Invalid credentials' }, 401);
});

// Dashboard metrics
app.get('/api/dashboard/metrics', (c) => {
  return c.json({
    success: true,
    data: {
      outstandingBalance: 76750,
      pendingApprovals: 4,
      recentPayments: 16700,
      nextDue: '2026-03-01',
      cashFlowStatus: 42300,
    },
  });
});

// Invoices
app.get('/api/invoices', (c) => {
  return c.json({ success: true, data: [], total: 0 });
});

app.get('/api/invoices/:id', (c) => {
  const id = c.req.param('id');
  return c.json({ success: true, data: { id } });
});

// Documents
app.get('/api/documents', (c) => {
  return c.json({ success: true, data: [], total: 0 });
});

// Reports
app.get('/api/reports', (c) => {
  return c.json({ success: true, data: [] });
});

// Health check
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default app;
