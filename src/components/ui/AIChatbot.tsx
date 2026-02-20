import React, { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/utils';
import { MessageSquare, ChevronDown, ChevronUp, Send, Mic, X, Loader2 } from 'lucide-react';

// ── Evelyn's knowledge base for accounting queries ──
interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  timestamp: Date;
}

const EVELYN_RESPONSES: Record<string, string> = {
  greeting: "Hello! I'm **Evelyn**, your AI Accounting Manager. How may I assist you with your **accounting** needs today?",
  invoices: "I can help with invoices! Here's a quick overview:\n\n• **10 invoices** currently in the system\n• **$135,250** total value\n• **2 pending** approval, **1 overdue**, **1 disputed**\n\nWould you like me to walk you through the pending approvals, or help with a specific invoice?",
  payments: "Here's your payment summary:\n\n• **Recent payments this month:** $35,550\n• **Outstanding balance:** $57,000\n• **Next payment due:** March 1, 2026\n\nI recommend prioritizing the overdue invoice from **CloudNet Services** ($18,200). Shall I help you process it?",
  reports: "I can generate several reports for you:\n\n• **Profit & Loss** — Revenue vs. expenses summary\n• **Cash Flow Statement** — Inflows and outflows\n• **AR Aging Report** — Receivables by aging bucket\n• **AP Aging Report** — Payables by aging bucket\n\nGo to the **Reports** page and click **Generate** on any report. Need a custom report? I can help with that too!",
  vendors: "You currently work with **5 vendors**:\n\n1. **Acme Corp** — $27,800 (3 invoices)\n2. **Global Media** — $39,750 (2 invoices)\n3. **TechVision Inc** — $30,600 (2 invoices)\n4. **Design Studio** — $5,600 (1 invoice)\n5. **CloudNet Services** — $22,700 (2 invoices)\n\nWould you like details on any specific vendor?",
  overdue: "⚠️ You have **1 overdue invoice**:\n\n**INV-2026-005** from CloudNet Services\n• Amount: **$18,200**\n• Due: December 31, 2025\n• **50+ days overdue**\n\nI recommend reaching out to CloudNet immediately. Would you like me to draft a follow-up message?",
  approval: "You have **2 invoices pending approval**:\n\n1. **INV-2026-004** — Design Studio, $5,600 (Brand refresh)\n2. **INV-2026-006** — Acme Corp, $9,800 (Consulting)\n\nGo to each invoice detail page to review and approve. I can walk you through the approval workflow if needed.",
  documents: "Your document center has **10 files** across categories:\n\n• **W-9 Forms:** 2 files\n• **Contracts:** 2 files (MSA, SLA)\n• **Reports:** 2 files\n• **Tax:** 1 annual filing\n• **Receipts & Invoices:** 2 files\n• **Other:** 1 file (being processed)\n\nAll documents are AI-analyzed for key insights. Need to upload something new?",
  cashflow: "Your cash flow looks **positive** this month:\n\n• **Inflow:** $110,000\n• **Outflow:** $68,000\n• **Net:** +$42,000 ✅\n\nThis is a **15.7% improvement** over last month. The main drivers are payments received from Acme Corp and Global Media.",
  help: "Here's what I can help you with:\n\n• 📋 **Invoices** — Track, create, approve, or dispute invoices\n• 💰 **Payments** — Payment status and processing\n• 📊 **Reports** — Generate financial reports\n• 📁 **Documents** — Document management and AI insights\n• 🏢 **Vendors** — Vendor information and history\n• 💵 **Cash Flow** — Cash flow analysis\n• ⚠️ **Overdue** — Overdue invoice tracking\n• ✅ **Approvals** — Pending approval queue\n\nJust ask me anything!",
  settings: "Your account settings are available on the **Settings** page. You can configure:\n\n• **Notifications** — Which alerts you receive\n• **Security** — Two-factor authentication\n• **AI Agent** — Auto-approve threshold, auto-categorize, duplicate detection\n\nNeed me to change anything specific?",
  disputed: "You have **1 disputed invoice**:\n\n**INV-2026-008** from TechVision Inc\n• Amount: **$7,200**\n• Reason: Hours billed exceed agreed scope (12 extra hours)\n• TechVision has agreed to review and provide an updated invoice\n\nI recommend following up if no update is received by end of week.",
  default: "That's a great question! Let me think about that...\n\nI can help with **invoices**, **payments**, **reports**, **documents**, **vendors**, **cash flow**, **overdue items**, and **approvals**.\n\nCould you tell me more about what you're looking for? Or type **help** to see all my capabilities.",
};

