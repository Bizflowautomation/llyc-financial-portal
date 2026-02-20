import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/utils';
import {
  ChevronDown, ChevronUp, Send, X, Loader2,
  CheckCircle, AlertTriangle, Clock, Sparkles, Zap,
} from 'lucide-react';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'system';
  text: string;
  timestamp: Date;
  agentTag?: string;          // Which sub-agent is speaking
  workflowStep?: WorkflowStep;
  actionButtons?: ActionButton[];
}

interface ActionButton {
  label: string;
  action: string;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface WorkflowStep {
  agent: string;
  agentIcon: string;
  status: 'pending' | 'running' | 'complete' | 'error' | 'escalated';
  description: string;
  detail?: string;
}

interface WorkflowTask {
  id: string;
  agent: AgentType;
  status: 'queued' | 'processing' | 'complete' | 'escalated' | 'error';
  request: string;
  steps: WorkflowStep[];
  currentStep: number;
  createdAt: Date;
  result?: string;
}

type AgentType =
  | 'foc'           // Financial Operations Controller
  | 'invoiceflow'   // Invoice Processing
  | 'revenueflow'   // Revenue Management
  | 'cashguardian'  // Cash Management
  | 'expensetracker'// Expense Management
  | 'paymentaccel'  // Collections
  | 'insightgen';   // Financial Reporting

// ────────────────────────────────────────────────────────────
// Agent Definitions
// ────────────────────────────────────────────────────────────

const AGENTS: Record<AgentType, { name: string; icon: string; color: string; description: string }> = {
  foc:            { name: 'Evelyn (FOC)',       icon: '🧠', color: 'indigo',  description: 'Financial Operations Controller' },
  invoiceflow:    { name: 'InvoiceFlow',        icon: '📄', color: 'blue',    description: 'Invoice Processing Agent' },
  revenueflow:    { name: 'RevenueFlow',        icon: '💰', color: 'emerald', description: 'Revenue Management Agent' },
  cashguardian:   { name: 'CashGuardian',       icon: '🏦', color: 'cyan',    description: 'Cash Management Agent' },
  expensetracker: { name: 'ExpenseTracker',     icon: '💳', color: 'amber',   description: 'Expense Management Agent' },
  paymentaccel:   { name: 'PaymentAccelerator', icon: '⚡', color: 'orange',  description: 'Collections Agent' },
  insightgen:     { name: 'InsightGenerator',   icon: '📊', color: 'purple',  description: 'Financial Reporting Agent' },
};

// ────────────────────────────────────────────────────────────
// Request Classification + Workflow Generation
// ────────────────────────────────────────────────────────────

interface ClassifiedRequest {
  agent: AgentType;
  intent: string;
  confidence: number;
  parameters: Record<string, string>;
  escalation: boolean;
  escalationReason?: string;
}

function classifyRequest(input: string): ClassifiedRequest {
  const lower = input.toLowerCase().trim();

  // Invoice Processing
  if (/\b(invoice|bill|ap\b|accounts?\s*payable|three.?way\s*match|vendor\s*invoice|payment\s*batch)\b/.test(lower)) {
    const amount = lower.match(/\$?([\d,]+(?:\.\d{2})?)/)?.[1];
    const amountNum = amount ? parseFloat(amount.replace(/,/g, '')) : 0;
    return {
      agent: 'invoiceflow',
      intent: /\b(process|submit|enter|new)\b/.test(lower) ? 'process_invoice' :
              /\b(approv|review|pending)\b/.test(lower) ? 'approve_invoice' :
              /\b(match|3.?way|three.?way)\b/.test(lower) ? 'three_way_match' :
              /\b(pay|payment|batch)\b/.test(lower) ? 'payment_batch' : 'invoice_query',
      confidence: 0.92,
      parameters: { amount: amount || '', vendor: extractVendor(lower) },
      escalation: amountNum > 2500,
      escalationReason: amountNum > 2500 ? `Amount $${amount} exceeds $2,500 threshold` : undefined,
    };
  }

  // Revenue / AR
  if (/\b(revenue|ar\b|accounts?\s*receivable|customer\s*invoice|billing|receivable)\b/.test(lower)) {
    return {
      agent: 'revenueflow',
      intent: /\b(generate|create|send|new)\b/.test(lower) ? 'generate_invoice' :
              /\b(track|status|receiv)\b/.test(lower) ? 'track_payment' :
              /\b(aging|age|overdue)\b/.test(lower) ? 'ar_aging' : 'revenue_query',
      confidence: 0.89,
      parameters: { customer: extractCustomer(lower) },
      escalation: false,
    };
  }

  // Collections
  if (/\b(collect|overdue|past\s*due|delinquent|follow.?up|remind|chase|late\s*pay)\b/.test(lower)) {
    return {
      agent: 'paymentaccel',
      intent: /\b(remind|follow|chase|send)\b/.test(lower) ? 'send_reminder' :
              /\b(escalat|priorit)\b/.test(lower) ? 'escalate_collection' : 'collection_status',
      confidence: 0.88,
      parameters: {},
      escalation: /\b(escalat|dispute|legal)\b/.test(lower),
      escalationReason: /\b(legal)\b/.test(lower) ? 'Legal action mentioned — requires human review' : undefined,
    };
  }

  // Cash Management
  if (/\b(cash|bank|reconcil|balance|deposit|withdrawal|transfer|statement)\b/.test(lower)) {
    return {
      agent: 'cashguardian',
      intent: /\b(reconcil)\b/.test(lower) ? 'bank_reconciliation' :
              /\b(forecast|predict|project)\b/.test(lower) ? 'cash_forecast' :
              /\b(position|balance|status)\b/.test(lower) ? 'cash_position' : 'cash_query',
      confidence: 0.90,
      parameters: {},
      escalation: /\b(variance|discrepanc|unexplained)\b/.test(lower),
      escalationReason: /\b(variance|discrepanc)\b/.test(lower) ? 'Variance detected — requires human review' : undefined,
    };
  }

  // Expense Management
  if (/\b(expense|credit\s*card|receipt|reimburse|corporate\s*card|merchant|t&e|travel)\b/.test(lower)) {
    return {
      agent: 'expensetracker',
      intent: /\b(reconcil|match)\b/.test(lower) ? 'reconcile_expenses' :
              /\b(polic|violat|compli)\b/.test(lower) ? 'policy_check' :
              /\b(categoriz|classif)\b/.test(lower) ? 'categorize' : 'expense_query',
      confidence: 0.87,
      parameters: {},
      escalation: /\b(polic|violat)\b/.test(lower),
      escalationReason: /\b(violat)\b/.test(lower) ? 'Policy violation detected' : undefined,
    };
  }

  // Financial Reporting
  if (/\b(report|p&l|profit\s*(?:&|and)\s*loss|dashboard|metric|kpi|variance\s*analy|financial\s*statement|balance\s*sheet)\b/.test(lower)) {
    return {
      agent: 'insightgen',
      intent: /\b(p&l|profit|loss|income)\b/.test(lower) ? 'pl_report' :
              /\b(cash\s*flow)\b/.test(lower) ? 'cashflow_report' :
              /\b(balance\s*sheet)\b/.test(lower) ? 'balance_sheet' :
              /\b(variance|analy)\b/.test(lower) ? 'variance_analysis' :
              /\b(dashboard|kpi|metric)\b/.test(lower) ? 'dashboard' : 'custom_report',
      confidence: 0.91,
      parameters: {},
      escalation: false,
    };
  }

  // General / FOC
  return {
    agent: 'foc',
    intent: /\b(help|what can|capabilities)\b/.test(lower) ? 'help' :
            /\b(hi|hello|hey|morning)\b/.test(lower) ? 'greeting' :
            /\b(status|overview|summary)\b/.test(lower) ? 'status_overview' : 'general',
    confidence: 0.60,
    parameters: {},
    escalation: false,
  };
}

function extractVendor(text: string): string {
  const vendors = ['acme', 'global media', 'techvision', 'design studio', 'cloudnet'];
  for (const v of vendors) {
    if (text.includes(v)) return v.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  return '';
}

function extractCustomer(text: string): string {
  const match = text.match(/(?:customer|client|for)\s+([a-z]+(?:\s+[a-z]+)?)/i);
  return match ? match[1] : '';
}

// ────────────────────────────────────────────────────────────
// Workflow Simulation Engine
// ────────────────────────────────────────────────────────────

function generateWorkflowSteps(classified: ClassifiedRequest): WorkflowStep[] {
  const { agent, intent } = classified;

  const workflows: Record<string, WorkflowStep[]> = {
    // InvoiceFlow
    'invoiceflow:process_invoice': [
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Scanning invoice document', detail: 'Extracting data with Gemini Pro multimodal' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Validating vendor information', detail: 'Cross-referencing Supabase vendor master file' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Three-way matching', detail: 'Matching PO → Receipt → Invoice' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Routing for approval', detail: 'Checking amount thresholds and approval hierarchy' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Scheduling payment', detail: 'Adding to payment batch queue' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Updating AP reports', detail: 'Refreshing aging and cash flow projections' },
    ],
    'invoiceflow:approve_invoice': [
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Retrieving pending invoices', detail: 'Querying approval queue' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Validating approval authority', detail: 'Checking user role and spending limits' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Processing approval', detail: 'Updating status and notifying stakeholders' },
    ],
    'invoiceflow:payment_batch': [
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Collecting approved invoices', detail: 'Filtering by payment date and terms' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Verifying cash availability', detail: 'Checking account balances' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Generating payment file', detail: 'Creating bank-ready batch for review' },
    ],
    'invoiceflow:three_way_match': [
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Locating purchase order', detail: 'Searching PO database' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Matching receiving report', detail: 'Verifying goods/services received' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Comparing invoice to PO', detail: 'Checking quantities, prices, terms' },
      { agent: 'invoiceflow', agentIcon: '📄', status: 'pending', description: 'Variance analysis', detail: 'Flagging discrepancies > 3%' },
    ],

    // RevenueFlow
    'revenueflow:generate_invoice': [
      { agent: 'revenueflow', agentIcon: '💰', status: 'pending', description: 'Loading billing data', detail: 'Pulling from contracts & timesheets' },
      { agent: 'revenueflow', agentIcon: '💰', status: 'pending', description: 'Generating invoice', detail: 'Applying customer terms and rates' },
      { agent: 'revenueflow', agentIcon: '💰', status: 'pending', description: 'Revenue recognition check', detail: 'Validating ASC 606 compliance' },
      { agent: 'revenueflow', agentIcon: '💰', status: 'pending', description: 'Delivering invoice', detail: 'Sending via customer-preferred channel' },
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Setting collection schedule', detail: 'Configuring payment follow-up timeline' },
    ],
    'revenueflow:ar_aging': [
      { agent: 'revenueflow', agentIcon: '💰', status: 'pending', description: 'Calculating AR aging', detail: 'Bucketing: Current, 30, 60, 90, 120+ days' },
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Prioritizing collections', detail: 'Scoring by amount, age, customer history' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Generating aging report', detail: 'Creating detailed breakdown with recommendations' },
    ],

    // CashGuardian
    'cashguardian:bank_reconciliation': [
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Importing bank statement', detail: 'Processing latest transaction feed' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Auto-matching transactions', detail: 'Matching bank records to book entries' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Categorizing unknowns', detail: 'AI-powered classification of unmatched items' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Variance detection', detail: 'Flagging discrepancies > $50' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Reconciliation report', detail: 'Generating summary with exception list' },
    ],
    'cashguardian:cash_forecast': [
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Collecting cash data', detail: 'Aggregating AP, AR, and recurring items' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Running forecast model', detail: '7-day and 30-day rolling projections' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Generating forecast report', detail: 'Creating dashboard with confidence bands' },
    ],
    'cashguardian:cash_position': [
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Pulling account balances', detail: 'Querying all bank accounts' },
      { agent: 'cashguardian', agentIcon: '🏦', status: 'pending', description: 'Computing net position', detail: 'Available cash minus committed payments' },
    ],

    // ExpenseTracker
    'expensetracker:reconcile_expenses': [
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'Downloading card transactions', detail: 'Pulling latest corporate card feed' },
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'AI-categorizing expenses', detail: 'Classifying by merchant code and description' },
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'Matching receipts', detail: 'Cross-referencing employee submissions' },
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'Policy compliance check', detail: 'Validating against spending limits' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Expense report', detail: 'Generating reconciliation summary' },
    ],
    'expensetracker:policy_check': [
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'Loading policy rules', detail: 'Fetching category limits and restrictions' },
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'Scanning transactions', detail: 'Checking each against policy criteria' },
      { agent: 'expensetracker', agentIcon: '💳', status: 'pending', description: 'Generating violations report', detail: 'Listing flagged items with details' },
    ],

    // PaymentAccelerator
    'paymentaccel:send_reminder': [
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Identifying overdue accounts', detail: 'Scanning AR aging for past-due items' },
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Generating reminders', detail: 'Creating personalized communications' },
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Delivering messages', detail: 'Sending via email with tracking' },
    ],
    'paymentaccel:collection_status': [
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Loading collection queue', detail: 'Prioritizing by amount and age' },
      { agent: 'paymentaccel', agentIcon: '⚡', status: 'pending', description: 'Analyzing effectiveness', detail: 'Response rates and collection metrics' },
    ],

    // InsightGenerator
    'insightgen:pl_report': [
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Extracting financial data', detail: 'Consolidating revenue and expense records' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Calculating metrics', detail: 'Revenue, COGS, gross margin, net income' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Variance analysis', detail: 'Comparing to budget and prior period' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Generating narrative', detail: 'AI-written explanations of key variances' },
    ],
    'insightgen:dashboard': [
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Aggregating KPIs', detail: 'Revenue, margin, DSO, DPO, burn rate' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Building dashboard', detail: 'Creating executive summary view' },
    ],
    'insightgen:variance_analysis': [
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Loading actuals vs. budget', detail: 'Pulling data from all financial systems' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Calculating variances', detail: 'Line-by-line comparison' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'AI explanation', detail: 'Generating natural language explanations' },
      { agent: 'insightgen', agentIcon: '📊', status: 'pending', description: 'Recommendations', detail: 'Suggesting corrective actions' },
    ],
  };

  const key = `${agent}:${intent}`;
  return workflows[key] || [
    { agent, agentIcon: AGENTS[agent]?.icon || '🧠', status: 'pending', description: 'Processing request', detail: 'Analyzing and preparing response' },
    { agent, agentIcon: AGENTS[agent]?.icon || '🧠', status: 'pending', description: 'Generating results', detail: 'Compiling output' },
  ];
}

