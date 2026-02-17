import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { mockInvoices } from '@/data/mock';
import { formatCurrency, formatDate, formatRelativeTime, cn } from '@/utils';
import {
  ArrowLeft, Download, MessageSquare, CheckCircle, Clock,
  FileText, Send, AlertTriangle, Sparkles, Paperclip, User,
} from 'lucide-react';

const approvalSteps = [
  { label: 'Submitted', icon: Send },
  { label: 'Under Review', icon: Clock },
  { label: 'Manager Approval', icon: User },
  { label: 'Finance Approval', icon: CheckCircle },
  { label: 'Processed', icon: CheckCircle },
];

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const invoice = mockInvoices.find((i) => i.id === id);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(invoice?.comments || []);

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <FileText className="w-12 h-12 text-content-muted mb-3" />
        <p className="text-lg font-semibold text-content-primary">Invoice not found</p>
        <Button variant="ghost" onClick={() => navigate('/invoices')} className="mt-4">
          Back to Invoices
        </Button>
      </div>
    );
  }

  const addComment = () => {
    if (!newComment.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: 'c' + Date.now(),
        userId: 'u1',
        userName: 'Sarah Mitchell',
        text: newComment,
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewComment('');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/invoices')}
            className="p-2 -ml-2 rounded-lg text-content-secondary hover:bg-gray-100 transition-colors"
            aria-label="Back to invoices"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-content-primary font-mono">{invoice.number}</h1>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-sm text-content-tertiary">{invoice.vendor} • {invoice.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>
            Download PDF
          </Button>
          {invoice.status === 'pending' && (
            <Button size="sm" icon={<CheckCircle className="w-3.5 h-3.5" />}>
              Approve
            </Button>
          )}
          {invoice.status === 'overdue' && (
            <Button variant="danger" size="sm" icon={<AlertTriangle className="w-3.5 h-3.5" />}>
              Send Reminder
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Invoice details card */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 border-b border-gray-100">
              <div>
                <p className="text-xs text-content-tertiary font-medium">Amount</p>
                <p className="text-lg font-bold text-content-primary font-mono mt-0.5">{formatCurrency(invoice.amount)}</p>
              </div>
              <div>
                <p className="text-xs text-content-tertiary font-medium">Issue Date</p>
                <p className="text-sm font-medium text-content-primary mt-0.5">{formatDate(invoice.issueDate)}</p>
              </div>
              <div>
                <p className="text-xs text-content-tertiary font-medium">Due Date</p>
                <p className="text-sm font-medium text-content-primary mt-0.5">{formatDate(invoice.dueDate)}</p>
              </div>
              <div>
                <p className="text-xs text-content-tertiary font-medium">Currency</p>
                <p className="text-sm font-medium text-content-primary mt-0.5">{invoice.currency}</p>
              </div>
            </div>

            {/* Line items */}
            <div className="p-5">
              <h3 className="text-sm font-semibold text-content-primary mb-3">Line Items</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left text-xs font-semibold text-content-tertiary uppercase pb-2">Description</th>
                      <th className="text-right text-xs font-semibold text-content-tertiary uppercase pb-2">Qty</th>
                      <th className="text-right text-xs font-semibold text-content-tertiary uppercase pb-2">Unit Price</th>
                      <th className="text-right text-xs font-semibold text-content-tertiary uppercase pb-2">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {invoice.lineItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 text-sm text-content-primary">{item.description}</td>
                        <td className="py-2.5 text-sm text-content-secondary text-right font-mono">{item.quantity}</td>
                        <td className="py-2.5 text-sm text-content-secondary text-right font-mono">{formatCurrency(item.unitPrice)}</td>
                        <td className="py-2.5 text-sm font-medium text-content-primary text-right font-mono">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-gray-200">
                      <td colSpan={3} className="py-3 text-sm font-semibold text-content-primary text-right">Total</td>
                      <td className="py-3 text-lg font-bold text-content-primary text-right font-mono">{formatCurrency(invoice.amount)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* Document preview placeholder */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card p-5">
            <h3 className="text-sm font-semibold text-content-primary mb-3">Document Preview</h3>
            <div className="aspect-[8.5/11] bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center">
              <div className="text-center">
                <FileText className="w-12 h-12 text-content-muted mx-auto mb-2" />
                <p className="text-sm text-content-tertiary">PDF Preview</p>
                <p className="text-xs text-content-muted mt-1">{invoice.number}.pdf</p>
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-content-tertiary" />
              <h3 className="text-sm font-semibold text-content-primary">Comments ({comments.length})</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {comments.map((c) => (
                <div key={c.id} className="px-5 py-3.5">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-navy-700 text-white flex items-center justify-center text-[10px] font-semibold">
                      {c.userName.split(' ').map((w) => w[0]).join('')}
                    </div>
                    <span className="text-sm font-medium text-content-primary">{c.userName}</span>
                    <span className="text-xs text-content-muted">{formatRelativeTime(c.createdAt)}</span>
                  </div>
                  <p className="text-sm text-content-secondary ml-8">{c.text}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addComment()}
                  placeholder="Add a comment..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all"
                />
                <Button size="sm" onClick={addComment} disabled={!newComment.trim()}>
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Approval workflow */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card p-5">
            <h3 className="text-sm font-semibold text-content-primary mb-4">Approval Workflow</h3>
            <div className="space-y-0">
              {approvalSteps.map((step, i) => {
                const isComplete = i < invoice.approvalStep;
                const isCurrent = i === invoice.approvalStep;
                return (
                  <div key={step.label} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all',
                          isComplete ? 'bg-success text-white border-success' :
                          isCurrent ? 'bg-white text-brand-red border-brand-red animate-pulseDot' :
                          'bg-white text-content-muted border-gray-200'
                        )}
                      >
                        <step.icon className="w-4 h-4" />
                      </div>
                      {i < approvalSteps.length - 1 && (
                        <div className={cn('w-0.5 h-6', isComplete ? 'bg-success' : 'bg-gray-200')} />
                      )}
                    </div>
                    <div className="pt-1">
                      <p className={cn(
                        'text-sm font-medium',
                        isComplete ? 'text-success' : isCurrent ? 'text-brand-red' : 'text-content-muted'
                      )}>
                        {step.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg border border-purple-200 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-purple-900">AI Insights</h3>
            </div>
            <ul className="space-y-2 text-sm text-purple-800">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-success mt-0.5 flex-shrink-0" />
                <span>Amount matches purchase order within 2% tolerance</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-success mt-0.5 flex-shrink-0" />
                <span>Vendor verified and in good standing</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-warning mt-0.5 flex-shrink-0" />
                <span>Payment terms differ from contract (Net-30 vs Net-45)</span>
              </li>
            </ul>
          </div>

          {/* Related documents */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-card p-5">
            <h3 className="text-sm font-semibold text-content-primary mb-3">Related Documents</h3>
            <div className="space-y-2">
              {[
                { name: `${invoice.number}.pdf`, type: 'Invoice' },
                { name: `PO-${invoice.number.split('-')[2]}.pdf`, type: 'Purchase Order' },
                { name: `Receipt-${invoice.vendorId}.pdf`, type: 'Receipt' },
              ].map((doc) => (
                <div key={doc.name} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                  <Paperclip className="w-4 h-4 text-content-muted" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-content-primary truncate">{doc.name}</p>
                    <p className="text-xs text-content-muted">{doc.type}</p>
                  </div>
                  <Download className="w-3.5 h-3.5 text-content-muted" />
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          {invoice.tags && invoice.tags.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 shadow-card p-5">
              <h3 className="text-sm font-semibold text-content-primary mb-3">Tags</h3>
              <div className="flex flex-wrap gap-1.5">
                {invoice.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 text-xs bg-gray-100 text-content-secondary rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
