import React, { useState, useMemo } from 'react';
import { FileUpload } from '@/components/forms/FileUpload';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocuments, useDeleteDocument, useUploadDocument } from '@/hooks/useApi';
import { formatFileSize, formatDate, cn } from '@/utils';
import type { DocumentCategory } from '@/types';
import {
  Grid3X3, List, Search, FileText, Image, FileSpreadsheet,
  File, Download, Trash2, CheckCircle, Loader2, AlertCircle,
  FolderOpen, Eye, MoreVertical, Sparkles,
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

  const { data: documents = [], isLoading } = useDocuments(category !== 'all' ? category : undefined);
  const deleteMutation = useDeleteDocument();
  const uploadMutation = useUploadDocument();

  const filtered = useMemo(() => {
    let result = [...documents];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((d) => d.name.toLowerCase().includes(q));
    }
    return result;
  }, [documents, search]);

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

  const handleDeleteSelected = () => {
    selectedIds.forEach((id) => deleteMutation.mutate(id));
    setSelectedIds(new Set());
  };

  const handleUpload = (files: File[]) => {
    files.forEach((file) => {
      uploadMutation.mutate({ file, category: category !== 'all' ? category : 'other' });
    });
  };

  const getDocIcon = (type: string) => {
    if (type.includes('pdf')) return <FileText className="w-8 h-8 text-red-500" />;
    if (type.startsWith('image')) return <Image className="w-8 h-8 text-purple-500" />;
    if (type.includes('spreadsheet') || type.includes('excel') || type.includes('csv'))
      return <FileSpreadsheet className="w-8 h-8 text-green-500" />;
    return <File className="w-8 h-8 text-blue-500" />;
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

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Upload area */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-card p-5">
        <h3 className="text-sm font-semibold text-content-primary mb-3">Upload Documents</h3>
        <FileUpload onUpload={handleUpload} />
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-card">
        <div className="p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
              <input
                type="text"
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all"
              />
            </div>
            <div className="flex gap-2">
              {selectedIds.size > 0 && (
                <>
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>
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
            {categories.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-full transition-all border flex items-center gap-1.5',
                  category === c.value
                    ? 'bg-navy-700 text-white border-navy-700'
                    : 'bg-white text-content-secondary border-gray-200 hover:border-gray-400'
                )}
              >
                <c.icon className="w-3 h-3" />
                {c.label}
              </button>
            ))}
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
              >
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(doc.id)}
                    onChange={() => toggleSelect(doc.id)}
                    className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/20"
                  />
                </div>
                <div className="aspect-square bg-gray-50 flex items-center justify-center p-4 relative">
                  {getDocIcon(doc.type)}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex gap-1">
                      <button className="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50" aria-label="Preview">
                        <Eye className="w-4 h-4 text-content-secondary" />
                      </button>
                      <button className="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50" aria-label="Download">
                        <Download className="w-4 h-4 text-content-secondary" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-3 border-t border-gray-100">
                  <p className="text-sm font-medium text-content-primary truncate">{doc.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-content-muted">{formatFileSize(doc.size)}</span>
                    {aiStatusBadge(doc.aiStatus)}
                  </div>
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
                  <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3">
                      <button className="p-1 rounded hover:bg-gray-100 text-content-muted" aria-label="More options">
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
            <p className="text-sm text-content-muted">No documents found</p>
          </div>
        )}

        <div className="px-4 py-3 border-t border-gray-100 text-xs text-content-muted">
          Showing {filtered.length} document{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
