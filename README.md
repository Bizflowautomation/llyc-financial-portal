# LLYC Client Portal

## Project Overview
- **Name**: LLYC Client Portal
- **Goal**: Enterprise financial management portal with invoice tracking, document management, reporting dashboards, and AI-powered insights
- **Tech Stack**: React 18 + TypeScript + TailwindCSS + Hono + Supabase + Cloudflare Pages
- **Design System**: Navy (#1E293B) + Red (#DC2626) brand palette, Inter + JetBrains Mono fonts

## Live URLs
- **Sandbox Preview**: Available via `pm2 start ecosystem.config.cjs` on port 3000
- **API Health**: `/api/health`

## Completed Features

### Authentication (Supabase Auth)
- Email/password sign-in via Supabase Auth
- Session persistence and auto-refresh
- Protected routes with auth guard
- Login page with SSO buttons (Google, Microsoft - UI ready)
- Password reset support

### Dashboard (`/dashboard`)
- Real-time metrics from Supabase: Outstanding Balance, Pending Approvals, Recent Payments, Next Due, Cash Flow
- Cash Flow bar chart (Recharts) with 6-month data from transactions table
- Activity feed from `activity_log` table
- Quick action buttons
- Recent invoices list

### Invoices (`/invoices`, `/invoices/:id`)
- Full invoice list with sortable columns (number, vendor, date, amount, status)
- Status filter pills: All, Draft, Pending, Approved, Paid, Overdue, Disputed
- Search by invoice number/description
- Advanced filters: vendor, date range, amount range
- Create new invoice modal with line items, Zod validation
- Invoice detail page with:
  - Line items table
  - Approval workflow visualization (5-step)
  - Comments section with add-comment support
  - AI Insights panel (placeholder)
  - Tags display
  - Approve/Reject actions

### Documents (`/documents`)
- File upload via Supabase Storage with drag-and-drop
- Grid and list view toggle
- Category filters: Invoices, Receipts, Contracts, W-9s, Tax, Reports, Other
- AI status badges (Queued, Processing, Ready, Failed)
- Bulk select and delete
- Search by document name

### Reports (`/reports`)
- Summary metrics: Total Revenue, Total Expenses, Net Income, Profit Margin
- Interactive Charts tab:
  - Cash Flow Overview (bar chart)
  - Expense Breakdown (donut chart)
  - Revenue vs Target (bar chart)
  - Budget vs Actual (horizontal bar chart)
- Report Library tab: P&L, Cash Flow, AR Aging, AP Aging
- Scheduled Reports tab with active/pause controls

### Settings (`/settings`)
- Profile management (name, email, company, avatar)
- Notification preferences (5 toggles)
- Security: Password change via Supabase Auth
- AI Agent configuration: auto-approve threshold slider, auto-categorize, duplicate detection

### Real-time Subscriptions
- Invoice changes -> invalidate invoice + dashboard queries
- Document changes -> invalidate document queries
- Notification inserts -> invalidate notification queries
- Activity log inserts -> invalidate dashboard activity

### UI Components
- Button, Modal, StatusBadge, MetricCard, ActivityFeed, QuickActions, Skeleton, EmptyState, ErrorBoundary
- DateRangePicker, FileUpload, InvoiceForm
- Responsive Sidebar (collapsible, mobile overlay)
- Header with notification dropdown + profile menu

## Data Architecture

### Supabase Services Used
- **Supabase Auth**: Email/password authentication, session management
- **Supabase Database (PostgreSQL)**: All relational data
- **Supabase Storage**: Document file uploads (`documents` bucket)
- **Supabase Realtime**: Live subscriptions on invoices, documents, notifications, activity_log

### Database Tables (defined in `supabase/schema.sql`)
- `profiles` - User profiles linked to auth.users
- `vendors` - Vendor directory
- `customers` - Customer directory
- `invoices` - Invoice records with status workflow
- `invoice_line_items` - Line items per invoice
- `invoice_comments` - Comments on invoices
- `documents` - Document metadata (linked to Storage)
- `transactions` - Payment/financial transactions
- `activity_log` - Audit trail for all actions
- `notifications` - User notifications
- `user_settings` - Per-user preferences

### Environment Variables
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Server-side (`.dev.vars`):
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Setup Instructions

### 1. Supabase Setup
1. Create a Supabase project at https://supabase.com
2. Run the SQL from `supabase/schema.sql` in the Supabase SQL Editor
3. (Optional) Run `supabase/seed.sql` for test data
4. Enable Realtime for tables: `invoices`, `documents`, `notifications`, `activity_log`
5. Create a Storage bucket named `documents`

### 2. Environment Variables
Create `.env` in project root:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Local Development
```bash
npm install
npm run build
pm2 start ecosystem.config.cjs
# Open http://localhost:3000
```

### 4. Deploy to Cloudflare Pages
```bash
npm run build
npx wrangler pages deploy dist --project-name llyc-portal
```

## Project Structure
```
src/
  App.tsx                    # Routes + Auth + Realtime providers
  main.tsx                   # React entry point
  lib/supabase.ts            # Supabase client singleton
  types/index.ts             # TypeScript type definitions
  types/supabase.ts          # Supabase database types
  store/index.ts             # Zustand auth + UI stores
  store/authStore.ts         # Re-export
  store/appStore.ts          # Re-export
  services/
    api.ts                   # Generic fetch wrapper
    authService.ts           # Supabase Auth operations
    invoiceService.ts        # Invoice CRUD via Supabase
    documentService.ts       # Document CRUD + Storage
    reportService.ts         # Dashboard metrics + charts
    notificationService.ts   # Notification CRUD
    settingsService.ts       # User settings CRUD
  hooks/
    index.ts                 # Media query, debounce, localStorage
    useApi.ts                # TanStack Query hooks for all services
    useRealtime.ts           # Supabase Realtime subscriptions
  pages/
    LoginPage.tsx            # Auth page
    DashboardPage.tsx        # Main dashboard
    InvoicesPage.tsx          # Invoice list
    InvoiceDetailPage.tsx    # Invoice detail
    DocumentsPage.tsx        # Document management
    ReportsPage.tsx          # Reports + charts
    SettingsPage.tsx         # User settings
  components/
    layout/ (Sidebar, Header, Layout)
    ui/ (Button, Modal, StatusBadge, MetricCard, etc.)
    charts/ (CashFlowChart, ExpenseDonutChart, RevenueBarChart, BudgetComparisonChart)
    forms/ (InvoiceForm, DateRangePicker, FileUpload)
  server/
    index.ts                 # Hono server (API health check)
```

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: Ready for deployment
- **Last Updated**: 2026-02-18
