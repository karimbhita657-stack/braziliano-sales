/**
 * TreasuryService: Re-export of db for treasury-related operations
 * This is a facade layer for future expansion and cleaner module organization
 */
import { db } from './dataService';

export const treasuryService = db;

export default treasuryService;
