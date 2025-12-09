/**
 * Supabase Backend Integration Service
 * Provides secure cloud-based authentication and data synchronization
 * Production-ready Supabase configuration
 */

import { createClient } from '@supabase/supabase-js';
import type { Sale, Customer, Product } from '../types';

// Configuration (use environment variables in production)
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

/**
 * Initialize Supabase client
 * In production, store keys in .env file
 */
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const supabaseService = {
  /**
   * User Authentication
   */
  signUp: async (
    email: string,
    password: string,
    fullName: string,
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return {
        success: true,
        message: 'تم إنشاء الحساب بنجاح. تحقق من بريدك الإلكتروني.',
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  signIn: async (
    email: string,
    password: string,
  ): Promise<{ success: boolean; message: string; user?: any }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return {
        success: true,
        message: 'تم تسجيل الدخول بنجاح',
        user: data.user,
      };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  signOut: async (): Promise<void> => {
    await supabase.auth.signOut();
  },

  getCurrentUser: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user;
  },

  /**
   * Data Synchronization
   */
  syncSales: async (sales: Sale[]): Promise<boolean> => {
    try {
      const { error } = await supabase.from('sales').upsert(sales, {
        onConflict: 'id',
      });
      return !error;
    } catch (err) {
      console.error('Sync error:', err);
      return false;
    }
  },

  fetchSales: async (filters?: any): Promise<Sale[]> => {
    try {
      let query = supabase.from('sales').select('*');

      if (filters?.startDate && filters?.endDate) {
        query = query
          .gte('date', filters.startDate)
          .lte('date', filters.endDate);
      }

      const { data, error } = await query;
      return error ? [] : (data as Sale[]);
    } catch (err) {
      console.error('Fetch error:', err);
      return [];
    }
  },

  syncProducts: async (products: Product[]): Promise<boolean> => {
    try {
      const { error } = await supabase.from('products').upsert(products, {
        onConflict: 'id',
      });
      return !error;
    } catch (err) {
      console.error('Sync error:', err);
      return false;
    }
  },

  fetchProducts: async (): Promise<Product[]> => {
    try {
      const { data, error } = await supabase.from('products').select('*');
      return error ? [] : (data as Product[]);
    } catch (err) {
      console.error('Fetch error:', err);
      return [];
    }
  },

  syncCustomers: async (customers: Customer[]): Promise<boolean> => {
    try {
      const { error } = await supabase.from('customers').upsert(customers, {
        onConflict: 'id',
      });
      return !error;
    } catch (err) {
      console.error('Sync error:', err);
      return false;
    }
  },

  fetchCustomers: async (): Promise<Customer[]> => {
    try {
      const { data, error } = await supabase.from('customers').select('*');
      return error ? [] : (data as Customer[]);
    } catch (err) {
      console.error('Fetch error:', err);
      return [];
    }
  },

  /**
   * Real-time Subscriptions
   */
  subscribeToSales: (
    callback: (sale: Sale) => void,
  ): (() => void) => {
    const subscription = supabase
      .from('sales')
      .on('*', (payload: any) => {
        callback(payload.new);
      })
      .subscribe();

    return () => subscription.unsubscribe();
  },

  /**
   * Backup & Restore
   */
  backupDatabase: async (): Promise<boolean> => {
    try {
      const sales = await supabaseService.fetchSales();
      const products = await supabaseService.fetchProducts();
      const customers = await supabaseService.fetchCustomers();

      const backup = {
        timestamp: new Date().toISOString(),
        sales,
        products,
        customers,
      };

      // Store in Supabase storage
      const { error } = await supabase.storage
        .from('backups')
        .upload(
          `backup-${Date.now()}.json`,
          JSON.stringify(backup),
        );

      return !error;
    } catch (err) {
      console.error('Backup error:', err);
      return false;
    }
  },
};

export default supabaseService;
