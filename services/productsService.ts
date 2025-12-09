/**
 * ProductsService: Re-export of db for product-related operations
 * This is a facade layer for future expansion and cleaner module organization
 */
import { db } from './dataService';

export const productsService = db;

export default productsService;
