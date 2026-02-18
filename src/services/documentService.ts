// ============================================================
// Document Service – Supabase Storage + DB integration
// ============================================================
import { supabase } from '@/lib/supabase';
import type { Document } from '@/types';

function mapDocument(row: any): Document {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    size: Number(row.size),
    type: row.mime_type,
    uploadedAt: row.created_at,
    uploadedBy: row.profiles?.full_name || 'Unknown',
    status: row.status,
    aiStatus: row.ai_status || undefined,
    aiInsights: row.ai_insights || undefined,
    url: row.storage_path ? undefined : undefined, // Will be resolved via getSignedUrl
    tags: row.tags || [],
  };
}

export const documentService = {
  /** List all documents with optional category filter */
  async list(category?: string): Promise<Document[]> {
    let query = supabase
      .from('documents')
      .select('*, profiles:uploaded_by ( full_name )')
      .order('created_at', { ascending: false });

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map(mapDocument);
  },

  /** Get a single document by ID */
  async getById(id: string): Promise<Document | null> {
    const { data, error } = await supabase
      .from('documents')
      .select('*, profiles:uploaded_by ( full_name )')
      .eq('id', id)
      .single();

    if (error) return null;
    return mapDocument(data);
  },

  /** Upload a file to Supabase Storage + create DB record */
  async upload(file: File, category: string = 'other'): Promise<Document> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Generate unique path
    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${user.id}/${timestamp}-${safeName}`;

    // Upload to Storage
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw new Error(uploadError.message);

    // Create DB record
    const { data: doc, error: dbError } = await supabase
      .from('documents')
      .insert({
        name: file.name,
        category,
        size: file.size,
        mime_type: file.type,
        storage_path: storagePath,
        uploaded_by: user.id,
        status: 'processing',
        ai_status: 'pending',
      })
      .select('*, profiles:uploaded_by ( full_name )')
      .single();

    if (dbError) throw new Error(dbError.message);

    // Log activity
    await supabase.from('activity_log').insert({
      type: 'document',
      title: 'Document Uploaded',
      description: `${file.name} uploaded`,
      user_name: user.email,
      icon: 'Upload',
    });

    // Simulate AI processing (in production, use a Supabase Edge Function)
    setTimeout(async () => {
      await supabase
        .from('documents')
        .update({ status: 'ready', ai_status: 'complete' })
        .eq('id', doc.id);
    }, 3000);

    return mapDocument(doc);
  },

  /** Delete a document (Storage + DB) */
  async delete(id: string): Promise<void> {
    // Get storage path first
    const { data: doc } = await supabase
      .from('documents')
      .select('storage_path')
      .eq('id', id)
      .single();

    if (doc?.storage_path) {
      await supabase.storage.from('documents').remove([doc.storage_path]);
    }

    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  /** Get a signed download URL for a document */
  async getDownloadUrl(storagePath: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from('documents')
      .createSignedUrl(storagePath, 3600); // 1 hour

    if (error) throw new Error(error.message);
    return data.signedUrl;
  },

  /** Update document category */
  async updateCategory(id: string, category: string): Promise<void> {
    const { error } = await supabase
      .from('documents')
      .update({ category })
      .eq('id', id);

    if (error) throw new Error(error.message);
  },
};