// Simulated result text after workflow completes
function generateWorkflowResult(classified: ClassifiedRequest): string {
  const { agent, intent } = classified;
  const key = `${agent}:${intent}`;

  const results: Record<string, string> = {
    'invoiceflow:process_invoice': '**Invoice processed successfully!**\n\n• Vendor validated against master file ✅\n• Three-way match: **PASS** ✅\n• Amount within approval threshold\n• Added to payment batch for **March 5, 2026**\n• AP aging report updated',
    'invoiceflow:approve_invoice': '**2 invoices pending your approval:**\n\n1. **INV-2026-004** — Design Studio, $5,600\n2. **INV-2026-006** — Acme Corp, $9,800\n\nBoth invoices have passed three-way matching. Navigate to **Invoices** page to approve.',
    'invoiceflow:payment_batch': '**Payment batch generated:**\n\n• 4 invoices totaling **$47,600**\n• Cash available: **$132,000** ✅\n• Batch file ready for bank upload\n\n⚠️ Requires human authorization before processing.',
    'invoiceflow:three_way_match': '**Three-way match results:**\n\n• PO #2026-042 located ✅\n• Receiving report confirmed ✅\n• Invoice amount matches PO: ✅\n• No variances detected\n\nInvoice cleared for approval routing.',
    'revenueflow:generate_invoice': '**Customer invoice generated:**\n\n• Invoice #INV-C-2026-015\n• Amount: $28,500.00\n• Terms: Net 30\n• Delivered via email ✅\n• Collection follow-up scheduled for Day 25',
    'revenueflow:ar_aging': '**AR Aging Summary:**\n\n• Current (0-30): **$45,200** (62%)\n• 31-60 days: **$18,400** (25%)\n• 61-90 days: **$7,200** (10%)\n• 90+ days: **$2,100** (3%)\n\nTotal outstanding: **$72,900**\nHighest priority: TechVision Inc ($7,200, 68 days)',
    'cashguardian:bank_reconciliation': '**Bank reconciliation complete:**\n\n• Transactions matched: **47 of 49**\n• 2 unmatched items flagged for review:\n  - $1,240.00 — Unknown ACH credit\n  - $89.50 — Unrecognized debit\n• Book-to-bank variance: **$0.00** ✅',
    'cashguardian:cash_forecast': '**Cash Forecast (next 30 days):**\n\n• Current balance: **$132,000**\n• Expected inflows: +$89,500\n• Scheduled outflows: -$67,200\n• Projected balance: **$154,300**\n\n✅ No cash shortfall expected. Comfort level: HIGH',
    'cashguardian:cash_position': '**Current Cash Position:**\n\n• Operating account: **$98,400**\n• Savings/Reserve: **$33,600**\n• Total available: **$132,000**\n• Committed payments: -$47,600\n• Net available: **$84,400**',
    'expensetracker:reconcile_expenses': '**Expense reconciliation complete:**\n\n• 23 transactions categorized\n• 21 receipts matched ✅\n• 2 missing receipts — notifications sent\n• 1 policy violation flagged:\n  - $580 dinner (limit: $500/person)\n• Total expenses: **$12,840**',
    'expensetracker:policy_check': '**Policy compliance scan results:**\n\n• 23 transactions scanned\n• **22 compliant** ✅\n• **1 violation** found:\n  - Employee: J. Martinez\n  - Merchant: Downtown Steakhouse\n  - Amount: $580 (limit $500)\n\nNotification sent to employee and manager.',
    'paymentaccel:send_reminder': '**Collection reminders sent:**\n\n• 3 overdue accounts identified\n• Reminder emails sent:\n  1. TechVision Inc — $7,200 (68 days) ⚠️\n  2. CloudNet Services — $2,100 (45 days)\n  3. Design Studio — $1,800 (32 days)\n\nFollow-up tracking activated.',
    'paymentaccel:collection_status': '**Collection Queue Status:**\n\n• Active accounts: 3\n• Avg days outstanding: 48\n• Collection rate (30d): **78%**\n• Total at risk: **$11,100**\n\nPriority action: TechVision Inc — recommend phone follow-up.',
    'insightgen:pl_report': '**P&L Summary (Feb 2026 MTD):**\n\n• Revenue: **$185,000** (+8% vs. budget)\n• COGS: **$74,000** (40% margin)\n• Operating Expenses: **$68,000**\n• Net Income: **$43,000** (23% margin)\n\n📈 Revenue up due to early Global Media payment. Expenses in line with budget.',
    'insightgen:dashboard': '**Executive Dashboard KPIs:**\n\n• Revenue (MTD): **$185,000** ↑8%\n• Gross Margin: **60%** ↑2pp\n• DSO: **34 days** ↓3 days\n• DPO: **28 days** (on target)\n• Cash Burn Rate: **$2,200/day**\n• Runway: **60 days**\n\nAll KPIs within healthy range ✅',
    'insightgen:variance_analysis': '**Variance Analysis (Feb 2026):**\n\n• Revenue: +$14,000 (8%) — favorable\n  *Early payment from Global Media*\n• Expenses: -$2,100 (3%) — favorable\n  *Software license renegotiation savings*\n• Net Impact: +$16,100 to bottom line\n\nNo variances exceed 3% threshold in any category.',
  };

  return results[key] || '**Request processed.** Results are available in the relevant section of the portal.';
}

