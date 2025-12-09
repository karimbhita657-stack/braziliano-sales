import React, { useState, useEffect } from 'react';
import { db } from '../services/dataService';
import type { Sale, Purchase } from '../types';
import { FileText, ArrowDown, ArrowUp, DollarSign } from 'lucide-react';

const TaxReport: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [quarter, setQuarter] = useState<number>(Math.floor((new Date().getMonth() + 3) / 3));
  const [year, setYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    setSales(db.getSales());
    setPurchases(db.getPurchases());
  }, []);

  const getQuarterDates = (q: number, y: number) => {
    const startMonth = (q - 1) * 3;
    const start = new Date(y, startMonth, 1);
    const end = new Date(y, startMonth + 3, 0);
    return { start, end };
  };

  const { start, end } = getQuarterDates(quarter, year);

  const filteredSales = sales.filter((s) => {
    const d = new Date(s.date);
    return d >= start && d <= end && s.status !== 'returned';
  });

  const filteredPurchases = purchases.filter((p) => {
    const d = new Date(p.date);
    return d >= start && d <= end;
  });

  const totalSales = filteredSales.reduce((acc, s) => acc + s.netTotal, 0);
  const outputTax = filteredSales.reduce((acc, s) => acc + s.tax, 0);

  const totalPurchases = filteredPurchases.reduce((acc, p) => acc + p.grandTotal, 0);
  // If purchases have no explicit tax recorded in older data, assume 0 or calculate backwards?
  // In our new Purchase type we have taxAmount.
  const inputTax = filteredPurchases.reduce((acc, p) => acc + (p.taxAmount || 0), 0);

  const netVat = outputTax - inputTax;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FileText className="text-emerald-600" /> الإقرارات الضريبية (VAT)
        </h2>
        <div className="flex gap-2">
          <select
            className="border p-2 rounded font-bold"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[2023, 2024, 2025].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            className="border p-2 rounded font-bold"
            value={quarter}
            onChange={(e) => setQuarter(Number(e.target.value))}
          >
            <option value={1}>الربع الأول (Q1)</option>
            <option value={2}>الربع الثاني (Q2)</option>
            <option value={3}>الربع الثالث (Q3)</option>
            <option value={4}>الربع الرابع (Q4)</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow border grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
        <div className="p-4 bg-green-50 rounded-lg border border-green-100">
          <h3 className="text-green-800 font-bold mb-2 flex items-center justify-center gap-2">
            <ArrowUp size={20} /> ضريبة المبيعات (المخرجات)
          </h3>
          <p className="text-3xl font-bold text-green-600">{outputTax.toLocaleString()} ج.م</p>
          <p className="text-xs text-green-500 mt-1">
            من إجمالي مبيعات: {totalSales.toLocaleString()}
          </p>
        </div>

        <div className="p-4 bg-red-50 rounded-lg border border-red-100">
          <h3 className="text-red-800 font-bold mb-2 flex items-center justify-center gap-2">
            <ArrowDown size={20} /> ضريبة المشتريات (المدخلات)
          </h3>
          <p className="text-3xl font-bold text-red-600">{inputTax.toLocaleString()} ج.م</p>
          <p className="text-xs text-red-500 mt-1">
            من إجمالي مشتريات: {totalPurchases.toLocaleString()}
          </p>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
          <h3 className="text-blue-800 font-bold mb-2 flex items-center justify-center gap-2">
            <DollarSign size={20} /> صافي الضريبة المستحقة
          </h3>
          <p className="text-3xl font-bold text-blue-600">{netVat.toLocaleString()} ج.م</p>
          <p className="text-xs text-blue-500 mt-1">
            {netVat > 0 ? 'مستحق للدفع للهيئة' : 'رصيد دائن لك'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700">تفاصيل فواتير الفترة</h3>
        </div>
        <div className="p-6">
          <p className="text-gray-500 text-center">
            يرجى مراجعة صفحة "التقارير" و "المشتريات" للحصول على كشف تفصيلي بالفواتير المدرجة في هذا
            الإقرار.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TaxReport;
