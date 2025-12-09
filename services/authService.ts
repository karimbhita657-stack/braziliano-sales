import { db } from './dataService';
import type { SystemUser } from '../types';

export const authService = {
  login: (username: string, password: string): boolean => {
    // rely on db.login which now avoids storing password in localStorage
    return db.login(username, password);
  },
  logout: () => {
    db.logout();
  },
  getCurrentUser: (): Omit<SystemUser, 'password'> | null => {
    const user = db.getCurrentUser();
    if (!user) return null;
    const { password, ...safe } = user;
    return safe as Omit<SystemUser, 'password'>;
  },
  checkAuth: (): boolean => db.checkAuth(),
  updatePassword: (id: string, newPassword: string) => db.updateUserPassword(id, newPassword),
};

export default authService;
