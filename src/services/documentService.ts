import { mockDocuments } from '@/data/mock';
import type { Document, DocumentCategory } from '@/types';

export const documentService = {
  async getAll(category?: DocumentCategory): Promise<Document[]> {
    await new Promise((r) => setTimeout(r, 300));
    if (category) return mockDocuments.filter((d) => d.category === category);
    return [...mockDocuments];
  },

  async upload(file: File): Promise<Document> {
    // Simulated upload with progress
    await new Promise((r) => setTimeout(r, 2000));
    const newDoc: Document = {
      id: 'd' + Date.now(),
      name: file.name,
      category: 'other',
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      uploadedBy: 'Sarah Mitchell',
      status: 'processing',
      aiStatus: 'pending',
    };
    mockDocuments.unshift(newDoc);
    // Simulate AI processing
    setTimeout(() => {
      newDoc.status = 'ready';
      newDoc.aiStatus = 'complete';
    }, 3000);
    return newDoc;
  },

  async delete(id: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 300));
    const idx = mockDocuments.findIndex((d) => d.id === id);
    if (idx !== -1) mockDocuments.splice(idx, 1);
  },
};
