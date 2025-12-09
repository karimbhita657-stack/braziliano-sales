import React, { useEffect, useState } from 'react';
import { db, notify } from '../services/dataService';
import type { Sale, Expense, AppSettings } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  Download,
  Calendar,
  Eye,
  Receipt,
  TrendingDown,
  TrendingUp,
  RotateCcw,
  Filter,
  FileText,
  PieChart,
  Printer,
} from 'lucide-react';

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'income_statement'>('overview');
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());

  // Date Filters
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  useEffect(() => {
    // Set default range to current month
    const date = new Date();
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];
    setStartDate(firstDay);
    setEndDate(lastDay);

    setSales(db.getSales());
    setExpenses(db.getExpenses());
    setSettings(db.getSettings());
  }, []);

  // Filter Logic
  const filteredSales = sales.filter((s) => {
    const d = s.date.split('T')[0];
    return (!startDate || d >= startDate) && (!endDate || d <= endDate);
  });

  const filteredExpenses = expenses.filter((e) => {
    const d = e.date.split('T')[0];
    return (!startDate || d >= startDate) && (!endDate || d <= endDate);
  });

  // Profit Calculations based on Filtered Data
  const activeSales = filteredSales.filter((s) => s.status !== 'returned');

  const totalSales = activeSales.reduce((acc, s) => acc + s.netTotal, 0);
  const totalCostOfGoods = activeSales.reduce((acc, s) => {
    return acc + s.items.reduce((iAcc, item) => iAcc + item.buyPrice * item.quantity, 0);
  }, 0);
  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);

  const grossProfit = totalSales - totalCostOfGoods;
  const netProfit = grossProfit - totalExpenses;

  // Chart Data Grouping
  const salesByDate = activeSales.reduce((acc: Record<string, number>, sale) => {
    const date = sale.date.split('T')[0];
    acc[date] = (acc[date] || 0) + sale.netTotal;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(salesByDate)
    .map((date) => ({
      date,
      amount: salesByDate[date],
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const handleViewInvoice = (id: string) => {
    window.location.hash = `#/invoice/${id}`;
  };

  const handleReturnInvoice = (id: string) => {
    if (
      confirm('هل أنت متأكد من عمل مرتجع لهذه الفاتورة؟ سيتم استرجاع البضاعة للمخزن وخصم القيمة.')
    ) {
      if (db.returnSale(id)) {
        setSales(db.getSales());
        // Notification is handled in db.returnSale
      } else {
        notify('error', 'لا يمكن استرجاع الفاتورة (قد تكون مسترجعة مسبقاً)');
      }
    }
  };

  const handleExportExcel = () => {
    const headers = ['Invoice ID', 'Date', 'Employee', 'Total', 'Payment Method', 'Status'];
    const rows = filteredSales.map((s) => [
      s.id,
      s.date.split('T')[0],
      s.employeeId,
      s.netTotal.toString(),
      s.paymentMethod,
      s.status || 'completed',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      headers.join(',') +
      '\n' +
      rows.map((e) => e.join(',')).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sales_report_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('success', 'تم تصدير التقرير');
  };

  const printIncomeStatement = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 print:hidden">
        <h2 className="text-2xl font-bold text-gray-800">التقارير المالية والأرباح</h2>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600'
            }`}
          >
            <PieChart size={18} /> ملخص ورسوم بيانية
          </button>
          <button
            onClick={() => setActiveTab('income_statement')}
            className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 ${
              activeTab === 'income_statement'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600'
            }`}
          >
            <FileText size={18} /> قائمة الدخل (P&L)
          </button>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-lg shadow-sm border">
          <Filter size={18} className="text-gray-400" />
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-600">من:</span>
            <input
              type="date"
              className="border rounded p-1 text-sm"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-600">إلى:</span>
            <input
              type="date"
              className="border rounded p-1 text-sm"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Main Stats with Real Profit Logic */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-emerald-100">
              <h3 className="text-gray-500 mb-2 flex items-center gap-2">
                <TrendingUp size={16} /> إجمالي المبيعات (الصافي)
              </h3>
              <p className="text-2xl font-bold text-emerald-600">
                {totalSales.toLocaleString()} <span className="text-sm">ج.م</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">للفترة المحددة</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-100">
              <h3 className="text-gray-500 mb-2 flex items-center gap-2">
                <TrendingDown size={16} /> تكلفة البضاعة المباعة
              </h3>
              <p className="text-2xl font-bold text-orange-600">
                {totalCostOfGoods.toLocaleString()} <span className="text-sm">ج.م</span>
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">
              <h3 className="text-gray-500 mb-2 flex items-center gap-2">
                <Receipt size={16} /> المصروفات التشغيلية
              </h3>
              <p className="text-2xl font-bold text-red-600">
                {totalExpenses.toLocaleString()} <span className="text-sm">ج.م</span>
              </p>
            </div>
            <div
              className={`bg-white p-6 rounded-xl shadow-sm border ${
                netProfit >= 0 ? 'border-blue-100' : 'border-red-200'
              }`}
            >
              <h3 className="text-gray-500 mb-2 font-bold">صافي الربح النهائي</h3>
              <p
                className={`text-2xl font-bold ${
                  netProfit >= 0 ? 'text-blue-600' : 'text-red-600'
                }`}
              >
                {netProfit.toLocaleString()} <span className="text-sm">ج.م</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">بعد خصم التكلفة والمصاريف</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow border">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold">تحليل المبيعات اليومية (الفترة المحددة)</h3>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-2 bg-gray-100 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-200"
              >
                <Download size={14} /> تصدير Excel
              </button>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow border overflow-hidden">
            <h3 className="font-bold mb-4">سجل الفواتير (الفترة المحددة)</h3>
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3">رقم الفاتورة</th>
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">الموظف</th>
                  <th className="p-3">طريقة الدفع</th>
                  <th className="p-3">المبلغ</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredSales
                  .slice()
                  .reverse()
                  .map((sale) => (
                    <tr
                      key={sale.id}
                      className={`hover:bg-gray-50 ${
                        sale.status === 'returned' ? 'bg-red-50' : ''
                      }`}
                    >
                      <td className="p-3 font-mono">#{sale.id.slice(-6)}</td>
                      <td className="p-3">{new Date(sale.date).toLocaleString('ar-EG')}</td>
                      <td className="p-3">موظف #{sale.employeeId}</td>
                      <td className="p-3">{sale.paymentMethod}</td>
                      <td className="p-3 font-bold text-emerald-600">
                        {sale.netTotal.toLocaleString()} ج.م
                      </td>
                      <td className="p-3">
                        {sale.status === 'returned' ? (
                          <span className="text-red-600 font-bold text-xs border border-red-200 bg-red-100 px-2 py-1 rounded">
                            مرتجع
                          </span>
                        ) : (
                          <span className="text-green-600 font-bold text-xs border border-green-200 bg-green-100 px-2 py-1 rounded">
                            مكتمل
                          </span>
                        )}
                      </td>
                      <td className="p-3 flex gap-2">
                        <button
                          onClick={() => handleViewInvoice(sale.id)}
                          className="text-blue-600 hover:bg-blue-100 p-2 rounded flex items-center gap-1"
                          title="عرض الفاتورة"
                        >
                          <Eye size={16} />
                        </button>
                        {sale.status !== 'returned' && (
                          <button
                            onClick={() => handleReturnInvoice(sale.id)}
                            className="text-red-600 hover:bg-red-100 p-2 rounded flex items-center gap-1"
                            title="عمل مرتجع"
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                {filteredSales.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      لا توجد بيانات في هذه الفترة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Income Statement (Printable) */}
      {activeTab === 'income_statement' && (
        <div className="bg-white p-10 max-w-4xl mx-auto shadow-lg print:shadow-none print:w-full print:max-w-none">
          <div className="text-center mb-8 pb-4 border-b-2 border-black">
            <h1 className="text-2xl font-bold mb-2">{settings.storeName}</h1>
            <h2 className="text-xl">قائمة الدخل (Income Statement)</h2>
            <p className="text-gray-500 mt-2">
              عن الفترة من {startDate} إلى {endDate}
            </p>
          </div>

          <div className="space-y-6 text-lg">
            {/* Revenue */}
            <div>
              <h3 className="font-bold text-emerald-800 bg-emerald-50 p-2">الإيرادات (Revenues)</h3>
              <div className="flex justify-between px-4 py-2 border-b">
                <span>إجمالي المبيعات</span>
                <span>{totalSales.toLocaleString()}</span>
              </div>
              <div className="flex justify-between px-4 py-2 border-b font-bold">
                <span>صافي المبيعات</span>
                <span>{totalSales.toLocaleString()}</span>
              </div>
            </div>

            {/* COGS */}
            <div>
              <h3 className="font-bold text-orange-800 bg-orange-50 p-2">
                تكلفة البضاعة المباعة (COGS)
              </h3>
              <div className="flex justify-between px-4 py-2 border-b">
                <span>تكلفة المشتريات/البضاعة</span>
                <span>({totalCostOfGoods.toLocaleString()})</span>
              </div>
            </div>

            {/* Gross Profit */}
            <div className="flex justify-between px-4 py-3 bg-gray-100 font-bold text-xl border-y-2 border-black">
              <span>مجمل الربح (Gross Profit)</span>
              <span>{grossProfit.toLocaleString()}</span>
            </div>

            {/* Expenses */}
            <div>
              <h3 className="font-bold text-red-800 bg-red-50 p-2">
                المصروفات التشغيلية (Expenses)
              </h3>
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between px-4 py-2 border-b text-sm text-gray-600"
                  >
                    <span>
                      {ex.description} ({ex.category})
                    </span>
                    <span>{ex.amount.toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <div className="px-4 py-2 text-gray-400 text-sm">لا توجد مصروفات</div>
              )}
              <div className="flex justify-between px-4 py-2 border-b font-bold mt-2">
                <span>إجمالي المصروفات</span>
                <span>({totalExpenses.toLocaleString()})</span>
              </div>
            </div>

            {/* Net Profit */}
            <div className="flex justify-between px-4 py-4 bg-blue-600 text-white font-bold text-2xl mt-8">
              <span>صافي الربح / الخسارة (Net Profit)</span>
              <span>{netProfit.toLocaleString()} ج.م</span>
            </div>
          </div>

          <div className="mt-12 text-center print:hidden">
            <button
              onClick={printIncomeStatement}
              className="bg-gray-800 text-white px-8 py-3 rounded-lg font-bold hover:bg-gray-900 shadow-lg flex items-center gap-2 mx-auto"
            >
              <Printer size={20} /> طباعة القائمة
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
