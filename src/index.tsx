import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { loginPage } from './pages/login'
import { dashboardPage } from './pages/dashboard'
import { invoicesPage } from './pages/invoices'
import { documentsPage } from './pages/documents'
import { reportsPage } from './pages/reports'
import { invoiceDetailPage } from './pages/invoice-detail'
import { settingsPage } from './pages/settings'
import { mockData } from './data/mock'

const app = new Hono()

app.use('/api/*', cors())

// ─── AUTH ROUTES ───
app.post('/api/auth/login', async (c) => {
  const body = await c.req.json()
  const { email, password } = body
  if (email === 'client@llyc.net' && password === 'Portal2026!') {
    return c.json({
      success: true,
      user: {
        id: 'usr_001',
        name: 'María García',
        email: 'client@llyc.net',
        role: 'Client Administrator',
        company: 'Grupo Empresarial Iberia',
        avatar: null
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo'
    })
  }
  return c.json({ success: false, error: 'Invalid credentials' }, 401)
})

app.post('/api/auth/logout', (c) => {
  return c.json({ success: true })
})

// ─── DASHBOARD ROUTES ───
app.get('/api/dashboard/metrics', (c) => {
  return c.json(mockData.metrics)
})

app.get('/api/dashboard/activity', (c) => {
  return c.json(mockData.activity)
})

app.get('/api/dashboard/cashflow', (c) => {
  return c.json(mockData.cashflow)
})

// ─── INVOICE ROUTES ───
app.get('/api/invoices', (c) => {
  const status = c.req.query('status')
  const search = c.req.query('search')
  let invoices = [...mockData.invoices]
  if (status && status !== 'all') {
    invoices = invoices.filter(inv => inv.status === status)
  }
  if (search) {
    const q = search.toLowerCase()
    invoices = invoices.filter(inv =>
      inv.number.toLowerCase().includes(q) ||
      inv.vendor.toLowerCase().includes(q) ||
      inv.description.toLowerCase().includes(q)
    )
  }
  return c.json({ invoices, total: invoices.length })
})

app.get('/api/invoices/:id', (c) => {
  const id = c.req.param('id')
  const invoice = mockData.invoices.find(inv => inv.id === id)
  if (!invoice) return c.json({ error: 'Invoice not found' }, 404)
  return c.json({
    ...invoice,
    lineItems: mockData.lineItems[id] || [],
    comments: mockData.comments[id] || [],
    approvalHistory: mockData.approvalHistory[id] || []
  })
})

app.post('/api/invoices/:id/approve', (c) => {
  return c.json({ success: true, message: 'Invoice approved successfully' })
})

app.post('/api/invoices/:id/reject', (c) => {
  return c.json({ success: true, message: 'Invoice rejected' })
})

// ─── DOCUMENT ROUTES ───
app.get('/api/documents', (c) => {
  const category = c.req.query('category')
  let docs = [...mockData.documents]
  if (category && category !== 'all') {
    docs = docs.filter(d => d.category === category)
  }
  return c.json({ documents: docs, total: docs.length })
})

app.post('/api/documents/upload', async (c) => {
  return c.json({
    success: true,
    document: {
      id: 'doc_new',
      name: 'Uploaded Document',
      status: 'processing',
      aiStatus: 'Extracting data...'
    }
  })
})

// ─── REPORTS ROUTES ───
app.get('/api/reports/summary', (c) => {
  return c.json(mockData.reportSummary)
})

app.get('/api/reports/cashflow-chart', (c) => {
  return c.json(mockData.cashflowChart)
})

app.get('/api/reports/expenses-chart', (c) => {
  return c.json(mockData.expensesChart)
})

app.get('/api/reports/revenue-chart', (c) => {
  return c.json(mockData.revenueChart)
})

app.get('/api/reports/budget-chart', (c) => {
  return c.json(mockData.budgetChart)
})

// ─── NOTIFICATIONS ───
app.get('/api/notifications', (c) => {
  return c.json(mockData.notifications)
})

// ─── PAGE ROUTES ───
app.get('/', (c) => c.html(loginPage()))
app.get('/login', (c) => c.html(loginPage()))
app.get('/dashboard', (c) => c.html(dashboardPage()))
app.get('/invoices', (c) => c.html(invoicesPage()))
app.get('/invoices/:id', (c) => c.html(invoiceDetailPage()))
app.get('/documents', (c) => c.html(documentsPage()))
app.get('/reports', (c) => c.html(reportsPage()))
app.get('/settings', (c) => c.html(settingsPage()))

export default app