// ────────────────────────────────────────────────────────────
// FOC Responses (when no specific agent is needed)
// ────────────────────────────────────────────────────────────

function getFOCResponse(intent: string): string {
  const responses: Record<string, string> = {
    greeting: "Hello! I'm **Evelyn**, your AI **Financial Operations Controller**.\n\nI coordinate a team of **6 specialized AI agents** to automate your accounting workflows:\n\n• 📄 **InvoiceFlow** — AP invoice processing\n• 💰 **RevenueFlow** — AR & billing\n• 🏦 **CashGuardian** — Cash management & reconciliation\n• 💳 **ExpenseTracker** — Expense compliance\n• ⚡ **PaymentAccelerator** — Collections\n• 📊 **InsightGenerator** — Financial reporting\n\nTell me what you need and I'll route it to the right agent!",

    help: "Here's everything I can orchestrate:\n\n**Invoice Processing** (InvoiceFlow)\n• Process new invoices, three-way matching, payment batches, approvals\n\n**Revenue & AR** (RevenueFlow)\n• Generate customer invoices, track payments, AR aging\n\n**Cash Management** (CashGuardian)\n• Bank reconciliation, cash position, cash flow forecasting\n\n**Expenses** (ExpenseTracker)\n• Reconcile corporate cards, policy compliance, categorization\n\n**Collections** (PaymentAccelerator)\n• Payment reminders, collection prioritization, follow-ups\n\n**Reporting** (InsightGenerator)\n• P&L reports, dashboards, variance analysis, KPIs\n\nJust describe what you need in plain English!",

    status_overview: "**System Status Overview:**\n\n• 📄 InvoiceFlow: **2 pending approvals**, 0 errors\n• 💰 RevenueFlow: **$72,900 outstanding AR**\n• 🏦 CashGuardian: **$132,000 available cash**\n• 💳 ExpenseTracker: **1 policy violation** flagged\n• ⚡ PaymentAccelerator: **3 overdue accounts**\n• 📊 InsightGenerator: All reports current ✅\n\n**Escalation Queue:** 1 item (TechVision dispute)\n\nAll agents operational. What would you like me to handle?",

    general: "I can help with that! To route your request to the right agent, could you tell me more specifically what you need?\n\nFor example:\n• \"Process this invoice from Acme Corp\"\n• \"Run a bank reconciliation\"\n• \"Send payment reminders to overdue accounts\"\n• \"Generate a P&L report\"\n• \"Check cash flow forecast\"\n• \"Reconcile corporate card expenses\"",
  };

  return responses[intent] || responses.general;
}

