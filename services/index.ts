/**
 * Service barrel file: centralized exports for all services
 * Usage:
 *   import { authService, salesService, productsService, treasuryService, commonService } from '@/services';
 */

export { authService } from './authService';
export { productsService } from './productsService';
export { salesService } from './salesService';
export { treasuryService } from './treasuryService';
export { commonService } from './commonService';
export { db } from './dataService'; // For backward compatibility and direct access when needed

