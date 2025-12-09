/**
 * CommonService: Re-export of db for general/system operations
 * This is a facade layer for future expansion and cleaner module organization
 */
import { db } from './dataService';

export const commonService = db;

export default commonService;
