export enum PaymentMethod {
  CASH = 'كاش',
  CARD = 'شبكة',
  CREDIT = 'آجل',
}

export interface Product {
  id: string;
  name: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  barcode: string;
  minStockAlert: number;
  imageUrl?: string;
  isManufactured?: boolean;
  isBundle?: boolean;
  bundleItems?: { productId: string; quantity: number }[];
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  expiryDate: string;
  isActive: boolean;
  usageCount: number;
}

export interface Category {
  id: string;
  name: string;
  type: 'product' | 'expense';
}

export interface RawMaterial {
  id: string;
  name: string;
  unit: string;
  costPerUnit: number;
  stock: number;
  minStockAlert: number;
}

export interface FormulaItem {
  materialId: string;
  quantity: number;
}

export interface Formula {
  id: string;
  productId: string;
  items: FormulaItem[];
  laborCost: number;
  overheadCost: number;
  instructions: string;
  estimatedCost: number;
}

export interface ProductionLog {
  id: string;
  date: string;
  productId: string;
  quantityProduced: number;
  totalCost: number;
  batchNumber: string;
  expiryDate: string;
  status: 'completed' | 'cancelled';
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  balance: number;
  loyaltyPoints?: number;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  companyName: string;
  balance: number;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  phone?: string;
  baseSalary: number;
  commissionRate: number;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  status: 'present' | 'absent' | 'leave';
  checkIn?: string;
  checkOut?: string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  baseSalary: number;
  totalCommissions: number;
  deductions: number;
  bonuses: number;
  netSalary: number;
  status: 'pending' | 'paid';
  paymentDate?: string;
}

export interface Partner {
  id: string;
  name: string;
  sharePercentage: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  date: string;
  customerId?: string;
  employeeId: string;
  shiftId?: string; // Linked to shift
  items: CartItem[];
  total: number;
  discount: number;
  couponCode?: string; // New
  tax: number;
  shippingCost?: number;
  netTotal: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  dueDate?: string;
  invoiceType?: 'POS' | 'B2B';
  status?: 'completed' | 'returned';
  deliveryStatus?: 'pending' | 'preparing' | 'shipping' | 'delivered'; // New
}

export interface Quotation {
  id: string;
  date: string;
  expiryDate: string;
  customerId?: string;
  employeeId: string;
  items: CartItem[];
  total: number;
  discount: number;
  tax: number;
  netTotal: number;
  notes?: string;
  status: 'active' | 'converted' | 'expired';
}

export interface MaintenanceTicket {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  deviceModel: string;
  serialNumber: string;
  problemDescription: string;
  status: 'received' | 'in_progress' | 'waiting_parts' | 'completed' | 'delivered' | 'cancelled';
  technicianNotes?: string;
  cost: number;
  price: number;
  receivedDate: string;
  completedDate?: string;
}

export interface Purchase {
  id: string;
  supplierId: string;
  employeeId?: string;
  date: string;
  items: { productId: string; name: string; cost: number; quantity: number }[];
  totalAmount: number; // Subtotal
  taxAmount: number; // New
  grandTotal: number; // New (Total + Tax)
  paidAmount: number;
  notes?: string;
}

export interface PurchaseReturn {
  id: string;
  purchaseId?: string; // Optional link to original purchase
  supplierId: string;
  date: string;
  items: { productId: string; name: string; cost: number; quantity: number }[];
  totalAmount: number;
  notes?: string;
  refundMethod?: 'balance' | 'cash';
  refundAccountId?: string;
}

export interface Cheque {
  id: string;
  chequeNumber: string;
  bankName: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  type: 'incoming' | 'outgoing'; // incoming = from customer, outgoing = to supplier
  partyName: string; // Customer or Supplier Name
  status: 'pending' | 'cashed' | 'returned';
  notes?: string;
  imageUrl?: string;
}

export interface Installment {
  id: string;
  saleId: string;
  customerId: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  status: 'active' | 'completed' | 'overdue';
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  shiftId?: string;
}

export interface AppSettings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  taxRate: number;
  invoiceFooter: string;
  logoUrl?: string;
  commercialReg?: string;
  taxNumber?: string;
  printerType?: 'A4' | '80mm';
}

export interface SystemUser {
  id: string;
  username: string;
  password?: string;
  role: 'admin' | 'cashier' | 'manager';
  fullName: string;
}

export interface SystemLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  userName: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'danger';
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  type: 'sale' | 'purchase' | 'return' | 'manufacturing' | 'adjustment' | 'purchase_return';
  date: string;
  referenceId?: string;
}

export interface ShiftTransaction {
  id: string;
  time: string;
  type: 'cash_in' | 'cash_out';
  amount: number;
  reason: string;
}

export interface WorkShift {
  id: string;
  cashierId: string;
  cashierName: string;
  startTime: string;
  endTime?: string;
  startCash: number;
  endCash?: number;
  expectedCash?: number;
  totalSalesCash: number;
  totalSalesCard: number;
  transactions?: ShiftTransaction[];
  status: 'open' | 'closed';
}

export interface HeldInvoice {
  id: string;
  date: string;
  items: CartItem[];
  customerName?: string;
}

export interface Task {
  id: string;
  title: string;
  assignedTo: string; // Employee ID
  assignedBy: string; // User ID
  dueDate: string;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  role: string;
  content: string;
  timestamp: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank';
  balance: number;
  accountNumber?: string;
  description?: string;
}

export interface TreasuryTransaction {
  id: string;
  date: string;
  amount: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  sourceAccountId?: string;
  destinationAccountId?: string;
  description: string;
  referenceId?: string;
  performedBy: string;
}
