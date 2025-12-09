import type {
  Product,
  Customer,
  Sale,
  Employee,
  Partner,
  Installment,
  Expense,
  Supplier,
  RawMaterial,
  Formula,
  ProductionLog,
  AppSettings,
  SystemUser,
  Purchase,
  StockMovement,
  WorkShift,
  HeldInvoice,
  CartItem,
  Quotation,
  MaintenanceTicket,
  Attendance,
  Payroll,
  SystemLog,
  Category,
  Coupon,
  Task,
  ChatMessage,
  Cheque,
  PurchaseReturn,
  Account,
  TreasuryTransaction,
} from '../types';
import { PaymentMethod } from '../types';
import { soundService } from './soundService';

const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'لابتوب ديل',
    category: 'الكترونيات',
    buyPrice: 15000,
    sellPrice: 18000,
    stock: 10,
    barcode: '1001',
    minStockAlert: 2,
  },
  {
    id: '2',
    name: 'ماوس لاسلكي',
    category: 'اكسسوارات',
    buyPrice: 150,
    sellPrice: 250,
    stock: 50,
    barcode: '1002',
    minStockAlert: 10,
  },
  {
    id: '3',
    name: 'لوحة مفاتيح ميكانيكية',
    category: 'اكسسوارات',
    buyPrice: 800,
    sellPrice: 1200,
    stock: 15,
    barcode: '1003',
    minStockAlert: 5,
  },
  {
    id: '4',
    name: 'طابعة ليزر',
    category: 'الكترونيات',
    buyPrice: 4000,
    sellPrice: 5500,
    stock: 5,
    barcode: '1004',
    minStockAlert: 2,
  },
  {
    id: '5',
    name: 'كريم مرطب (تصنيع)',
    category: 'عناية',
    buyPrice: 45,
    sellPrice: 120,
    stock: 0,
    barcode: '2001',
    minStockAlert: 10,
    isManufactured: true,
  },
];

const INITIAL_ACCOUNTS: Account[] = [
  {
    id: '1',
    name: 'الخزينة الرئيسية (الكاش)',
    type: 'cash',
    balance: 5000,
    description: 'الدرج الرئيسي',
  },
  { id: '2', name: 'البنك الأهلي', type: 'bank', balance: 50000, accountNumber: '123456789' },
];

const INITIAL_CATEGORIES: Category[] = [
  { id: '1', name: 'الكترونيات', type: 'product' },
  { id: '2', name: 'اكسسوارات', type: 'product' },
  { id: '3', name: 'عناية', type: 'product' },
  { id: '4', name: 'خدمات', type: 'product' },
  { id: '5', name: 'رواتب', type: 'expense' },
  { id: '6', name: 'إيجار', type: 'expense' },
  { id: '7', name: 'فواتير ومرافق', type: 'expense' },
  { id: '8', name: 'صيانة', type: 'expense' },
  { id: '9', name: 'نثريات', type: 'expense' },
];

const INITIAL_RAW_MATERIALS: RawMaterial[] = [
  { id: '1', name: 'زيت اللوز', unit: 'ml', costPerUnit: 0.5, stock: 5000, minStockAlert: 500 },
  { id: '2', name: 'قاعدة كريم', unit: 'gm', costPerUnit: 0.2, stock: 10000, minStockAlert: 1000 },
  { id: '3', name: 'عطر اللافندر', unit: 'ml', costPerUnit: 2.0, stock: 1000, minStockAlert: 100 },
  {
    id: '4',
    name: 'عبوة فارغة 50مل',
    unit: 'pcs',
    costPerUnit: 5.0,
    stock: 200,
    minStockAlert: 50,
  },
];

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: '1',
    name: 'أحمد محمد',
    role: 'كاشير',
    baseSalary: 3000,
    commissionRate: 2,
    phone: '01010101010',
  },
  {
    id: '2',
    name: 'سارة علي',
    role: 'مشرف مبيعات',
    baseSalary: 5000,
    commissionRate: 5,
    phone: '01212121212',
  },
];

const INITIAL_PARTNERS: Partner[] = [
  { id: '1', name: 'المدير العام', sharePercentage: 60 },
  { id: '2', name: 'المستثمر الأول', sharePercentage: 40 },
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: '1', name: 'عميل نقدي', phone: '0000000000', balance: 0, loyaltyPoints: 0 },
  { id: '2', name: 'شركة التقنية', phone: '01012345678', balance: 5000, loyaltyPoints: 150 },
];

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: '1',
    name: 'شركة التوريدات العالمية',
    phone: '01098765432',
    companyName: 'جلوبال تك',
    balance: 10000,
  },
  {
    id: '2',
    name: 'مؤسسة النور',
    phone: '01123456789',
    companyName: 'النور للالكترونيات',
    balance: 0,
  },
];

const INITIAL_SETTINGS: AppSettings = {
  storeName: 'برازليانو سيلز',
  storeAddress: 'القاهرة، الحي العاشر، مبنى 4',
  storePhone: '01000000000',
  taxRate: 14,
  invoiceFooter: 'تطبق الشروط والأحكام. تصميم وتطوير د. كريم محمود.',
  commercialReg: '1010101010',
  taxNumber: '300012345678903',
  printerType: 'A4',
};

const INITIAL_USERS: SystemUser[] = [
  { id: '1', username: 'admin', role: 'admin', fullName: 'د. كريم محمود', password: '123' },
  { id: '2', username: 'cashier', role: 'cashier', fullName: 'موظف الكاشير', password: '123' },
];

export const notify = (type: 'success' | 'error' | 'info' | 'warning', message: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('app-notification', { detail: { type, message } }));
    if (type === 'success') soundService.playSuccess();
    if (type === 'error') soundService.playError();
  }
};

