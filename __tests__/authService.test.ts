import { describe, it, expect } from 'vitest';
import { authService } from '../services/authService';

describe('authService', () => {
  it('should be importable', () => {
    expect(authService).toBeDefined();
  });

  it('should have login method', () => {
    expect(typeof authService.login).toBe('function');
  });

  it('should have logout method', () => {
    expect(typeof authService.logout).toBe('function');
  });

  it('should have getCurrentUser method', () => {
    expect(typeof authService.getCurrentUser).toBe('function');
  });

  it('should have checkAuth method', () => {
    expect(typeof authService.checkAuth).toBe('function');
  });
});

