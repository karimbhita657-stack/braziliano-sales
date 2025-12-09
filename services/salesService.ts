/**
 * SalesService: Re-export of db for sales-related operations
 * This is a facade layer for future expansion and cleaner module organization
 */
import { db } from './dataService';

export const salesService = db;

export default salesService;