const logAction = (action: string, details: string, severity: SystemLog['severity'] = 'info') => {
  try {
    const user = db.getCurrentUser();
    const logs = JSON.parse(localStorage.getItem('pos_logs') || '[]');
    const newLog: SystemLog = {
      id: Date.now().toString() + Math.random(),
      action,
      details,
      severity,
      userId: user?.id || 'system',
      userName: user?.fullName || 'System',
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    if (logs.length > 1000) logs.pop();
    localStorage.setItem('pos_logs', JSON.stringify(logs));
  } catch (e) {
    console.error('Log error', e);
  }
};

const logMovement = (
  productId: string,
  productName: string,
  quantity: number,
  type: StockMovement['type'],
  refId?: string,
) => {
  try {
    const logs = JSON.parse(localStorage.getItem('pos_stock_movements') || '[]');
    const newLog: StockMovement = {
      id: Date.now().toString() + Math.random(),
      productId,
      productName,
      quantity,
      type,
      date: new Date().toISOString(),
      referenceId: refId,
    };
    logs.push(newLog);
    localStorage.setItem('pos_stock_movements', JSON.stringify(logs));
  } catch (e) {
    console.error('Movement log error', e);
  }
};

export const db = {
  getSystemLogs: (): SystemLog[] => {
    const data = localStorage.getItem('pos_logs');
    return data ? JSON.parse(data) : [];
  },
  getCategories: (): Category[] => {
    const data = localStorage.getItem('pos_categories');
    return data ? JSON.parse(data) : INITIAL_CATEGORIES;
  },
  saveCategory: (cat: Category) => {
    const cats = db.getCategories();
    cats.push(cat);
    localStorage.setItem('pos_categories', JSON.stringify(cats));
    logAction('إضافة تصنيف', `تم إضافة تصنيف جديد: ${cat.name}`, 'info');
    notify('success', 'تم حفظ التصنيف');
  },
  deleteCategory: (id: string) => {
    const cats = db.getCategories().filter((c) => c.id !== id);
    localStorage.setItem('pos_categories', JSON.stringify(cats));
    logAction('حذف تصنيف', `تم حذف تصنيف ID: ${id}`, 'warning');
    notify('info', 'تم حذف التصنيف');
  },
  getChatMessages: (): ChatMessage[] => {
    const data = localStorage.getItem('pos_chat_messages');
    return data ? JSON.parse(data) : [];
  },
  sendChatMessage: (content: string) => {
    const user = db.getCurrentUser();
    if (!user) return;
    const msgs = db.getChatMessages();
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.fullName,
      role: user.role,
      content,
      timestamp: new Date().toISOString(),
    };
    msgs.push(newMsg);
    localStorage.setItem('pos_chat_messages', JSON.stringify(msgs));
    soundService.play('beep');
  },
  clearChat: () => {
    localStorage.removeItem('pos_chat_messages');
    notify('info', 'تم مسح المحادثة');
  },
  getCoupons: (): Coupon[] => {
    const data = localStorage.getItem('pos_coupons');
    return data ? JSON.parse(data) : [];
  },
  saveCoupon: (coupon: Coupon) => {
    const coupons = db.getCoupons();
    const idx = coupons.findIndex((c) => c.id === coupon.id);
    if (idx > -1) coupons[idx] = coupon;
    else coupons.push(coupon);
    localStorage.setItem('pos_coupons', JSON.stringify(coupons));
    notify('success', 'تم حفظ الكوبون');
  },
  deleteCoupon: (id: string) => {
    const coupons = db.getCoupons().filter((c) => c.id !== id);
    localStorage.setItem('pos_coupons', JSON.stringify(coupons));
    notify('info', 'تم حذف الكوبون');
  },
  validateCoupon: (code: string): Coupon | null => {
    const coupons = db.getCoupons();
    const coupon = coupons.find((c) => c.code === code && c.isActive);
    if (!coupon) return null;
    if (new Date(coupon.expiryDate) < new Date()) return null;
    return coupon;
  },
  getProducts: (): Product[] => {
    const data = localStorage.getItem('pos_products');
    return data ? JSON.parse(data) : INITIAL_PRODUCTS;
  },
  saveProducts: (products: Product[]) => {
    try {
      localStorage.setItem('pos_products', JSON.stringify(products));
      logAction('تحديث منتجات', 'تم تحديث قائمة المنتجات', 'info');
    } catch (e) {
      notify('error', 'خطأ: الذاكرة ممتلئة! لا يمكن حفظ المنتجات.');
    }
  },
  getProductById: (id: string): Product | undefined => {
    return db.getProducts().find((p) => p.id === id);
  },
  updateProductStock: (id: string, newStock: number, reason: StockMovement['type']) => {
    const products = db.getProducts();
    const product = products.find((p) => p.id === id);
    if (product) {
      const diff = newStock - product.stock;
      if (diff !== 0) {
        product.stock = newStock;
        db.saveProducts(products);
        logMovement(product.id, product.name, diff, reason);
        logAction(
          'تعديل مخزون يدوي',
          `تعديل مخزون ${product.name} من ${product.stock - diff} إلى ${newStock}`,
          'warning',
        );
      }
    }
  },
  getStockMovements: (): StockMovement[] => {
    const data = localStorage.getItem('pos_stock_movements');
    return data ? JSON.parse(data) : [];
  },
  getSales: (): Sale[] => {
    const data = localStorage.getItem('pos_sales');
    return data ? JSON.parse(data) : [];
  },
  getSaleById: (id: string): Sale | undefined => {
    return db.getSales().find((s) => s.id === id);
  },
  getAccounts: (): Account[] => {
    const data = localStorage.getItem('pos_accounts');
    return data ? JSON.parse(data) : INITIAL_ACCOUNTS;
  },
  saveAccounts: (accounts: Account[]) => {
    localStorage.setItem('pos_accounts', JSON.stringify(accounts));
  },
  getTreasuryTransactions: (): TreasuryTransaction[] => {
    const data = localStorage.getItem('pos_treasury_transactions');
    return data ? JSON.parse(data) : [];
  },

  processTreasuryTransaction: (tx: TreasuryTransaction) => {
    try {
      const transactions = db.getTreasuryTransactions();
      transactions.push(tx);
      localStorage.setItem('pos_treasury_transactions', JSON.stringify(transactions));

      const accounts = db.getAccounts();
      if (tx.type === 'deposit' && tx.destinationAccountId) {
        const acc = accounts.find((a) => a.id === tx.destinationAccountId);
        if (acc) acc.balance += tx.amount;
      } else if (tx.type === 'withdrawal' && tx.sourceAccountId) {
        const acc = accounts.find((a) => a.id === tx.sourceAccountId);
        if (acc) acc.balance -= tx.amount;
      } else if (tx.type === 'transfer' && tx.sourceAccountId && tx.destinationAccountId) {
        const src = accounts.find((a) => a.id === tx.sourceAccountId);
        const dst = accounts.find((a) => a.id === tx.destinationAccountId);
        if (src && dst) {
          src.balance -= tx.amount;
          dst.balance += tx.amount;
        }
      }
      db.saveAccounts(accounts);
      logAction('خزينة', tx.description, 'info');
    } catch (e) {
      notify('error', 'خطأ في معالجة العملية المالية');
    }
  },

  saveSale: (sale: Sale): boolean => {
    try {
      const currentShift = db.getCurrentShift();
      if (currentShift) {
        sale.shiftId = currentShift.id;
        if (sale.paymentMethod === PaymentMethod.CASH) {
          currentShift.totalSalesCash += sale.netTotal;
        } else if (sale.paymentMethod === PaymentMethod.CARD) {
          currentShift.totalSalesCard += sale.netTotal;
        }
        db.updateShift(currentShift);

        if (sale.paymentMethod === PaymentMethod.CASH) {
          db.processTreasuryTransaction({
            id: Date.now().toString() + Math.random(),
            date: new Date().toISOString(),
            amount: sale.netTotal,
            type: 'deposit',
            destinationAccountId: '1',
            description: `مبيعات فاتورة #${sale.id.slice(-6)}`,
            performedBy: 'System',
            referenceId: sale.id,
          });
        } else if (sale.paymentMethod === PaymentMethod.CARD) {
          const accounts = db.getAccounts();
          const bankAcc = accounts.find((a) => a.type === 'bank');
          if (bankAcc) {
            db.processTreasuryTransaction({
              id: Date.now().toString() + Math.random(),
              date: new Date().toISOString(),
              amount: sale.netTotal,
              type: 'deposit',
              destinationAccountId: bankAcc.id,
              description: `مبيعات شبكة فاتورة #${sale.id.slice(-6)}`,
              performedBy: 'System',
              referenceId: sale.id,
            });
          }
        }
      }

      sale.status = 'completed';
      sale.deliveryStatus = 'pending';

      const sales = db.getSales();
      sales.push(sale);
      localStorage.setItem('pos_sales', JSON.stringify(sales));

      const products = db.getProducts();
      sale.items.forEach((item) => {
        const product = products.find((p) => p.id === item.id);
        if (product) {
          if (product.isBundle && product.bundleItems) {
            product.bundleItems.forEach((component) => {
              const compProduct = products.find((p) => p.id === component.productId);
              if (compProduct) {
                const qtyToDeduct = component.quantity * item.quantity;
                compProduct.stock -= qtyToDeduct;
                logMovement(
                  compProduct.id,
                  compProduct.name,
                  -qtyToDeduct,
                  'sale',
                  `${sale.id} (Bundle ${product.name})`,
                );
              }
            });
          } else {
            product.stock -= item.quantity;
            logMovement(product.id, product.name, -item.quantity, 'sale', sale.id);
          }
        }
      });
      db.saveProducts(products);

      if (sale.customerId) {
        const customers = db.getCustomers();
        const customer = customers.find((c) => c.id === sale.customerId);
        if (customer) {
          if (sale.paymentMethod === PaymentMethod.CREDIT) {
            customer.balance += sale.netTotal;
            const installment: Installment = {
              id: Date.now().toString(),
              saleId: sale.id,
              customerId: sale.customerId,
              totalAmount: sale.netTotal,
              paidAmount: 0,
              dueDate:
                sale.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              status: 'active',
            };
            db.saveInstallment(installment);
          }
          const pointsEarned = Math.floor(sale.netTotal / 10);
          customer.loyaltyPoints = (customer.loyaltyPoints || 0) + pointsEarned;
          db.saveCustomers(customers);
        }
      }

      if (sale.couponCode) {
        const coupons = db.getCoupons();
        const coupon = coupons.find((c) => c.code === sale.couponCode);
        if (coupon) {
          coupon.usageCount += 1;
          localStorage.setItem('pos_coupons', JSON.stringify(coupons));
        }
      }

      logAction('عملية بيع', `فاتورة جديدة #${sale.id.slice(-6)} بقيمة ${sale.netTotal}`, 'info');
      notify('success', 'تم حفظ الفاتورة بنجاح');
      return true;
    } catch (e) {
      console.error('Save Sale Failed', e);
      notify('error', 'فشل حفظ الفاتورة! الذاكرة ممتلئة');
      return false;
    }
  },

  updateSaleStatus: (id: string, deliveryStatus: Sale['deliveryStatus']) => {
    const sales = db.getSales();
    const idx = sales.findIndex((s) => s.id === id);
    if (idx > -1) {
      sales[idx].deliveryStatus = deliveryStatus;
      localStorage.setItem('pos_sales', JSON.stringify(sales));
      logAction('تحديث طلب', `تغيير حالة الطلب #${id.slice(-6)} إلى ${deliveryStatus}`, 'info');
      notify('success', 'تم تحديث الحالة');
    }
  },
  returnSale: (saleId: string) => {
    const sales = db.getSales();
    const saleIndex = sales.findIndex((s) => s.id === saleId);
    if (saleIndex === -1) return false;
    const sale = sales[saleIndex];
    if (sale.status === 'returned') return false;
    sales[saleIndex].status = 'returned';
    localStorage.setItem('pos_sales', JSON.stringify(sales));
    const products = db.getProducts();
    sale.items.forEach((item) => {
      const product = products.find((p) => p.id === item.id);
      if (product) {
        if (product.isBundle && product.bundleItems) {
          product.bundleItems.forEach((component) => {
            const compProduct = products.find((p) => p.id === component.productId);
            if (compProduct) {
              const qtyToAdd = component.quantity * item.quantity;
              compProduct.stock += qtyToAdd;
              logMovement(
                compProduct.id,
                compProduct.name,
                qtyToAdd,
                'return',
                `${sale.id} (Bundle ${product.name})`,
              );
            }
          });
        } else {
          product.stock += item.quantity;
          logMovement(product.id, product.name, item.quantity, 'return', sale.id);
        }
      }
    });
    db.saveProducts(products);
    if (sale.customerId) {
      const customers = db.getCustomers();
      const customer = customers.find((c) => c.id === sale.customerId);
      if (customer) {
        if (sale.paymentMethod === PaymentMethod.CREDIT) {
          customer.balance -= sale.netTotal;
        }
        const pointsToDeduct = Math.floor(sale.netTotal / 10);
        customer.loyaltyPoints = Math.max(0, (customer.loyaltyPoints || 0) - pointsToDeduct);
        db.saveCustomers(customers);
      }
      if (sale.paymentMethod === PaymentMethod.CREDIT) {
        const installments = db.getInstallments();
        const instIndex = installments.findIndex((i) => i.saleId === saleId);
        if (instIndex > -1) {
          installments[instIndex].status = 'completed';
          installments[instIndex].totalAmount = 0;
          localStorage.setItem('pos_installments', JSON.stringify(installments));
        }
      }
    }
    if (sale.paymentMethod === PaymentMethod.CASH) {
      db.processTreasuryTransaction({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        amount: sale.netTotal,
        type: 'withdrawal',
        sourceAccountId: '1',
        description: `مرتجع مبيعات فاتورة #${sale.id.slice(-6)}`,
        performedBy: 'System',
        referenceId: sale.id,
      });
    } else if (sale.paymentMethod === PaymentMethod.CARD) {
      const accounts = db.getAccounts();
      const bankAcc = accounts.find((a) => a.type === 'bank');
      if (bankAcc) {
        db.processTreasuryTransaction({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          amount: sale.netTotal,
          type: 'withdrawal',
          sourceAccountId: bankAcc.id,
          description: `مرتجع مبيعات شبكة فاتورة #${sale.id.slice(-6)}`,
          performedBy: 'System',
          referenceId: sale.id,
        });
      }
    }
    logAction('مرتجع', `تم عمل مرتجع للفاتورة #${saleId.slice(-6)}`, 'warning');
    notify('success', 'تم استرجاع الفاتورة');
    return true;
  },
  getTasks: (): Task[] => {
    const data = localStorage.getItem('pos_tasks');
    return data ? JSON.parse(data) : [];
  },
  saveTask: (task: Task): boolean => {
    try {
      const tasks = db.getTasks();
      const idx = tasks.findIndex((t) => t.id === task.id);
      if (idx > -1) tasks[idx] = task;
      else tasks.push(task);
      localStorage.setItem('pos_tasks', JSON.stringify(tasks));
      notify('success', 'تم حفظ المهمة');
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  deleteTask: (id: string) => {
    const tasks = db.getTasks().filter((t) => t.id !== id);
    localStorage.setItem('pos_tasks', JSON.stringify(tasks));
    notify('info', 'تم حذف المهمة');
  },
  getQuotations: (): Quotation[] => {
    const data = localStorage.getItem('pos_quotations');
    return data ? JSON.parse(data) : [];
  },
  getQuotationById: (id: string): Quotation | undefined => {
    return db.getQuotations().find((q) => q.id === id);
  },
  saveQuotation: (quote: Quotation): boolean => {
    try {
      const quotes = db.getQuotations();
      quotes.push(quote);
      localStorage.setItem('pos_quotations', JSON.stringify(quotes));
      logAction('عرض سعر', `إنشاء عرض سعر #${quote.id.slice(-6)}`, 'info');
      notify('success', 'تم حفظ عرض السعر');
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  convertQuoteToSale: (quoteId: string, paymentMethod: PaymentMethod) => {
    const quotes = db.getQuotations();
    const idx = quotes.findIndex((q) => q.id === quoteId);
    if (idx === -1) return null;
    const quote = quotes[idx];
    if (quote.status === 'converted') return null;
    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      customerId: quote.customerId,
      employeeId: quote.employeeId,
      items: quote.items,
      total: quote.total,
      discount: quote.discount,
      tax: quote.tax,
      netTotal: quote.netTotal,
      paymentMethod: paymentMethod,
      invoiceType: 'B2B',
      notes: `محولة من عرض سعر رقم #${quote.id.slice(-6)}. ${quote.notes || ''}`,
    };
    const saved = db.saveSale(sale);
    if (saved) {
      quotes[idx].status = 'converted';
      localStorage.setItem('pos_quotations', JSON.stringify(quotes));
      return sale.id;
    }
    return null;
  },
  getMaintenanceTickets: (): MaintenanceTicket[] => {
    const data = localStorage.getItem('pos_maintenance');
    return data ? JSON.parse(data) : [];
  },
  saveMaintenanceTicket: (ticket: MaintenanceTicket): boolean => {
    try {
      const tickets = db.getMaintenanceTickets();
      const existingIdx = tickets.findIndex((t) => t.id === ticket.id);
      if (existingIdx > -1) {
        tickets[existingIdx] = ticket;
        logAction('صيانة', `تحديث حالة تذكرة صيانة #${ticket.id.slice(-4)}`, 'info');
      } else {
        tickets.push(ticket);
        logAction('صيانة', `استلام جهاز جديد #${ticket.id.slice(-4)}`, 'info');
      }
      localStorage.setItem('pos_maintenance', JSON.stringify(tickets));
      notify('success', 'تم حفظ تذكرة الصيانة');
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة!');
      return false;
    }
  },
  getShifts: (): WorkShift[] => {
    const data = localStorage.getItem('pos_shifts');
    return data ? JSON.parse(data) : [];
  },
  getCurrentShift: (): WorkShift | null => {
    const shifts = db.getShifts();
    return shifts.find((s) => s.status === 'open') || null;
  },
  openShift: (cashierId: string, cashierName: string, startCash: number) => {
    const shifts = db.getShifts();
    const open = shifts.find((s) => s.status === 'open');
    if (open) return open;
    const newShift: WorkShift = {
      id: Date.now().toString(),
      cashierId,
      cashierName,
      startTime: new Date().toISOString(),
      startCash,
      totalSalesCash: 0,
      totalSalesCard: 0,
      status: 'open',
      transactions: [],
    };
    shifts.push(newShift);
    localStorage.setItem('pos_shifts', JSON.stringify(shifts));
    logAction('ورديات', `فتح وردية جديدة بواسطة ${cashierName}`, 'info');
    notify('success', 'تم فتح الوردية');
    return newShift;
  },
  addShiftTransaction: (amount: number, type: 'cash_in' | 'cash_out', reason: string) => {
    const shifts = db.getShifts();
    const current = shifts.find((s) => s.status === 'open');
    if (current) {
      if (!current.transactions) current.transactions = [];
      current.transactions.push({
        id: Date.now().toString(),
        time: new Date().toISOString(),
        amount,
        type,
        reason,
      });
      db.processTreasuryTransaction({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        amount: amount,
        type: type === 'cash_in' ? 'deposit' : 'withdrawal',
        sourceAccountId: '1',
        destinationAccountId: '1',
        description: `حركة درج كاشير: ${reason} (${type === 'cash_in' ? 'إيداع' : 'سحب'})`,
        performedBy: current.cashierName,
        referenceId: current.id,
      });
      localStorage.setItem('pos_shifts', JSON.stringify(shifts));
      notify('success', 'تم تسجيل حركة الدرج');
    }
  },
  closeShift: (endCash: number) => {
    const shifts = db.getShifts();
    const current = shifts.find((s) => s.status === 'open');
    if (current) {
      current.status = 'closed';
      current.endTime = new Date().toISOString();
      current.endCash = endCash;
      const cashIn =
        current.transactions
          ?.filter((t) => t.type === 'cash_in')
          .reduce((a, b) => a + b.amount, 0) || 0;
      const cashOut =
        current.transactions
          ?.filter((t) => t.type === 'cash_out')
          .reduce((a, b) => a + b.amount, 0) || 0;
      current.expectedCash = current.startCash + current.totalSalesCash + cashIn - cashOut;
      localStorage.setItem('pos_shifts', JSON.stringify(shifts));
      logAction('ورديات', `إغلاق الوردية الحالية.`, 'warning');
      notify('success', 'تم إغلاق الوردية');
    }
  },
  updateShift: (updatedShift: WorkShift) => {
    const shifts = db.getShifts();
    const idx = shifts.findIndex((s) => s.id === updatedShift.id);
    if (idx > -1) {
      shifts[idx] = updatedShift;
      localStorage.setItem('pos_shifts', JSON.stringify(shifts));
    }
  },
  getHeldInvoices: (): HeldInvoice[] => {
    const data = localStorage.getItem('pos_held_invoices');
    return data ? JSON.parse(data) : [];
  },
  holdInvoice: (items: CartItem[], customerName?: string) => {
    const held = db.getHeldInvoices();
    held.push({ id: Date.now().toString(), date: new Date().toISOString(), items, customerName });
    localStorage.setItem('pos_held_invoices', JSON.stringify(held));
    notify('info', 'تم تعليق الفاتورة');
  },
  resumeInvoice: (id: string) => {
    const held = db.getHeldInvoices();
    const invoice = held.find((i) => i.id === id);
    if (invoice) {
      const newHeld = held.filter((i) => i.id !== id);
      localStorage.setItem('pos_held_invoices', JSON.stringify(newHeld));
      return invoice;
    }
    return null;
  },
  deleteHeldInvoice: (id: string) => {
    const held = db.getHeldInvoices();
    const newHeld = held.filter((i) => i.id !== id);
    localStorage.setItem('pos_held_invoices', JSON.stringify(newHeld));
    notify('info', 'تم حذف الفاتورة المعلقة');
  },
  getPurchases: (): Purchase[] => {
    const data = localStorage.getItem('pos_purchases');
    return data ? JSON.parse(data) : [];
  },
  savePurchase: (purchase: Purchase): boolean => {
    try {
      const purchases = db.getPurchases();
      purchases.push(purchase);
      localStorage.setItem('pos_purchases', JSON.stringify(purchases));
      const products = db.getProducts();
      purchase.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (product) {
          const oldVal = product.buyPrice * product.stock;
          const newVal = item.cost * item.quantity;
          const totalQty = product.stock + item.quantity;
          if (totalQty > 0) {
            product.buyPrice = Math.round(((oldVal + newVal) / totalQty) * 100) / 100;
          }
          product.stock += item.quantity;
          logMovement(product.id, product.name, item.quantity, 'purchase', purchase.id);
        }
      });
      db.saveProducts(products);
      const remaining = purchase.grandTotal - purchase.paidAmount;
      if (remaining > 0) {
        const suppliers = db.getSuppliers();
        const supplier = suppliers.find((s) => s.id === purchase.supplierId);
        if (supplier) {
          supplier.balance += remaining;
          db.saveSuppliers(suppliers);
        }
      }
      if (purchase.paidAmount > 0) {
        db.processTreasuryTransaction({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          amount: purchase.paidAmount,
          type: 'withdrawal',
          sourceAccountId: '1',
          description: `سداد فاتورة مشتريات #${purchase.id.slice(-6)}`,
          performedBy: 'System',
          referenceId: purchase.id,
        });
      }
      logAction('مشتريات', `فاتورة شراء جديدة بقيمة ${purchase.grandTotal}`, 'info');
      notify('success', 'تم حفظ المشتريات');
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },

  getPurchaseReturns: (): PurchaseReturn[] => {
    const data = localStorage.getItem('pos_purchase_returns');
    return data ? JSON.parse(data) : [];
  },

  savePurchaseReturn: (ret: PurchaseReturn): boolean => {
    try {
      const returns = db.getPurchaseReturns();
      returns.push(ret);
      localStorage.setItem('pos_purchase_returns', JSON.stringify(returns));

      const products = db.getProducts();
      ret.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (product) {
          product.stock -= item.quantity;
          logMovement(product.id, product.name, -item.quantity, 'purchase_return', ret.id);
        }
      });
      db.saveProducts(products);

      const suppliers = db.getSuppliers();
      const supplier = suppliers.find((s) => s.id === ret.supplierId);
      if (supplier) {
        if (ret.refundMethod === 'cash') {
          if (ret.refundAccountId) {
            db.processTreasuryTransaction({
              id: Date.now().toString(),
              date: new Date().toISOString(),
              amount: ret.totalAmount,
              type: 'deposit',
              destinationAccountId: ret.refundAccountId,
              description: `استرداد نقدي لمرتجع مشتريات #${ret.id.slice(-6)} من ${supplier.name}`,
              performedBy: 'System',
              referenceId: ret.id,
            });
          }
        } else {
          supplier.balance -= ret.totalAmount;
        }
        db.saveSuppliers(suppliers);
      }
      logAction('مرتجع مشتريات', `إرجاع بضاعة للمورد بقيمة ${ret.totalAmount}`, 'warning');
      notify('success', 'تم حفظ مرتجع المشتريات');
      return true;
    } catch (e) {
      notify('error', 'خطأ: الذاكرة ممتلئة!');
      return false;
    }
  },

  getCheques: (): Cheque[] => {
    const data = localStorage.getItem('pos_cheques');
    return data ? JSON.parse(data) : [];
  },
  saveCheque: (cheque: Cheque): boolean => {
    try {
      const cheques = db.getCheques();
      const idx = cheques.findIndex((c) => c.id === cheque.id);
      if (idx > -1) cheques[idx] = cheque;
      else cheques.push(cheque);
      localStorage.setItem('pos_cheques', JSON.stringify(cheques));
      logAction(
        'شيكات',
        `تسجيل شيك ${cheque.type === 'incoming' ? 'وارد' : 'صادر'} رقم ${cheque.chequeNumber}`,
        'info',
      );
      notify('success', 'تم حفظ الشيك');
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  deleteCheque: (id: string) => {
    const cheques = db.getCheques().filter((c) => c.id !== id);
    localStorage.setItem('pos_cheques', JSON.stringify(cheques));
    notify('info', 'تم حذف الشيك');
  },
  cashCheque: (chequeId: string, accountId: string) => {
    const cheques = db.getCheques();
    const cheque = cheques.find((c) => c.id === chequeId);
    if (!cheque || cheque.status === 'cashed') return;
    cheque.status = 'cashed';
    localStorage.setItem('pos_cheques', JSON.stringify(cheques));
    db.processTreasuryTransaction({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: cheque.amount,
      type: cheque.type === 'incoming' ? 'deposit' : 'withdrawal',
      description: `صرف شيك رقم ${cheque.chequeNumber} (${cheque.partyName})`,
      sourceAccountId: cheque.type === 'outgoing' ? accountId : undefined,
      destinationAccountId: cheque.type === 'incoming' ? accountId : undefined,
      performedBy: 'System',
      referenceId: cheque.id,
    });
    logAction('شيكات', `تم تحصيل/صرف شيك ${cheque.chequeNumber}`, 'info');
    notify('success', 'تم تحصيل/صرف الشيك');
  },
  getAttendance: (): Attendance[] => {
    const data = localStorage.getItem('pos_attendance');
    return data ? JSON.parse(data) : [];
  },
  saveAttendance: (att: Attendance) => {
    const list = db.getAttendance();
    list.push(att);
    localStorage.setItem('pos_attendance', JSON.stringify(list));
    notify('success', 'تم تسجيل الحضور/الانصراف');
  },
  updateAttendance: (att: Attendance) => {
    const list = db.getAttendance().map((a) => (a.id === att.id ? att : a));
    localStorage.setItem('pos_attendance', JSON.stringify(list));
  },
  checkInEmployee: (employeeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const list = db.getAttendance();
    const existing = list.find((a) => a.employeeId === employeeId && a.date === today);
    if (existing) return false;
    const newRecord: Attendance = {
      id: Date.now().toString(),
      employeeId,
      date: today,
      status: 'present',
      checkIn: new Date().toISOString(),
    };
    db.saveAttendance(newRecord);
    return true;
  },
  checkOutEmployee: (employeeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const list = db.getAttendance();
    const record = list.find((a) => a.employeeId === employeeId && a.date === today);
    if (!record || record.checkOut) return false;
    record.checkOut = new Date().toISOString();
    db.updateAttendance(record);
    return true;
  },
  getPayrolls: (): Payroll[] => {
    const data = localStorage.getItem('pos_payrolls');
    return data ? JSON.parse(data) : [];
  },
  generatePayroll: (employeeId: string, month: string) => {
    const emp = db.getEmployees().find((e) => e.id === employeeId);
    if (!emp) return null;
    const sales = db
      .getSales()
      .filter(
        (s) => s.employeeId === employeeId && s.date.startsWith(month) && s.status !== 'returned',
      );
    const totalSales = sales.reduce((acc, s) => acc + s.netTotal, 0);
    const commission = totalSales * (emp.commissionRate / 100);
    const payroll: Payroll = {
      id: Date.now().toString(),
      employeeId,
      month,
      baseSalary: emp.baseSalary,
      totalCommissions: commission,
      deductions: 0,
      bonuses: 0,
      netSalary: emp.baseSalary + commission,
      status: 'pending',
    };
    const list = db.getPayrolls();
    const filtered = list.filter((p) => !(p.employeeId === employeeId && p.month === month));
    filtered.push(payroll);
    localStorage.setItem('pos_payrolls', JSON.stringify(filtered));
    return payroll;
  },
  paySalary: (payrollId: string) => {
    const list = db.getPayrolls().map((p) => {
      if (p.id === payrollId) {
        db.saveExpense({
          id: Date.now().toString(),
          description: `راتب موظف ${p.month}`,
          amount: p.netSalary,
          category: 'رواتب',
          date: new Date().toISOString(),
        });
        return { ...p, status: 'paid' as const, paymentDate: new Date().toISOString() };
      }
      return p;
    });
    localStorage.setItem('pos_payrolls', JSON.stringify(list));
    logAction('رواتب', `صرف راتب #${payrollId}`, 'info');
  },
  getCustomers: (): Customer[] => {
    const data = localStorage.getItem('pos_customers');
    return data ? JSON.parse(data) : INITIAL_CUSTOMERS;
  },
  getCustomerById: (id: string): Customer | undefined => {
    return db.getCustomers().find((c) => c.id === id);
  },
  saveCustomers: (customers: Customer[]): boolean => {
    try {
      localStorage.setItem('pos_customers', JSON.stringify(customers));
      return true;
    } catch (e) {
      alert('خطأ: الذاكرة ممتلئة!');
      return false;
    }
  },
  getSuppliers: (): Supplier[] => {
    const data = localStorage.getItem('pos_suppliers');
    return data ? JSON.parse(data) : INITIAL_SUPPLIERS;
  },
  saveSuppliers: (suppliers: Supplier[]): boolean => {
    try {
      localStorage.setItem('pos_suppliers', JSON.stringify(suppliers));
      return true;
    } catch (e) {
      alert('خطأ: الذاكرة ممتلئة!');
      return false;
    }
  },
  getEmployees: (): Employee[] => {
    const data = localStorage.getItem('pos_employees');
    return data ? JSON.parse(data) : INITIAL_EMPLOYEES;
  },
  saveEmployees: (employees: Employee[]) =>
    localStorage.setItem('pos_employees', JSON.stringify(employees)),
  getPartners: (): Partner[] => {
    const data = localStorage.getItem('pos_partners');
    return data ? JSON.parse(data) : INITIAL_PARTNERS;
  },
  savePartners: (partners: Partner[]) =>
    localStorage.setItem('pos_partners', JSON.stringify(partners)),
  getInstallments: (): Installment[] => {
    const data = localStorage.getItem('pos_installments');
    return data ? JSON.parse(data) : [];
  },
  saveInstallment: (inst: Installment) => {
    const list = db.getInstallments();
    list.push(inst);
    localStorage.setItem('pos_installments', JSON.stringify(list));
    notify('success', 'تم حفظ القسط');
  },
  updateInstallment: (updated: Installment): boolean => {
    try {
      let list = db.getInstallments();
      list = list.map((i) => (i.id === updated.id ? updated : i));
      localStorage.setItem('pos_installments', JSON.stringify(list));
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  payInstallment: (installmentId: string, amount: number, accountId: string): boolean => {
    try {
      const list = db.getInstallments();
      const inst = list.find((i) => i.id === installmentId);
      if (!inst) return false;
      inst.paidAmount += amount;
      if (inst.paidAmount >= inst.totalAmount) {
        inst.status = 'completed';
      }
      localStorage.setItem('pos_installments', JSON.stringify(list));
      db.processTreasuryTransaction({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        amount: amount,
        type: 'deposit',
        destinationAccountId: accountId,
        description: `سداد قسط فاتورة #${inst.saleId.slice(-6)}`,
        performedBy: 'System',
        referenceId: inst.id,
      });
      const customers = db.getCustomers();
      const cust = customers.find((c) => c.id === inst.customerId);
      if (cust) {
        cust.balance = Math.max(0, cust.balance - amount);
        db.saveCustomers(customers);
      }
      logAction('أقساط', `سداد مبلغ ${amount} للقسط #${inst.id.slice(-4)}`, 'info');
      notify('success', 'تم سداد القسط');
      return true;
    } catch (e) {
      notify('error', 'خطأ في السداد');
      return false;
    }
  },
  collectMaintenancePayment: (ticketId: string, amount: number, accountId: string): boolean => {
    try {
      const tickets = db.getMaintenanceTickets();
      const ticket = tickets.find((t) => t.id === ticketId);
      if (!ticket) return false;
      ticket.status = 'delivered';
      ticket.completedDate = new Date().toISOString();
      localStorage.setItem('pos_maintenance', JSON.stringify(tickets));
      db.processTreasuryTransaction({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        amount: amount,
        type: 'deposit',
        destinationAccountId: accountId,
        description: `إيراد صيانة تذكرة #${ticket.id.slice(-4)}`,
        performedBy: 'System',
        referenceId: ticket.id,
      });
      logAction('صيانة', `تسليم وتحصيل صيانة #${ticket.id.slice(-4)} بقيمة ${amount}`, 'info');
      notify('success', 'تم تحصيل الصيانة');
      return true;
    } catch (e) {
      notify('error', 'خطأ في التحصيل');
      return false;
    }
  },
  getExpenses: (): Expense[] => {
    const data = localStorage.getItem('pos_expenses');
    return data ? JSON.parse(data) : [];
  },
  saveExpense: (ex: Expense): boolean => {
    try {
      const list = db.getExpenses();
      list.push(ex);
      localStorage.setItem('pos_expenses', JSON.stringify(list));
      db.processTreasuryTransaction({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        amount: ex.amount,
        type: 'withdrawal',
        sourceAccountId: '1',
        description: `مصروف: ${ex.description}`,
        performedBy: 'System',
        referenceId: ex.id,
      });
      logAction('مصروفات', `تسجيل مصروف: ${ex.description} بقيمة ${ex.amount}`, 'info');
      notify('success', 'تم تسجيل المصروف');
      return true;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  deleteExpense: (id: string) => {
    let list = db.getExpenses();
    list = list.filter((e) => e.id !== id);
    localStorage.setItem('pos_expenses', JSON.stringify(list));
    notify('info', 'تم حذف المصروف');
  },
  saveRawMaterials: (materials: RawMaterial[]) => {
    localStorage.setItem('pos_raw_materials', JSON.stringify(materials));
    notify('success', 'تم حفظ الخامات');
  },
  getRawMaterials: (): RawMaterial[] => {
    const data = localStorage.getItem('pos_raw_materials');
    return data ? JSON.parse(data) : INITIAL_RAW_MATERIALS;
  },
  getFormulas: (): Formula[] => {
    const data = localStorage.getItem('pos_formulas');
    return data ? JSON.parse(data) : [];
  },
  saveFormula: (formula: Formula) => {
    const formulas = db.getFormulas();
    const existingIdx = formulas.findIndex((f) => f.productId === formula.productId);
    if (existingIdx >= 0) {
      formulas[existingIdx] = formula;
    } else {
      formulas.push(formula);
    }
    localStorage.setItem('pos_formulas', JSON.stringify(formulas));
    notify('success', 'تم حفظ التركيبة');
  },
  getProductionLogs: (): ProductionLog[] => {
    const data = localStorage.getItem('pos_production_logs');
    return data ? JSON.parse(data) : [];
  },
  manufactureProduct: (
    productId: string,
    quantityToProduce: number,
    expiryDate: string,
  ): { success: boolean; message: string } => {
    const formulas = db.getFormulas();
    const formula = formulas.find((f) => f.productId === productId);
    if (!formula) return { success: false, message: 'لم يتم العثور على وصفة' };
    const materials = db.getRawMaterials();
    for (const item of formula.items) {
      const material = materials.find((m) => m.id === item.materialId);
      if (!material) return { success: false, message: 'خامة ناقصة' };
      const requiredQty = item.quantity * quantityToProduce;
      if (material.stock < requiredQty) {
        return { success: false, message: `الكمية غير كافية: ${material.name}` };
      }
    }
    let materialsCost = 0;
    for (const item of formula.items) {
      const material = materials.find((m) => m.id === item.materialId)!;
      const requiredQty = item.quantity * quantityToProduce;
      material.stock -= requiredQty;
      materialsCost += material.costPerUnit * requiredQty;
    }
    db.saveRawMaterials(materials);
    const products = db.getProducts();
    const product = products.find((p) => p.id === productId);
    if (product) {
      product.stock += quantityToProduce;
      db.saveProducts(products);
      const today = new Date();
      const batchNumber = `BATCH-${today.getFullYear()}${(today.getMonth() + 1)
        .toString()
        .padStart(2, '0')}-${Date.now().toString().slice(-4)}`;
      logMovement(product.id, product.name, quantityToProduce, 'manufacturing', batchNumber);
      const logs = db.getProductionLogs();
      const totalBatchCost =
        materialsCost +
        formula.laborCost * quantityToProduce +
        formula.overheadCost * quantityToProduce;
      logs.push({
        id: Date.now().toString(),
        date: today.toISOString(),
        productId,
        quantityProduced: quantityToProduce,
        totalCost: totalBatchCost,
        batchNumber: batchNumber,
        expiryDate: expiryDate,
        status: 'completed',
      });
      localStorage.setItem('pos_production_logs', JSON.stringify(logs));
      logAction('تصنيع', `إنتاج تشغيلة ${batchNumber}`, 'info');
      notify('success', 'تم التصنيع بنجاح');
      return { success: true, message: `تم التصنيع (تشغيلة ${batchNumber})` };
    }
    return { success: false, message: 'المنتج غير موجود' };
  },
  getSettings: (): AppSettings => {
    const data = localStorage.getItem('pos_settings');
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  },
  saveSettings: (settings: AppSettings) => {
    localStorage.setItem('pos_settings', JSON.stringify(settings));
    logAction('إعدادات', 'تحديث إعدادات النظام', 'warning');
    notify('success', 'تم حفظ الإعدادات');
  },
  getUsers: (): SystemUser[] => {
    const data = localStorage.getItem('pos_users');
    return data ? JSON.parse(data) : INITIAL_USERS;
  },
  saveUsers: (users: SystemUser[]) => {
    localStorage.setItem('pos_users', JSON.stringify(users));
    notify('success', 'تم حفظ المستخدمين');
  },
  getCurrentUser: (): SystemUser | null => {
    const data = localStorage.getItem('pos_current_user');
    return data ? JSON.parse(data) : null;
  },
  login: (username: string, password: string): boolean => {
    const users = db.getUsers();
    const user = users.find((u) => u.username === username && u.password === password);
    if (user) {
      // Do not store password in current user object inside localStorage
      const { password, ...safeUser } = user;
      localStorage.setItem('pos_current_user', JSON.stringify(safeUser));
      logAction('تسجيل دخول', `دخول المستخدم: ${user.username}`, 'info');
      return true;
    }
    return false;
  },
  logout: () => {
    const user = db.getCurrentUser();
    if (user) logAction('تسجيل خروج', `خروج المستخدم: ${user.username}`, 'info');
    localStorage.removeItem('pos_current_user');
  },
  checkAuth: (): boolean => {
    return !!localStorage.getItem('pos_current_user');
  },
  updateUserPassword: (id: string, newPassword: string) => {
    const users = db.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx > -1) {
      users[idx].password = newPassword;
      db.saveUsers(users);
      // If the currently stored current user is the same user, update stored info
      // but do NOT store the password in localStorage for security.
      const currentUser = db.getCurrentUser();
      if (currentUser && currentUser.id === id) {
        const { password, ...safeCurrent } = currentUser;
        localStorage.setItem('pos_current_user', JSON.stringify(safeCurrent));
      }
      logAction('أمان', `تغيير كلمة المرور للمستخدم ${users[idx].username}`, 'warning');
    }
  },
  deleteUser: (id: string): { success: boolean; message: string } => {
    const currentUser = db.getCurrentUser();
    if (currentUser && currentUser.id === id) {
      return { success: false, message: 'لا يمكنك حذف الحساب الذي تستخدمه حالياً.' };
    }
    const users = db.getUsers();
    const userToDelete = users.find((u) => u.id === id);
    if (userToDelete?.role === 'admin') {
      const adminCount = users.filter((u) => u.role === 'admin').length;
      if (adminCount <= 1) {
        return { success: false, message: 'لا يمكن حذف المسؤول الأخير في النظام.' };
      }
    }
    const updated = users.filter((u) => u.id !== id);
    db.saveUsers(updated);
    logAction('مستخدمين', `تم حذف المستخدم ${userToDelete?.username}`, 'warning');
    return { success: true, message: 'تم حذف المستخدم بنجاح.' };
  },
  restoreBackup: (jsonData: unknown) => {
    try {
      const jd = jsonData as Record<string, unknown>;
      if (jd.products) localStorage.setItem('pos_products', JSON.stringify(jd.products));
      if (jd.sales) localStorage.setItem('pos_sales', JSON.stringify(jd.sales));
      if (jd.customers) localStorage.setItem('pos_customers', JSON.stringify(jd.customers));
      if (jd.suppliers) localStorage.setItem('pos_suppliers', JSON.stringify(jd.suppliers));
      if (jd.settings) localStorage.setItem('pos_settings', JSON.stringify(jd.settings));
      if (jd.employees) localStorage.setItem('pos_employees', JSON.stringify(jd.employees));
      if (jd.partners) localStorage.setItem('pos_partners', JSON.stringify(jd.partners));
      if (jd.expenses) localStorage.setItem('pos_expenses', JSON.stringify(jd.expenses));
      if (jd.users) localStorage.setItem('pos_users', JSON.stringify(jd.users));
      if (jd.formulas) localStorage.setItem('pos_formulas', JSON.stringify(jd.formulas));
      if (jd.raw_materials)
        localStorage.setItem('pos_raw_materials', JSON.stringify(jd.raw_materials));
      if (jd.shifts) localStorage.setItem('pos_shifts', JSON.stringify(jd.shifts));
      if (jd.quotations) localStorage.setItem('pos_quotations', JSON.stringify(jd.quotations));
      if (jd.maintenance) localStorage.setItem('pos_maintenance', JSON.stringify(jd.maintenance));
      if (jd.categories) localStorage.setItem('pos_categories', JSON.stringify(jd.categories));
      if (jd.coupons) localStorage.setItem('pos_coupons', JSON.stringify(jd.coupons));
      if (jd.cheques) localStorage.setItem('pos_cheques', JSON.stringify(jd.cheques));
      if (jd.purchase_returns)
        localStorage.setItem('pos_purchase_returns', JSON.stringify(jd.purchase_returns));
      if (jd.accounts) localStorage.setItem('pos_accounts', JSON.stringify(jd.accounts));
      if (jd.transactions)
        localStorage.setItem('pos_treasury_transactions', JSON.stringify(jd.transactions));
      logAction('استعادة نسخة', 'تم استعادة نسخة احتياطية للنظام', 'danger');
      return true;
    } catch (e) {
      console.error('Restore failed', e);
      return false;
    }
  },
  paySupplier: (supplierId: string, amount: number, accountId: string, notes: string): boolean => {
    try {
      const suppliers = db.getSuppliers();
      const supplier = suppliers.find((s) => s.id === supplierId);
      if (supplier) {
        supplier.balance = Math.max(0, supplier.balance - amount);
        db.saveSuppliers(suppliers);
        db.processTreasuryTransaction({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          amount: amount,
          type: 'withdrawal',
          sourceAccountId: accountId,
          description: `سداد دفعة للمورد: ${supplier.name}. ${notes}`,
          performedBy: 'System',
          referenceId: supplierId,
        });
        logAction('موردين', `سداد دفعة ${amount} للمورد ${supplier.name}`, 'info');
        notify('success', 'تم سداد المورد');
        return true;
      }
      return false;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  receiveCustomerPayment: (
    customerId: string,
    amount: number,
    accountId: string,
    notes: string,
  ): boolean => {
    try {
      const customers = db.getCustomers();
      const customer = customers.find((c) => c.id === customerId);
      if (customer) {
        customer.balance = Math.max(0, customer.balance - amount);
        db.saveCustomers(customers);
        db.processTreasuryTransaction({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          amount: amount,
          type: 'deposit',
          destinationAccountId: accountId,
          description: `استلام دفعة من العميل: ${customer.name}. ${notes}`,
          performedBy: 'System',
          referenceId: customerId,
        });
        logAction('عملاء', `استلام دفعة ${amount} من العميل ${customer.name}`, 'info');
        notify('success', 'تم استلام الدفعة');
        return true;
      }
      return false;
    } catch (e) {
      notify('error', 'الذاكرة ممتلئة');
      return false;
    }
  },
  getStorageUsage: () => {
    let total = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length * 2;
      }
    }
    return (total / 1024).toFixed(2);
  },

  getLastSaleId: (): string | null => {
    const sales = db.getSales();
    if (sales.length === 0) return null;
    return sales[sales.length - 1].id;
  },
};
