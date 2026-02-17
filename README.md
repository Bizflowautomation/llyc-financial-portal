# LLYC Client Portal

## Project Overview
- **Name**: LLYC Client Portal
- **Goal**: Enterprise-grade client portal for LLYC's automated accounting system, enabling clients to access financial data and interact with AI-powered accounting agents
- **Stack**: Hono + TypeScript + Cloudflare Pages + Tailwind CSS + Chart.js

## Features

### Completed
- **Authentication System**: Login page with LLYC branding, email/password validation, loading states, error handling
- **Dashboard Overview**: Key metrics cards (Outstanding Balance, Pending Approval, Recent Payments, Next Payment Due, Cash Flow Status), activity feed, cash flow bar chart, quick actions, latest invoices preview
- **Invoice Management**: Sortable data table with advanced filtering (status, search), status badges (Draft/Pending/Approved/Paid/Overdue/Disputed), invoice detail view with line items, approval workflow, AI insights, comments, related documents
- **Document Management**: Drag-and-drop upload with progress simulation, grid/list view toggle, category filtering, AI processing status indicators
- **Financial Reporting**: Summary cards (Revenue, Expenses, Net Income, Profit Margin), Cash Flow trends (line chart), Expense breakdown (donut chart), Revenue by client (stacked bar chart), Budget vs Actual (horizontal bar chart), pre-built report tiles, scheduled report delivery
- **Settings**: Profile management, notification preferences, security settings (2FA, sessions), AI agent configuration
- **Responsive Design**: Mobile-first with collapsible sidebar navigation
- **Notification System**: Real-time notification dropdown with badges

### Design System
- Deep Navy (#1E293B) + Accent Red (#DC2626) color scheme
- Inter font for UI, JetBrains Mono for financial data
- Smooth animations and transitions
- Card-based modular layout

## URLs
- **Login**: `/` or `/login`
- **Dashboard**: `/dashboard`
- **Invoices**: `/invoices`
- **Invoice Detail**: `/invoices/:id`
- **Documents**: `/documents`
- **Reports**: `/reports`
- **Settings**: `/settings`

### API Endpoints
- `POST /api/auth/login` — Authentication (email: `client@llyc.net`, password: `Portal2026!`)
- `GET /api/dashboard/metrics` — Dashboard metrics
- `GET /api/dashboard/activity` — Activity feed
- `GET /api/dashboard/cashflow` — Cash flow chart data
- `GET /api/invoices` — List invoices (query: `?status=`, `?search=`)
- `GET /api/invoices/:id` — Invoice detail with line items, comments, approval history
- `POST /api/invoices/:id/approve` — Approve invoice
- `POST /api/invoices/:id/reject` — Reject invoice
- `GET /api/documents` — List documents (query: `?category=`)
- `POST /api/documents/upload` — Upload document
- `GET /api/reports/summary` — Report summary
- `GET /api/reports/cashflow-chart` — Cash flow chart data
- `GET /api/reports/expenses-chart` — Expense breakdown data
- `GET /api/reports/revenue-chart` — Revenue by client data
- `GET /api/reports/budget-chart` — Budget vs actual data
- `GET /api/notifications` — User notifications

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: Development
- **Tech Stack**: Hono + TypeScript + Tailwind CSS (CDN) + Chart.js
- **Last Updated**: 2026-02-17