function getEvelynResponse(input: string): string {
  const lower = input.toLowerCase().trim();

  if (/\b(hello|hi|hey|morning|afternoon|evening)\b/.test(lower)) return EVELYN_RESPONSES.greeting;
  if (/\b(help|what can you|capabilities|features)\b/.test(lower)) return EVELYN_RESPONSES.help;
  if (/\b(invoice|invoices|bill|billing)\b/.test(lower)) return EVELYN_RESPONSES.invoices;
  if (/\b(pay|payment|payments|paid|outstanding)\b/.test(lower)) return EVELYN_RESPONSES.payments;
  if (/\b(report|reports|p&l|profit|loss|financial)\b/.test(lower)) return EVELYN_RESPONSES.reports;
  if (/\b(vendor|vendors|supplier|suppliers)\b/.test(lower)) return EVELYN_RESPONSES.vendors;
  if (/\b(overdue|late|past due|delinquent)\b/.test(lower)) return EVELYN_RESPONSES.overdue;
  if (/\b(approv|pending|review|queue)\b/.test(lower)) return EVELYN_RESPONSES.approval;
  if (/\b(document|documents|file|upload|w-?9|contract)\b/.test(lower)) return EVELYN_RESPONSES.documents;
  if (/\b(cash\s*flow|inflow|outflow|net)\b/.test(lower)) return EVELYN_RESPONSES.cashflow;
  if (/\b(setting|settings|config|preference|notification)\b/.test(lower)) return EVELYN_RESPONSES.settings;
  if (/\b(disput|dispute|disputed)\b/.test(lower)) return EVELYN_RESPONSES.disputed;
  if (/\b(learn more|tell me|what|how|show me)\b/.test(lower)) return EVELYN_RESPONSES.help;

  return EVELYN_RESPONSES.default;
}

// ── Simple markdown-like renderer ──
function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    // Bold
    let parts = line.split(/\*\*(.*?)\*\*/g);
    const rendered = parts.map((part, j) =>
      j % 2 === 1
        ? <strong key={j} className="font-semibold text-navy-800">{part}</strong>
        : <span key={j}>{part}</span>
    );

    // Bullet points
    if (line.startsWith('• ') || line.startsWith('- ')) {
      return <div key={i} className="flex gap-1.5 ml-1"><span className="text-indigo-400 flex-shrink-0">•</span><span>{rendered}</span></div>;
    }
    // Numbered items
    if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^(\d+)\./)?.[1];
      return <div key={i} className="flex gap-1.5 ml-1"><span className="text-indigo-400 font-mono text-xs flex-shrink-0 mt-0.5">{num}.</span><span>{rendered}</span></div>;
    }
    // Empty line
    if (line.trim() === '') return <div key={i} className="h-2" />;

    return <div key={i}>{rendered}</div>;
  });
}

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: EVELYN_RESPONSES.greeting,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate typing delay (400-1200ms)
    const delay = 400 + Math.random() * 800;
    setTimeout(() => {
      const response = getEvelynResponse(text);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, delay);
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Quick action suggestions
  const suggestions = ['Invoices', 'Payments', 'Reports', 'Overdue', 'Help'];

  // ── Floating button when closed ──
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center group"
        aria-label="Open AI Assistant"
      >
        <div className="relative">
          <img
            src="/static/evelyn-avatar.png"
            alt="Evelyn AI"
            className="w-14 h-14 rounded-full object-cover border-2 border-white/30"
          />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        </div>
      </button>
    );
  }

  // ── Minimized header bar ──
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-fadeIn">
        <button
          onClick={() => setIsMinimized(false)}
          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-sm font-semibold text-navy-800 flex-1 text-left">Chatbot</span>
          <ChevronUp className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    );
  }

  // ── Full chat widget ──
  return (
    <div className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-fadeIn">
      {/* Header bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-gray-100">
        <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
          <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
        </div>
        <span className="text-sm font-semibold text-navy-800 flex-1">Chatbot</span>
        <button
          onClick={() => setIsMinimized(true)}
          className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors"
          aria-label="Minimize"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1 rounded hover:bg-gray-100 text-gray-400 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Avatar banner */}
      <div className="bg-gradient-to-br from-indigo-400 via-purple-400 to-indigo-500 px-5 py-5 flex items-center gap-4">
        <img
          src="/static/evelyn-avatar.png"
          alt="Evelyn AI"
          className="w-20 h-20 rounded-full object-cover border-3 border-white/30 shadow-lg flex-shrink-0"
        />
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-white">Evelyn</span>
            <span className="px-1.5 py-0.5 bg-navy-800 text-white text-[10px] font-bold rounded tracking-wider">AI</span>
          </div>
          <p className="text-white/90 text-sm mt-0.5">Accounting Manager</p>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-[200px] max-h-[320px] bg-white">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex',
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed',
                msg.role === 'user'
                  ? 'bg-gray-100 text-navy-800 rounded-br-md'
                  : 'bg-white border border-gray-100 text-navy-700 shadow-sm rounded-bl-md'
              )}
            >
              {renderMarkdown(msg.text)}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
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

      {/* Quick suggestions (show only if 1 message) */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => {
                setInput(s);
                setTimeout(() => {
                  const text = s;
                  const userMsg: ChatMessage = {
                    id: `user-${Date.now()}`,
                    role: 'user',
                    text,
                    timestamp: new Date(),
                  };
                  setMessages((prev) => [...prev, userMsg]);
                  setIsTyping(true);
                  setTimeout(() => {
                    const response = getEvelynResponse(text);
                    const botMsg: ChatMessage = {
                      id: `bot-${Date.now()}`,
                      role: 'assistant',
                      text: response,
                      timestamp: new Date(),
                    };
                    setMessages((prev) => [...prev, botMsg]);
                    setIsTyping(false);
                    setInput('');
                  }, 600);
                }, 50);
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-full border border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="px-3 py-3 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Evelyn anything..."
            className="flex-1 bg-transparent text-sm text-navy-800 placeholder:text-gray-400 outline-none"
            disabled={isTyping}
          />
          {input.trim() ? (
            <button
              onClick={handleSend}
              disabled={isTyping}
              className="w-8 h-8 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              className="w-8 h-8 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center transition-colors flex-shrink-0"
              aria-label="Voice input"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
