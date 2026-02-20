import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { FileUpload } from '@/components/forms/FileUpload';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocuments, useDeleteDocument, useUploadDocument } from '@/hooks/useApi';
import { documentService } from '@/services/documentService';
import { formatFileSize, formatDate, cn } from '@/utils';
import type { Document, DocumentCategory } from '@/types';
import {
  Grid3X3, List, Search, FileText, Image, FileSpreadsheet,
  File, Download, Trash2, CheckCircle, Loader2, AlertCircle,
  FolderOpen, Eye, MoreVertical, Sparkles, X, FolderInput,
  RefreshCw,
} from 'lucide-react';

const categories: { value: DocumentCategory | 'all'; label: string; icon: React.FC<{ className?: string }> }[] = [
  { value: 'all', label: 'All Files', icon: FolderOpen },
  { value: 'invoices', label: 'Invoices', icon: FileText },
  { value: 'receipts', label: 'Receipts', icon: FileText },
  { value: 'contracts', label: 'Contracts', icon: FileText },
  { value: 'w9', label: 'W-9s', icon: FileText },
  { value: 'tax', label: 'Tax', icon: FileSpreadsheet },
  { value: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { value: 'other', label: 'Other', icon: File },
];

export function DocumentsPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [category, setCategory] = useState<DocumentCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Modals
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);
  const [moveCategoryDoc, setMoveCategoryDoc] = useState<Document | null>(null);
  const [moveTarget, setMoveTarget] = useState<DocumentCategory>('other');

  // Context menu
  const [contextMenu, setContextMenu] = useState<{ docId: string; x: number; y: number } | null>(null);
  const contextRef = useRef<HTMLDivElement>(null);

  // Always fetch ALL documents (no server-side category filter) so counts are accurate
  const { data: documents = [], isLoading, refetch } = useDocuments();
  const deleteMutation = useDeleteDocument();
  const uploadMutation = useUploadDocument();

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Close context menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (contextRef.current && !contextRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    if (contextMenu) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [contextMenu]);

  // Filter by category + search (client-side)
  const filtered = useMemo(() => {
    let result = [...documents];
    // Category filter
    if (category !== 'all') {
      result = result.filter(d => d.category === category);
    }
    // Search filter
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((d) =>
        d.name.toLowerCase().includes(q) ||
        (d.uploadedBy || '').toLowerCase().includes(q) ||
        (d.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [documents, category, search]);

  // Stats based on ALL documents (not filtered)
  const stats = useMemo(() => {
    const total = documents.length;
    const totalSize = documents.reduce((s, d) => s + d.size, 0);
    const aiReady = documents.filter(d => d.aiStatus === 'complete').length;
    const processing = documents.filter(d => d.aiStatus === 'processing' || d.status === 'processing').length;
    return { total, totalSize, aiReady, processing };
  }, [documents]);

  // Category counts for badges (computed from ALL docs)
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: documents.length };
    for (const doc of documents) {
      counts[doc.category] = (counts[doc.category] || 0) + 1;
    }
    return counts;
  }, [documents]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((d) => d.id)));
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDeleteIds) return;
    let successCount = 0;
    for (const id of confirmDeleteIds) {
      try {
        await deleteMutation.mutateAsync(id);
        successCount++;
      } catch { /* ignore individual failures */ }
    }
    setSelectedIds(new Set());
    setConfirmDeleteIds(null);
    if (successCount > 0) {
      showToast(`${successCount} document${successCount > 1 ? 's' : ''} deleted`, 'success');
    }
    // Refetch after short delay to let state settle
    setTimeout(() => refetch(), 300);
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;
    setConfirmDeleteIds(Array.from(selectedIds));
  };

  const handleDeleteSingle = (id: string) => {
    setConfirmDeleteIds([id]);
    setContextMenu(null);
  };

  const handleUpload = (files: File[]) => {
    files.forEach((file) => {
      const uploadCategory = category !== 'all' ? category : 'other';
      uploadMutation.mutate(
        { file, category: uploadCategory },
        {
          onSuccess: () => {
            // Delay toast so FileUpload progress animation finishes first
            setTimeout(() => {
              showToast(`"${file.name}" uploaded successfully`, 'success');
              refetch();
            }, 2500);
          },
          onError: () => {
            showToast(`Failed to upload "${file.name}"`, 'error');
          },
        }
      );
    });
  };

  const handleMoveCategory = async () => {
    if (!moveCategoryDoc) return;
    try {
      await documentService.updateCategory(moveCategoryDoc.id, moveTarget);
      showToast(`"${moveCategoryDoc.name}" moved to ${moveTarget}`, 'success');
    } catch {
      showToast(`Failed to move "${moveCategoryDoc.name}"`, 'error');
    }
    setMoveCategoryDoc(null);
    setTimeout(() => refetch(), 300);
  };

  const handleDownloadDoc = (doc: Document) => {
    // In demo mode, create a text file with document info
    const content = [
      `Document: ${doc.name}`,
      `Category: ${doc.category}`,
      `Size: ${formatFileSize(doc.size)}`,
      `Uploaded: ${doc.uploadedAt}`,
      `Uploaded By: ${doc.uploadedBy}`,
      `Status: ${doc.status}`,
      `AI Status: ${doc.aiStatus || 'N/A'}`,
      `AI Insights: ${doc.aiInsights || 'N/A'}`,
      `Tags: ${(doc.tags || []).join(', ') || 'None'}`,
      '',
      '---',
      'Note: This is a demo download. In production, the actual file would be downloaded from Supabase Storage.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.name.replace(/\.[^.]+$/, '') + '_info.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${doc.name}"`, 'success');
    setContextMenu(null);
  };

  const handleDownloadSelected = () => {
    selectedIds.forEach((id) => {
      const doc = documents.find(d => d.id === id);
      if (doc) handleDownloadDoc(doc);
    });
  };

  const openContextMenu = (e: React.MouseEvent, docId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    // Position menu to the left of button, but clamp to viewport bounds
    const menuWidth = 176; // w-44 = 11rem = 176px
    let x = rect.right - menuWidth;
    if (x < 8) x = 8;
    if (x + menuWidth > window.innerWidth - 8) x = window.innerWidth - menuWidth - 8;
    let y = rect.bottom + 4;
    // If near bottom of viewport, open above
    if (y + 200 > window.innerHeight) {
      y = rect.top - 200;
      if (y < 8) y = 8;
    }
    setContextMenu({ docId, x, y });
  };

  const getDocIcon = (type: string, size: 'sm' | 'lg' = 'lg') => {
    const cls = size === 'sm' ? 'w-5 h-5' : 'w-8 h-8';
    if (type.includes('pdf')) return <FileText className={cn(cls, 'text-red-500')} />;
    if (type.startsWith('image')) return <Image className={cn(cls, 'text-purple-500')} />;
    if (type.includes('spreadsheet') || type.includes('excel') || type.includes('csv'))
      return <FileSpreadsheet className={cn(cls, 'text-green-500')} />;
    return <File className={cn(cls, 'text-blue-500')} />;
  };

  const aiStatusBadge = (status?: string) => {
    if (!status) return null;
    switch (status) {
      case 'complete':
        return <span className="inline-flex items-center gap-1 text-xs text-success"><CheckCircle className="w-3 h-3" /> AI Ready</span>;
      case 'processing':
        return <span className="inline-flex items-center gap-1 text-xs text-blue-600"><Loader2 className="w-3 h-3 animate-spin" /> Processing</span>;
      case 'pending':
        return <span className="inline-flex items-center gap-1 text-xs text-amber-600"><Sparkles className="w-3 h-3" /> Queued</span>;
      case 'failed':
        return <span className="inline-flex items-center gap-1 text-xs text-danger"><AlertCircle className="w-3 h-3" /> Failed</span>;
      default:
        return null;
    }
  };

  const contextDoc = contextMenu ? documents.find(d => d.id === contextMenu.docId) : null;

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Toast */}
      {toast && (
        <div className={cn(
          'fixed top-4 right-4 z-[60] px-4 py-3 rounded-lg shadow-elevated flex items-center gap-2 animate-slideIn',
          toast.type === 'success' ? 'bg-success text-white' : 'bg-danger text-white'
        )}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-content-tertiary font-medium">Total Documents</p>
            <FolderOpen className="w-4 h-4 text-content-muted" />
          </div>
          <p className="text-xl font-bold text-content-primary">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-content-tertiary font-medium">Total Size</p>
            <File className="w-4 h-4 text-content-muted" />
          </div>
          <p className="text-xl font-bold text-content-primary">{formatFileSize(stats.totalSize)}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-content-tertiary font-medium">AI Analyzed</p>
            <Sparkles className="w-4 h-4 text-content-muted" />
          </div>
          <p className="text-xl font-bold text-success">{stats.aiReady}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-content-tertiary font-medium">Processing</p>
            <Loader2 className="w-4 h-4 text-content-muted" />
          </div>
          <p className="text-xl font-bold text-blue-600">{stats.processing}</p>
        </div>
      </div>

      {/* Upload area */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-content-primary">Upload Documents</h3>
          <Button variant="ghost" size="sm" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={() => refetch()}>
            Refresh
          </Button>
        </div>
        <FileUpload onUpload={handleUpload} />
      </div>

      {/* Toolbar + Content */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-card">
        <div className="p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
              <input
                type="text"
                placeholder="Search documents by name, uploader, or tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all"
              />
            </div>
            <div className="flex gap-2">
              {selectedIds.size > 0 && (
                <>
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />} onClick={handleDownloadSelected}>
                    Download ({selectedIds.size})
                  </Button>
                  <Button variant="danger" size="sm" icon={<Trash2 className="w-3.5 h-3.5" />} onClick={handleDeleteSelected}>
                    Delete ({selectedIds.size})
                  </Button>
                </>
              )}
              <div className="flex bg-gray-100 rounded-md p-0.5">
                <button
                  onClick={() => setView('grid')}
                  className={cn('p-1.5 rounded', view === 'grid' ? 'bg-white shadow-sm' : 'text-content-muted hover:text-content-secondary')}
                  aria-label="Grid view"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setView('list')}
                  className={cn('p-1.5 rounded', view === 'list' ? 'bg-white shadow-sm' : 'text-content-muted hover:text-content-secondary')}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => {
              const count = categoryCounts[c.value] || 0;
              return (
                <button
                  key={c.value}
                  onClick={() => { setCategory(c.value); setSelectedIds(new Set()); }}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded-full transition-all border flex items-center gap-1.5',
                    category === c.value
                      ? 'bg-navy-700 text-white border-navy-700'
                      : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                  )}
                >
                  <c.icon className="w-3 h-3" />
                  {c.label}
                  {count > 0 && (
                    <span className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded-full',
                      category === c.value ? 'bg-white/20 text-white' : 'bg-gray-100 text-content-muted'
                    )}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4 pt-0">
            {[...Array(10)].map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-lg" />
            ))}
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4 pt-0">
            {filtered.map((doc) => (
              <div
                key={doc.id}
                className={cn(
                  'group relative bg-white border rounded-lg overflow-hidden hover:shadow-card-hover transition-all cursor-pointer',
                  selectedIds.has(doc.id) ? 'border-brand-red ring-2 ring-brand-red/20' : 'border-gray-200'
                )}
                onClick={() => setPreviewDoc(doc)}
              >
                <div className="absolute top-2 left-2 z-10" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(doc.id)}
                    onChange={() => toggleSelect(doc.id)}
                    className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/20"
                  />
                </div>
                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="p-1 bg-white/90 rounded-md shadow-sm hover:bg-white text-content-muted"
                    onClick={(e) => openContextMenu(e, doc.id)}
                    aria-label="More options"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="aspect-square bg-gray-50 flex items-center justify-center p-4 relative">
                  {getDocIcon(doc.type)}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex gap-1">
                      <button className="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50" aria-label="Preview" onClick={(e) => { e.stopPropagation(); setPreviewDoc(doc); }}>
                        <Eye className="w-4 h-4 text-content-secondary" />
                      </button>
                      <button className="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50" aria-label="Download" onClick={(e) => { e.stopPropagation(); handleDownloadDoc(doc); }}>
                        <Download className="w-4 h-4 text-content-secondary" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-3 border-t border-gray-100">
                  <p className="text-sm font-medium text-content-primary truncate" title={doc.name}>{doc.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-content-muted">{formatFileSize(doc.size)}</span>
                    {aiStatusBadge(doc.aiStatus)}
                  </div>
                  <p className="text-[10px] text-content-muted mt-1 truncate">{doc.uploadedBy} &bull; {formatDate(doc.uploadedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-t border-gray-100 bg-gray-50/50">
                  <th className="px-4 py-3 text-left w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filtered.length && filtered.length > 0}
                      onChange={selectAll}
                      className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/20"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase">Size</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase">AI Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-content-tertiary uppercase">Uploaded</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => setPreviewDoc(doc)}>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(doc.id)}
                        onChange={() => toggleSelect(doc.id)}
                        className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/20"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">{getDocIcon(doc.type)}</div>
                        <div>
                          <p className="text-sm font-medium text-content-primary">{doc.name}</p>
                          <p className="text-xs text-content-muted">{doc.uploadedBy}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-content-secondary capitalize">{doc.category}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-content-secondary font-mono">{formatFileSize(doc.size)}</td>
                    <td className="px-4 py-3">{aiStatusBadge(doc.aiStatus)}</td>
                    <td className="px-4 py-3 text-sm text-content-secondary">{formatDate(doc.uploadedAt)}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="p-1 rounded hover:bg-gray-100 text-content-muted"
                        onClick={(e) => openContextMenu(e, doc.id)}
                        aria-label="More options"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length === 0 && !isLoading && (
          <div className="py-12 text-center">
            <FolderOpen className="w-10 h-10 text-content-muted mx-auto mb-3" />
            <p className="text-sm font-medium text-content-secondary">No documents found</p>
            <p className="text-xs text-content-muted mt-1">
              {search ? 'Try adjusting your search terms' : category !== 'all' ? 'No documents in this category' : 'Upload some documents to get started'}
            </p>
          </div>
        )}

        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs text-content-muted">
            Showing {filtered.length} of {documents.length} document{documents.length !== 1 ? 's' : ''}
          </span>
          <span className="text-xs text-content-muted">
            {stats.totalSize > 0 && `Total: ${formatFileSize(stats.totalSize)}`}
          </span>
        </div>
      </div>

      {/* Context Menu (Dropdown) */}
      {contextMenu && contextDoc && (
        <div
          ref={contextRef}
          className="fixed z-[60] bg-white rounded-lg shadow-elevated border border-gray-200 py-1 w-44 animate-fadeIn"
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
        >
          <button
            onClick={() => { setPreviewDoc(contextDoc); setContextMenu(null); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-content-primary hover:bg-gray-50 transition-colors"
          >
            <Eye className="w-4 h-4 text-content-muted" /> Preview
          </button>
          <button
            onClick={() => handleDownloadDoc(contextDoc)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-content-primary hover:bg-gray-50 transition-colors"
          >
            <Download className="w-4 h-4 text-content-muted" /> Download
          </button>
          <button
            onClick={() => { setMoveCategoryDoc(contextDoc); setMoveTarget(contextDoc.category); setContextMenu(null); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-content-primary hover:bg-gray-50 transition-colors"
          >
            <FolderInput className="w-4 h-4 text-content-muted" /> Move to...
          </button>
          <div className="border-t border-gray-100 my-1" />
          <button
            onClick={() => handleDeleteSingle(contextDoc.id)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-danger hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      )}

      {/* Document Preview Modal */}
      <Modal
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title="Document Details"
        size="lg"
      >
        {previewDoc && (
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-200 flex-shrink-0">
                {getDocIcon(previewDoc.type)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-content-primary break-words">{previewDoc.name}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                  <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-content-secondary capitalize">{previewDoc.category}</span>
                  <span className="text-xs text-content-muted">{formatFileSize(previewDoc.size)}</span>
                  {aiStatusBadge(previewDoc.aiStatus)}
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-[10px] text-content-tertiary uppercase font-medium">Uploaded By</p>
                <p className="text-sm font-medium text-content-primary mt-0.5">{previewDoc.uploadedBy}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-[10px] text-content-tertiary uppercase font-medium">Upload Date</p>
                <p className="text-sm font-medium text-content-primary mt-0.5">{formatDate(previewDoc.uploadedAt)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-[10px] text-content-tertiary uppercase font-medium">File Type</p>
                <p className="text-sm font-medium text-content-primary mt-0.5">{previewDoc.type}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-[10px] text-content-tertiary uppercase font-medium">Status</p>
                <p className="text-sm font-medium text-content-primary mt-0.5 capitalize">{previewDoc.status}</p>
              </div>
            </div>

            {/* Tags */}
            {previewDoc.tags && previewDoc.tags.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-content-tertiary uppercase mb-2">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {previewDoc.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {/* AI Insights */}
            {previewDoc.aiInsights && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-100">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h4 className="text-sm font-semibold text-purple-900">AI Insights</h4>
                </div>
                <p className="text-sm text-purple-800 leading-relaxed">{previewDoc.aiInsights}</p>
              </div>
            )}

            {previewDoc.aiStatus === 'processing' && (
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100 flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-900">AI Analysis in Progress</p>
                  <p className="text-xs text-blue-700 mt-0.5">Document is being analyzed. Insights will appear here when complete.</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => { setPreviewDoc(null); handleDeleteSingle(previewDoc.id); }}
              >
                Delete
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={<FolderInput className="w-3.5 h-3.5" />}
                  onClick={() => { setMoveCategoryDoc(previewDoc); setMoveTarget(previewDoc.category); setPreviewDoc(null); }}
                >
                  Move
                </Button>
                <Button
                  size="sm"
                  icon={<Download className="w-3.5 h-3.5" />}
                  onClick={() => handleDownloadDoc(previewDoc)}
                >
                  Download
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!confirmDeleteIds}
        onClose={() => setConfirmDeleteIds(null)}
        title="Confirm Delete"
        size="sm"
      >
        {confirmDeleteIds && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-danger" />
              </div>
              <div>
                <p className="text-sm text-content-primary">
                  Are you sure you want to delete <strong>{confirmDeleteIds.length}</strong> document{confirmDeleteIds.length > 1 ? 's' : ''}?
                </p>
                {confirmDeleteIds.length <= 3 && (
                  <ul className="mt-2 space-y-1">
                    {confirmDeleteIds.map((id) => {
                      const doc = documents.find(d => d.id === id);
                      return doc ? (
                        <li key={id} className="text-xs text-content-muted flex items-center gap-1.5">
                          <FileText className="w-3 h-3" /> {doc.name}
                        </li>
                      ) : null;
                    })}
                  </ul>
                )}
                <p className="text-xs text-content-muted mt-2">This action cannot be undone.</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmDeleteIds(null)}>Cancel</Button>
              <Button variant="danger" onClick={handleDeleteConfirmed} loading={deleteMutation.isPending}>
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Move Category Modal */}
      <Modal
        isOpen={!!moveCategoryDoc}
        onClose={() => setMoveCategoryDoc(null)}
        title="Move Document"
        size="sm"
      >
        {moveCategoryDoc && (
          <div className="space-y-4">
            <p className="text-sm text-content-secondary">
              Move <strong>&quot;{moveCategoryDoc.name}&quot;</strong> to a different category:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {categories.filter(c => c.value !== 'all').map((c) => (
                <button
                  key={c.value}
                  onClick={() => setMoveTarget(c.value as DocumentCategory)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all',
                    moveTarget === c.value
                      ? 'bg-navy-700 text-white border-navy-700'
                      : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                  )}
                >
                  <c.icon className="w-4 h-4" />
                  {c.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <Button variant="outline" onClick={() => setMoveCategoryDoc(null)}>Cancel</Button>
              <Button
                onClick={handleMoveCategory}
                disabled={moveTarget === moveCategoryDoc.category}
                icon={<FolderInput className="w-3.5 h-3.5" />}
              >
                Move to {moveTarget}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
