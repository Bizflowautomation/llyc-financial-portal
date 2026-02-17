# LLYC Client Portal

## Project Overview
- **Name**: LLYC Client Portal
- **Goal**: Enterprise-grade financial management portal with invoice tracking, document management, financial reporting, and AI-powered automation
- **Stack**: React 18 + TypeScript + Tailwind CSS + Hono + Cloudflare Pages
- **Demo**: `client@llyc.net` / `Portal2026!`

## URLs
- **Sandbox**: https://3000-ih3rhgbti7usduvi7htrb-2e1b9533.sandbox.novita.ai
- **Login**: /login
- **Dashboard**: /dashboard
- **Invoices**: /invoices
- **Invoice Detail**: /invoices/:id
- **Documents**: /documents
- **Reports**: /reports
- **Settings**: /settings
- **API Health**: /api/health

## Completed Features

### Authentication (`/login`)
- Centered login card with email/password fields
- Form validation with Zod + React Hook Form
- Show/hide password toggle
- Remember me checkbox, forgot password link
- Loading spinner during authentication
- Error message display for invalid credentials
- SSO buttons (Google, Microsoft)
- Mobile-first responsive layout
- Auth guard redirecting unauthenticated users

### Dashboard (`/dashboard`)
- 5 KPI metric cards (Outstanding Balance, Pending Approvals, Recent Payments, Next Due, Cash Flow)
- Interactive Cash Flow bar chart (Recharts)
- Quick Actions grid (6 actions)
- Activity feed (last 10 events with icons and timestamps)
- Recent invoices preview with status badges
- Staggered animation on load

### Invoice Management (`/invoices`, `/invoices/:id`)
- Sortable data table (number, vendor, date, amount, status)
- 7-state status badges (Draft, Pending, Approved, Paid, Overdue, Disputed, Cancelled)
- Live search, status filter pills, vendor dropdown, date range picker
- Summary stat cards (total, value, pending, overdue)
- Export button
- **Detail view** (`/invoices/:id`):
  - Split layout with header, line items table, totals
  - PDF preview placeholder
  - Comment thread with add-comment input
  - 5-step approval workflow stepper
  - AI Insights panel (PO match, vendor verification, payment terms)
  - Related documents sidebar
  - Tags display

### Document Management (`/documents`)
- Drag-and-drop upload zone with progress simulation
- AI processing status indicators (Queued, Processing, Complete, Failed)
- Grid / List view toggle
- 7 category filters (All, Invoices, Receipts, Contracts, W-9s, Tax, Reports, Other)
- Bulk selection with select-all, download, and delete actions
- File type icons (PDF, Image, Spreadsheet, Generic)
- Hover overlay with preview and download buttons

### Financial Reporting (`/reports`)
- 4 interactive charts (Cash Flow bars, Expense donut, Revenue vs Target bars, Budget vs Actual horizontal bars)
- 4 summary metric cards (Revenue, Expenses, Net Income, Profit Margin)
- Tab navigation: Interactive Charts, Report Library, Scheduled Reports
- Pre-built report tiles (P&L, Cash Flow, AR Aging, AP Aging) with generate/download actions
- Scheduled report management (create, pause/resume, delete)

### Settings (`/settings`)
- **Profile**: Avatar, name, email, company, role fields
- **Notifications**: 5 toggles (Invoice Updates, Payment Alerts, Document Uploads, Approval Requests, System Updates)
- **Security**: Password change form, 2FA enable/disable, Active sessions with revoke
- **AI Agent**: Auto-approve threshold slider, auto-categorize toggle, duplicate detection toggle

### Layout & Navigation
- Collapsible sidebar with nav items and logo
- Mobile: hamburger menu with slide-out overlay
- Desktop: persistent sidebar with collapse/expand
- Sticky header with global search, notification dropdown (5 items, mark all read), user profile dropdown
- Responsive breakpoints: Mobile (<768px), Tablet (768-1023px), Desktop (1024px+)

### Design System
- **Colors**: Deep Navy #1E293B, Accent Red #DC2626, Background #F8FAFC, Text #334155, Success #059669, Warning #D97706
- **Typography**: Inter for UI, JetBrains Mono for data values
- **Shadows**: card, card-hover, elevated, modal
- **Animations**: fadeIn, slideIn, pulseDot, shimmer
- **Components**: Card-based layout, status badges, toggle switches, skeleton loading states

## Data Architecture
- **Mock Data**: All data served client-side from `src/data/mock.ts`
- **State**: Zustand stores for auth and app state
- **API**: Hono server endpoints at `/api/*` (health, auth, invoices, documents, reports)
- **Forms**: React Hook Form + Zod validation

## File Structure
```
src/
  App.tsx                  # Main app with React Router
  main.tsx                 # Entry point
  index.css                # Tailwind base styles
  types/index.ts           # TypeScript interfaces
  utils/index.ts           # Helpers (cn, formatCurrency, etc.)
  data/mock.ts             # Mock data for all entities
  store/
    authStore.ts           # Auth state (Zustand)
    appStore.ts            # Sidebar/notifications state
  services/
    api.ts                 # Fetch wrapper
    authService.ts         # Auth API
    invoiceService.ts      # Invoice API with filtering
    documentService.ts     # Document upload/list
    reportService.ts       # Reports/charts data
  hooks/index.ts           # useMediaQuery, useDebounce, etc.
  components/
    ui/
      Button.tsx           # Variants: primary, secondary, ghost, danger, outline
      Modal.tsx            # Overlay modal with ESC/click-outside
      StatusBadge.tsx      # Invoice status badges
      Skeleton.tsx         # Loading skeletons
      MetricCard.tsx       # KPI metric cards
      ActivityFeed.tsx     # Activity timeline
      QuickActions.tsx     # Action grid
      EmptyState.tsx       # Empty state placeholder
    layout/
      Sidebar.tsx          # Collapsible navigation
      Header.tsx           # Top bar with search/notifications
      Layout.tsx           # Auth-guarded layout wrapper
    forms/
      FileUpload.tsx       # Drag-and-drop uploader
      DateRangePicker.tsx  # Dual date inputs
    charts/
      CashFlowChart.tsx    # Grouped bar chart
      ExpenseDonutChart.tsx # Donut/pie chart
      RevenueBarChart.tsx  # Stacked bar chart
      BudgetComparisonChart.tsx # Horizontal bar chart
  pages/
    LoginPage.tsx
    DashboardPage.tsx
    InvoicesPage.tsx
    InvoiceDetailPage.tsx
    DocumentsPage.tsx
    ReportsPage.tsx
    SettingsPage.tsx
  server/
    index.ts               # Hono API endpoints
```

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: Running locally in sandbox
- **Build**: `npm run build` (Vite client + Hono server)
- **Dev**: `pm2 start ecosystem.config.cjs`
- **Last Updated**: 2026-02-17
