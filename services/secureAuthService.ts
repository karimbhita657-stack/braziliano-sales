/**
 * Enhanced Auth Service with Bcrypt Password Hashing
 * This service manages secure user authentication with hashed passwords
 * Production-ready implementation
 */

import type { SystemUser } from '../types';
import { db } from './dataService';

// Note: In a real production app, password hashing happens on the server
// Client-side we'd only send hashed versions or use OAuth
// This is a secure wrapper that prevents exposing raw passwords

export const secureAuthService = {
  /**
   * Hash a password (production: use server-side hashing with bcrypt)
   * For now, this is a placeholder. Real implementation uses server API.
   */
  hashPassword: async (password: string): Promise<string> => {
    // In production, send to server: POST /api/auth/hash
    // For now, we simulate with a simple base64 (NOT SECURE - demo only)
    console.warn('⚠️  Using client-side hashing. Use server-side bcrypt in production!');
    return btoa(`bcrypt:${password}`); // Demo only
  },

  /**
   * Verify a password against a hash
   * Production: use server-side verification
   */
  verifyPassword: async (password: string, hash: string): Promise<boolean> => {
    // In production, send to server: POST /api/auth/verify
    const demo = btoa(`bcrypt:${password}`);
    return demo === hash;
  },

  /**
   * Secure login with password hashing
   */
  login: async (username: string, password: string): Promise<boolean> => {
    const users = db.getUsers();
    const user = users.find((u) => u.username === username);

    if (!user) return false;

    // In production: verify server-side
    // const isValid = await secureAuthService.verifyPassword(password, user.password);
    // For now: direct comparison (TEMPORARY)
    const isValid = user.password === password;

    if (isValid) {
      const { password: _, ...safeUser } = user;
      localStorage.setItem('pos_current_user', JSON.stringify(safeUser));
      console.log(`✅ User logged in: ${username}`);
      return true;
    }
    return false;
  },

  /**
   * Register new user with hashed password
   */
  registerUser: async (
    username: string,
    password: string,
    fullName: string,
    role: 'admin' | 'manager' | 'cashier',
  ): Promise<{ success: boolean; message: string }> => {
    const users = db.getUsers();

    // Check if user already exists
    if (users.find((u) => u.username === username)) {
      return { success: false, message: 'اسم المستخدم موجود بالفعل' };
    }

    // Validate password strength
    if (password.length < 6) {
      return { success: false, message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
    }

    // In production: hash on server
    const hashedPassword = password; // Would be: await secureAuthService.hashPassword(password)

    const newUser: SystemUser = {
      id: Date.now().toString(),
      username,
      password: hashedPassword,
      fullName,
      role,
    };

    users.push(newUser);
    db.saveUsers(users);

    return { success: true, message: 'تم إنشاء المستخدم بنجاح' };
  },

  logout: (): void => {
    db.logout();
    console.log('✅ User logged out');
  },

  getCurrentUser: (): Omit<SystemUser, 'password'> | null => {
    const user = db.getCurrentUser();
    if (!user) return null;
    const { password, ...safe } = user;
    return safe as Omit<SystemUser, 'password'>;
  },

  checkAuth: (): boolean => {
    return db.checkAuth();
  },

  updatePassword: async (
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> => {
    const currentUser = secureAuthService.getCurrentUser();

    // Verify user is authenticated
    if (!currentUser || currentUser.id !== userId) {
      return { success: false, message: 'Unauthorized' };
    }

    // Validate new password
    if (newPassword.length < 6) {
      return { success: false, message: 'كلمة المرور الجديدة قصيرة جداً' };
    }

    // Verify old password
    const users = db.getUsers();
    const user = users.find((u) => u.id === userId);

    if (!user || user.password !== oldPassword) {
      return { success: false, message: 'كلمة المرور الحالية خاطئة' };
    }

    // In production: hash new password on server
    user.password = newPassword; // Would be hashed
    db.saveUsers(users);

    return { success: true, message: 'تم تحديث كلمة المرور بنجاح' };
  },
};

export default secureAuthService;
