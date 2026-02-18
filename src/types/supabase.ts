// ============================================================
// Supabase Database Types – mirrors the Postgres schema
// ============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: 'admin' | 'manager' | 'accountant' | 'viewer';
          avatar_url: string | null;
          company: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: 'admin' | 'manager' | 'accountant' | 'viewer';
          avatar_url?: string | null;
          company?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: 'admin' | 'manager' | 'accountant' | 'viewer';
          avatar_url?: string | null;
          company?: string;
          updated_at?: string;
        };
      };

      vendors: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          address: string | null;
          total_invoices: number;
          total_amount: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          phone?: string | null;
          address?: string | null;
          total_invoices?: number;
          total_amount?: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          email?: string;
          phone?: string | null;
          address?: string | null;
          total_invoices?: number;
          total_amount?: number;
        };
      };

      customers: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          phone?: string | null;
          address?: string | null;
          created_at?: string;
        };
        Update: {
          name?: string;
          email?: string;
          phone?: string | null;
          address?: string | null;
        };
      };

      invoices: {
        Row: {
          id: string;
          number: string;
          vendor_id: string;
          customer_id: string | null;
          status: 'draft' | 'pending' | 'approved' | 'paid' | 'overdue' | 'disputed' | 'cancelled';
          amount: number;
          currency: string;
          issue_date: string;
          due_date: string;
          paid_date: string | null;
          description: string | null;
          approval_step: number;
          tags: string[];
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          number: string;
          vendor_id: string;
          customer_id?: string | null;
          status?: 'draft' | 'pending' | 'approved' | 'paid' | 'overdue' | 'disputed' | 'cancelled';
          amount: number;
          currency?: string;
          issue_date: string;
          due_date: string;
          paid_date?: string | null;
          description?: string | null;
          approval_step?: number;
          tags?: string[];
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          number?: string;
          vendor_id?: string;
          customer_id?: string | null;
          status?: 'draft' | 'pending' | 'approved' | 'paid' | 'overdue' | 'disputed' | 'cancelled';
          amount?: number;
          currency?: string;
          issue_date?: string;
          due_date?: string;
          paid_date?: string | null;
          description?: string | null;
          approval_step?: number;
          tags?: string[];
          updated_at?: string;
        };
      };

      invoice_line_items: {
        Row: {
          id: string;
          invoice_id: string;
          description: string;
          quantity: number;
          unit_price: number;
          total: number;
          category: string | null;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          description: string;
          quantity: number;
          unit_price: number;
          total: number;
          category?: string | null;
        };
        Update: {
          description?: string;
          quantity?: number;
          unit_price?: number;
          total?: number;
          category?: string | null;
        };
      };

      invoice_comments: {
        Row: {
          id: string;
          invoice_id: string;
          user_id: string;
          text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          user_id: string;
          text: string;
          created_at?: string;
        };
        Update: {
          text?: string;
        };
      };

      documents: {
        Row: {
          id: string;
          name: string;
          category: 'invoices' | 'receipts' | 'contracts' | 'w9' | 'tax' | 'reports' | 'other';
          size: number;
          mime_type: string;
          storage_path: string;
          uploaded_by: string;
          status: 'processing' | 'ready' | 'error';
          ai_status: 'pending' | 'processing' | 'complete' | 'failed' | null;
          ai_insights: string | null;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category?: 'invoices' | 'receipts' | 'contracts' | 'w9' | 'tax' | 'reports' | 'other';
          size: number;
          mime_type: string;
          storage_path: string;
          uploaded_by: string;
          status?: 'processing' | 'ready' | 'error';
          ai_status?: 'pending' | 'processing' | 'complete' | 'failed' | null;
          ai_insights?: string | null;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          category?: 'invoices' | 'receipts' | 'contracts' | 'w9' | 'tax' | 'reports' | 'other';
          status?: 'processing' | 'ready' | 'error';
          ai_status?: 'pending' | 'processing' | 'complete' | 'failed' | null;
          ai_insights?: string | null;
          tags?: string[];
          updated_at?: string;
        };
      };

      transactions: {
        Row: {
          id: string;
          invoice_id: string | null;
          type: 'payment' | 'refund' | 'adjustment';
          amount: number;
          currency: string;
          description: string | null;
          reference: string | null;
          date: string;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          invoice_id?: string | null;
          type: 'payment' | 'refund' | 'adjustment';
          amount: number;
          currency?: string;
          description?: string | null;
          reference?: string | null;
          date: string;
          created_by: string;
          created_at?: string;
        };
        Update: {
          type?: 'payment' | 'refund' | 'adjustment';
          amount?: number;
          description?: string | null;
          reference?: string | null;
          date?: string;
        };
      };

      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: 'info' | 'success' | 'warning' | 'error';
          read: boolean;
          link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type?: 'info' | 'success' | 'warning' | 'error';
          read?: boolean;
          link?: string | null;
          created_at?: string;
        };
        Update: {
          read?: boolean;
        };
      };

      activity_log: {
        Row: {
          id: string;
          type: 'invoice' | 'payment' | 'document' | 'approval' | 'system';
          title: string;
          description: string;
          user_name: string | null;
          icon: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: 'invoice' | 'payment' | 'document' | 'approval' | 'system';
          title: string;
          description: string;
          user_name?: string | null;
          icon?: string;
          created_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
        };
      };

      user_settings: {
        Row: {
          user_id: string;
          invoice_updates: boolean;
          payment_alerts: boolean;
          document_uploads: boolean;
          approval_requests: boolean;
          system_updates: boolean;
          two_factor_enabled: boolean;
          auto_approve_threshold: number;
          auto_categorize: boolean;
          duplicate_detection: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          invoice_updates?: boolean;
          payment_alerts?: boolean;
          document_uploads?: boolean;
          approval_requests?: boolean;
          system_updates?: boolean;
          two_factor_enabled?: boolean;
          auto_approve_threshold?: number;
          auto_categorize?: boolean;
          duplicate_detection?: boolean;
          updated_at?: string;
        };
        Update: {
          invoice_updates?: boolean;
          payment_alerts?: boolean;
          document_uploads?: boolean;
          approval_requests?: boolean;
          system_updates?: boolean;
          two_factor_enabled?: boolean;
          auto_approve_threshold?: number;
          auto_categorize?: boolean;
          duplicate_detection?: boolean;
          updated_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
