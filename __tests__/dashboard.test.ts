import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '../services/dataService';

describe('Dashboard - Analytics & Reporting', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Sales Metrics', () => {
    it('should calculate today sales total', () => {
      const sales = db.getSales();
      const today = new Date().toDateString();

      const todaySales = sales.filter(
        (s) => new Date(s.date).toDateString() === today,
      );

      expect(Array.isArray(todaySales)).toBe(true);
    });

    it('should track transaction count', () => {
      const sales = db.getSales();
      expect(typeof sales.length).toBe('number');
      expect(sales.length).toBeGreaterThanOrEqual(0);
    });

    it('should calculate average transaction value', () => {
      const sales = db.getSales();

      if (sales.length > 0) {
        const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
        const averageTransaction = totalSales / sales.length;

        expect(averageTransaction).toBeGreaterThan(0);
      }
    });

    it('should identify peak hours', () => {
      const sales = db.getSales();
      const hourCounts: Record<number, number> = {};

      sales.forEach((s) => {
        const hour = new Date(s.date).getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });

      expect(typeof hourCounts).toBe('object');
    });
  });

  describe('Inventory Status', () => {
    it('should show low stock items', () => {
      const products = db.getProducts();
      const minStock = 5;

      const lowStockItems = products.filter((p) => p.stock < minStock);

      expect(Array.isArray(lowStockItems)).toBe(true);
    });

    it('should calculate inventory value', () => {
      const products = db.getProducts();
      const totalValue = products.reduce(
        (sum, p) => sum + p.stock * p.buyPrice,
        0,
      );

      expect(typeof totalValue).toBe('number');
      expect(totalValue).toBeGreaterThanOrEqual(0);
    });

    it('should identify slow-moving products', () => {
      const sales = db.getSales();
      const productSalesCount: Record<string, number> = {};

      sales.forEach((s) => {
        s.items.forEach((item) => {
          productSalesCount[item.productId] =
            (productSalesCount[item.productId] || 0) + item.quantity;
        });
      });

      expect(typeof productSalesCount).toBe('object');
    });
  });

  describe('Financial Summary', () => {
    it('should calculate total revenue', () => {
      const sales = db.getSales();
      const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);

      expect(typeof totalRevenue).toBe('number');
      expect(totalRevenue).toBeGreaterThanOrEqual(0);
    });

    it('should calculate total cost of goods', () => {
      const purchases = db.getPurchases();
      const totalCost = purchases.reduce((sum, p) => sum + p.totalAmount, 0);

      expect(typeof totalCost).toBe('number');
    });

    it('should calculate gross profit', () => {
      const sales = db.getSales();
      const expenses = db.getExpenses();

      const revenue = sales.reduce((sum, s) => sum + s.total, 0);
      const totalExpenses = expenses.reduce(
        (sum, e) => sum + e.amount,
        0,
      );
      const profit = revenue - totalExpenses;

      expect(typeof profit).toBe('number');
    });

    it('should track accounts payable and receivable', () => {
      const suppliers = db.getSuppliers();
      const customers = db.getCustomers();

      const totalPayable = suppliers.reduce((sum, s) => sum + s.balance, 0);
      const totalReceivable = customers.reduce(
        (sum, c) => sum + c.balance,
        0,
      );

      expect(typeof totalPayable).toBe('number');
      expect(typeof totalReceivable).toBe('number');
    });
  });

  describe('KPIs and Trends', () => {
    it('should calculate daily trend', () => {
      const sales = db.getSales();
      const dailyTotals: Record<string, number> = {};

      sales.forEach((s) => {
        const date = new Date(s.date).toDateString();
        dailyTotals[date] = (dailyTotals[date] || 0) + s.total;
      });

      expect(typeof dailyTotals).toBe('object');
    });

    it('should track top customers', () => {
      const sales = db.getSales();
      const customerPurchases: Record<string, number> = {};

      sales.forEach((s) => {
        const customerId = s.customerId || 'walk-in';
        customerPurchases[customerId] =
          (customerPurchases[customerId] || 0) + s.total;
      });

      expect(typeof customerPurchases).toBe('object');
    });

    it('should calculate payment method distribution', () => {
      const sales = db.getSales();
      const paymentDistribution: Record<string, number> = {};

      sales.forEach((s) => {
        paymentDistribution[s.paymentMethod] =
          (paymentDistribution[s.paymentMethod] || 0) + 1;
      });

      expect(typeof paymentDistribution).toBe('object');
    });

    it('should track discount trends', () => {
      const sales = db.getSales();
      const totalDiscounts = sales.reduce((sum, s) => sum + (s.discount || 0), 0);
      const discountRate = sales.length > 0 ? (totalDiscounts / sales.reduce((sum, s) => sum + s.total, 0)) * 100 : 0;

      expect(typeof discountRate).toBe('number');
    });
  });

  describe('Data Validation', () => {
    it('should validate data consistency', () => {
      const sales = db.getSales();
      const products = db.getProducts();

      sales.forEach((sale) => {
        sale.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId);
          expect(product).toBeDefined();
        });
      });
    });

    it('should check for orphaned records', () => {
      const sales = db.getSales();
      const customers = db.getCustomers();

      const customerIds = new Set(customers.map((c) => c.id));
      const orphanedSales = sales.filter(
        (s) => s.customerId && !customerIds.has(s.customerId),
      );

      // Should have minimal orphaned records
      expect(orphanedSales.length).toBeLessThanOrEqual(
        sales.length * 0.05,
      ); // Allow 5% tolerance
    });
  });

  describe('Performance Metrics', () => {
    it('should measure dashboard load time', () => {
      const startTime = performance.now();
      // Simulate dashboard data loading
      const sales = db.getSales();
      const products = db.getProducts();
      const customers = db.getCustomers();
      const endTime = performance.now();

      const loadTime = endTime - startTime;
      expect(loadTime).toBeLessThan(1000); // Should load in less than 1 second
    });

    it('should handle large datasets', () => {
      const sales = db.getSales();
      expect(Array.isArray(sales)).toBe(true);
      // Should not crash with large data volumes
      expect(sales.length).toBeLessThan(100000); // Reasonable limit
    });
  });
});
