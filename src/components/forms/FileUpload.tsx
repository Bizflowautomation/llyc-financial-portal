import React, { useState, useCallback, useRef } from 'react';
import { cn, formatFileSize } from '@/utils';
import { Upload, X, FileText, Image, File, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: 'uploading' | 'processing' | 'complete' | 'error';
  aiStatus?: string;
}

interface FileUploadProps {
  onUpload?: (files: File[]) => void;
  accept?: string;
  maxSize?: number; // in bytes
  multiple?: boolean;
  className?: string;
}

export function FileUpload({
  onUpload,
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png',
  maxSize = 25 * 1024 * 1024,
  multiple = true,
  className,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<UploadingFile[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const simulateUpload = (file: File) => {
    const id = Math.random().toString(36).slice(2);
    const uploadFile: UploadingFile = { id, file, progress: 0, status: 'uploading' };
    setFiles((prev) => [...prev, uploadFile]);

    // Simulate progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 20 + 5;
      if (progress >= 100) {
        clearInterval(interval);
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: 100, status: 'processing', aiStatus: 'Analyzing document...' } : f))
        );
        // Simulate AI processing
        setTimeout(() => {
          setFiles((prev) =>
            prev.map((f) => (f.id === id ? { ...f, status: 'complete', aiStatus: 'AI analysis complete' } : f))
          );
        }, 2000);
      } else {
        setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, progress } : f)));
      }
    }, 200);
  };

  const handleFiles = useCallback(
    (newFiles: File[]) => {
      const valid = newFiles.filter((f) => f.size <= maxSize);
      if (valid.length === 0) return;
      valid.forEach((f) => simulateUpload(f));
      onUpload?.(valid);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [maxSize, onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = Array.from(e.dataTransfer.files);
      handleFiles(dropped);
    },
    [handleFiles]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-5 h-5 text-purple-500" />;
    if (type.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />;
    return <File className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200',
          isDragging
            ? 'border-brand-red bg-brand-red/5 scale-[1.01]'
            : 'border-gray-300 hover:border-brand-red/50 hover:bg-gray-50'
        )}
        role="button"
        tabIndex={0}
        aria-label="Upload files"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            handleFiles(Array.from(e.target.files || []));
            // Reset so the same file can be re-selected
            e.target.value = '';
          }}
          className="hidden"
        />
        <Upload className={cn('w-10 h-10 mx-auto mb-3', isDragging ? 'text-brand-red' : 'text-content-muted')} />
        <p className="text-sm font-medium text-content-primary">
          {isDragging ? 'Drop files here' : 'Drag & drop files here'}
        </p>
        <p className="text-xs text-content-muted mt-1">
          or <span className="text-brand-red font-medium">click to browse</span>
        </p>
        <p className="text-xs text-content-muted mt-2">
          PDF, DOC, XLS, CSV, JPG, PNG • Max {formatFileSize(maxSize)}
        </p>
      </div>

      {/* Upload list */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f) => (
            <div
              key={f.id}
              className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg"
            >
              {getFileIcon(f.file.type)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-content-primary truncate">{f.file.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-content-muted">{formatFileSize(f.file.size)}</p>
                  {f.status === 'uploading' && (
                    <>
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-red rounded-full transition-all duration-300"
                          style={{ width: `${f.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-content-muted">{Math.round(f.progress)}%</span>
                    </>
                  )}
                  {f.status === 'processing' && (
                    <span className="text-xs text-blue-600 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> {f.aiStatus}
                    </span>
                  )}
                  {f.status === 'complete' && (
                    <span className="text-xs text-success flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> {f.aiStatus}
                    </span>
                  )}
                  {f.status === 'error' && (
                    <span className="text-xs text-danger flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Upload failed
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => removeFile(f.id)}
                className="p-1 text-content-muted hover:text-content-secondary rounded transition-colors"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