// ────────────────────────────────────────────────────────────
// Simple Markdown Renderer
// ────────────────────────────────────────────────────────────

function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    let parts = line.split(/\*\*(.*?)\*\*/g);
    const rendered = parts.map((part, j) =>
      j % 2 === 1
        ? <strong key={j} className="font-semibold text-navy-800">{part}</strong>
        : <span key={j}>{part}</span>
    );

    if (line.startsWith('• ') || line.startsWith('- ')) {
      return <div key={i} className="flex gap-1.5 ml-1"><span className="text-indigo-400 flex-shrink-0">•</span><span>{rendered}</span></div>;
    }
    if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^(\d+)\./)?.[1];
      return <div key={i} className="flex gap-1.5 ml-1"><span className="text-indigo-400 font-mono text-xs flex-shrink-0 mt-0.5">{num}.</span><span>{rendered}</span></div>;
    }
    if (line.trim().startsWith('*') && line.trim().endsWith('*') && !line.includes('**')) {
      return <div key={i} className="text-gray-500 italic text-xs">{line.replace(/\*/g, '')}</div>;
    }
    if (line.trim() === '') return <div key={i} className="h-2" />;
    return <div key={i}>{rendered}</div>;
  });
}

// ────────────────────────────────────────────────────────────
// Main Component
// ────────────────────────────────────────────────────────────

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: getFOCResponse('greeting'),
      timestamp: new Date(),
      agentTag: 'foc',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowTask | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeWorkflow, scrollToBottom]);

  // Simulate workflow step progression
  const runWorkflow = useCallback((task: WorkflowTask, classified: ClassifiedRequest) => {
    let step = 0;
    const totalSteps = task.steps.length;

    const advance = () => {
      if (step < totalSteps) {
        // Mark current step as running
        setActiveWorkflow((prev) => {
          if (!prev) return null;
          const newSteps = [...prev.steps];
          if (step > 0) newSteps[step - 1] = { ...newSteps[step - 1], status: 'complete' };
          newSteps[step] = { ...newSteps[step], status: 'running' };
          return { ...prev, steps: newSteps, currentStep: step };
        });
        step++;
        setTimeout(advance, 800 + Math.random() * 600);
      } else {
        // All steps complete
        setActiveWorkflow((prev) => {
          if (!prev) return null;
          const newSteps = [...prev.steps];
          newSteps[totalSteps - 1] = { ...newSteps[totalSteps - 1], status: classified.escalation ? 'escalated' : 'complete' };
          return { ...prev, steps: newSteps, status: classified.escalation ? 'escalated' : 'complete' };
        });

        // Post the result message
        setTimeout(() => {
          const resultText = generateWorkflowResult(classified);
          const escalationNote = classified.escalation
            ? `\n\n⚠️ **ESCALATED TO HUMAN REVIEW**\n${classified.escalationReason}\n\nThis task has been added to the review queue.`
            : '';

          const resultMsg: ChatMessage = {
            id: `result-${Date.now()}`,
            role: 'assistant',
            text: resultText + escalationNote,
            timestamp: new Date(),
            agentTag: classified.agent,
          };
          setMessages((prev) => [...prev, resultMsg]);
          setActiveWorkflow(null);
          setIsTyping(false);
        }, 600);
      }
    };

    setTimeout(advance, 500);
  }, []);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Classify the request
    const classified = classifyRequest(text);

    // If it's a FOC-level query (greeting, help, status), respond directly
    if (classified.agent === 'foc') {
      setTimeout(() => {
        const response = getFOCResponse(classified.intent);
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: response,
          timestamp: new Date(),
          agentTag: 'foc',
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
      }, 400 + Math.random() * 400);
      return;
    }

    // Route to agent — show routing message then start workflow
    const agentInfo = AGENTS[classified.agent];
    setTimeout(() => {
      const routeMsg: ChatMessage = {
        id: `route-${Date.now()}`,
        role: 'system',
        text: `Routing to **${agentInfo.name}** (${agentInfo.description})...\nConfidence: ${Math.round(classified.confidence * 100)}% match`,
        timestamp: new Date(),
        agentTag: classified.agent,
      };
      setMessages((prev) => [...prev, routeMsg]);

      // Start workflow
      const steps = generateWorkflowSteps(classified);
      const task: WorkflowTask = {
        id: `task-${Date.now()}`,
        agent: classified.agent,
        status: 'processing',
        request: text,
        steps,
        currentStep: 0,
        createdAt: new Date(),
      };
      setActiveWorkflow(task);
      runWorkflow(task, classified);
    }, 300);
  }, [input, isTyping, runWorkflow]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestions = [
    'Process an invoice',
    'Cash position',
    'AR aging report',
    'Reconcile expenses',
    'Send reminders',
    'P&L report',
    'System status',
  ];

  // Reset minimized state when reopening
  const handleOpen = () => {
    setIsMinimized(false);
    setIsOpen(true);
  };

  // ── Floating button ──
  if (!isOpen) {
    return (
      <button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center"
        aria-label="Open AI Assistant"
      >
        <div className="relative">
          <img
            src="/static/evelyn-avatar.png"
            alt="Evelyn AI"
            className="w-14 h-14 rounded-full object-cover border-2 border-white/30"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
              (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl">🧠</div>';
            }}
          />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        </div>
      </button>
    );
  }

  // ── Minimized ──
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-fadeIn">
        <button
          onClick={() => setIsMinimized(false)}
          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-sm font-semibold text-navy-800 flex-1 text-left">Evelyn — FOC</span>
          {activeWorkflow && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />}
          <ChevronUp className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    );
  }

  // ── Full chat ──
  return (
    <div className="fixed bottom-6 right-6 z-50 w-[400px] max-h-[650px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-gray-100">
        <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0 text-sm">
          🧠
        </div>
        <div className="flex-1">
          <span className="text-sm font-semibold text-navy-800">Evelyn</span>
          <span className="text-[10px] text-indigo-500 ml-1.5 font-medium">Financial Operations Controller</span>
        </div>
        <button onClick={() => setIsMinimized(true)} className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors" aria-label="Minimize">
          <ChevronDown className="w-4 h-4" />
        </button>
        <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Avatar banner */}
      <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 px-5 py-4 flex items-center gap-4">
        <img
          src="/static/evelyn-avatar.png"
          alt="Evelyn AI"
          className="w-16 h-16 rounded-full object-cover border-2 border-white/30 shadow-lg flex-shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-white">Evelyn</span>
            <span className="px-1.5 py-0.5 bg-white/20 text-white text-[10px] font-bold rounded tracking-wider">FOC</span>
          </div>
          <p className="text-white/80 text-xs mt-0.5">Orchestrating 6 AI Agents</p>
          <div className="flex gap-1 mt-1.5">
            {Object.entries(AGENTS).filter(([k]) => k !== 'foc').map(([key, a]) => (
              <span key={key} className="text-xs" title={a.description}>{a.icon}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-[180px] max-h-[300px] bg-white">
        {messages.map((msg) => {
          const agent = msg.agentTag ? AGENTS[msg.agentTag as AgentType] : null;
          return (
            <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                'max-w-[88%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed',
                msg.role === 'user'
                  ? 'bg-gray-100 text-navy-800 rounded-br-md'
                  : msg.role === 'system'
                    ? 'bg-indigo-50 border border-indigo-100 text-indigo-800 rounded-bl-md'
                    : 'bg-white border border-gray-100 text-navy-700 shadow-sm rounded-bl-md'
              )}>
                {agent && msg.role !== 'user' && (
                  <div className="flex items-center gap-1.5 mb-1.5 text-[10px] font-semibold text-indigo-500 uppercase tracking-wide">
                    <span>{agent.icon}</span>
                    <span>{agent.name}</span>
                  </div>
                )}
                {renderMarkdown(msg.text)}
              </div>
            </div>
          );
        })}

        {/* Active Workflow Progress */}
        {activeWorkflow && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-navy-800">
              <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
              Workflow in progress...
            </div>
            {activeWorkflow.steps.map((step, i) => (
              <div key={i} className={cn(
                'flex items-start gap-2 text-xs px-2 py-1.5 rounded-lg transition-all',
                step.status === 'running' ? 'bg-indigo-50 border border-indigo-100' :
                step.status === 'complete' ? 'bg-green-50' :
                step.status === 'escalated' ? 'bg-amber-50 border border-amber-100' :
                'bg-transparent'
              )}>
                <span className="flex-shrink-0 mt-0.5">
                  {step.status === 'complete' ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> :
                   step.status === 'running' ? <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" /> :
                   step.status === 'escalated' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> :
                   <Clock className="w-3.5 h-3.5 text-gray-300" />}
                </span>
                <div className="flex-1 min-w-0">
                  <span className={cn(
                    'font-medium',
                    step.status === 'complete' ? 'text-green-700' :
                    step.status === 'running' ? 'text-indigo-700' :
                    'text-gray-400'
                  )}>
                    {step.agentIcon} {step.description}
                  </span>
                  {step.status === 'running' && step.detail && (
                    <p className="text-[10px] text-indigo-500 mt-0.5">{step.detail}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Typing indicator */}
        {isTyping && !activeWorkflow && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions (only on first message) */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => {
                // Directly send the suggestion text without relying on state
                if (isTyping) return;
                const userMsg: ChatMessage = { id: `user-${Date.now()}`, role: 'user', text: s, timestamp: new Date() };
                setMessages((prev) => [...prev, userMsg]);
                setInput('');
                setIsTyping(true);

                const classified = classifyRequest(s);
                if (classified.agent === 'foc') {
                  setTimeout(() => {
                    const botMsg: ChatMessage = { id: `bot-${Date.now()}`, role: 'assistant', text: getFOCResponse(classified.intent), timestamp: new Date(), agentTag: 'foc' };
                    setMessages((prev) => [...prev, botMsg]);
                    setIsTyping(false);
                  }, 500);
                } else {
                  const agentInfo = AGENTS[classified.agent];
                  setTimeout(() => {
                    const routeMsg: ChatMessage = { id: `route-${Date.now()}`, role: 'system', text: `Routing to **${agentInfo.name}**...\nConfidence: ${Math.round(classified.confidence * 100)}%`, timestamp: new Date(), agentTag: classified.agent };
                    setMessages((prev) => [...prev, routeMsg]);
                    const steps = generateWorkflowSteps(classified);
                    const task: WorkflowTask = { id: `task-${Date.now()}`, agent: classified.agent, status: 'processing', request: s, steps, currentStep: 0, createdAt: new Date() };
                    setActiveWorkflow(task);
                    runWorkflow(task, classified);
                  }, 400);
                }
              }}
              className="px-3 py-1.5 text-[11px] font-medium rounded-full border border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-3 py-3 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you need..."
            className="flex-1 bg-transparent text-sm text-navy-800 placeholder:text-gray-400 outline-none"
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={isTyping || !input.trim()}
            className="w-8 h-8 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
            aria-label="Send message"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-1.5">
          Evelyn routes to 6 AI agents • Escalates above $2,500 threshold
        </p>
      </div>
    </div>
  );
}
