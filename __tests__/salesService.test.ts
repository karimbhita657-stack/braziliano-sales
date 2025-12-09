import { describe, it, expect } from 'vitest';
import { salesService } from '../services/salesService';

describe('salesService', () => {
  it('should be importable', () => {
    expect(salesService).toBeDefined();
  });

  it('should have getSales method', () => {
    expect(typeof salesService.getSales).toBe('function');
  });

  it('should have saveSale method', () => {
    expect(typeof salesService.saveSale).toBe('function');
  });
});

