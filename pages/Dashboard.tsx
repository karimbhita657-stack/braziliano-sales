import React, { useEffect, useState } from 'react';
import { StatCard } from '../components/StatsComponents';
import {
  DollarSign,
  Package,
  TrendingUp,
  BrainCircuit,
  Trophy,
  ShieldAlert,
  Clock,
  PieChart as PieChartIcon,
  CreditCard,
  ClipboardList,
  Wallet,
  Landmark,
  Layers,
  RefreshCw,
  ShoppingCart,
  PlusCircle,
  UserPlus,
  Receipt,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { db, notify } from '../services/dataService';
import type { Sale, Product, SystemUser, Cheque, Task, Account, Expense } from '../types';
import { SystemLog } from '../types';
import { GoogleGenAI } from '@google/genai';

const Dashboard: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);

  // New States for Complete Dashboard
  const [cheques, setCheques] = useState<Cheque[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setSales(db.getSales());
    setProducts(db.getProducts());
    setExpenses(db.getExpenses());
    setCurrentUser(db.getCurrentUser());
    setCheques(db.getCheques());
    setTasks(db.getTasks());
    setAccounts(db.getAccounts());
  };

  const totalRevenue = sales.reduce((acc, sale) => acc + sale.netTotal, 0);
  const totalCostOfGoods = sales.reduce((acc, sale) => {
    const saleCost = sale.items.reduce((sAcc, item) => sAcc + item.buyPrice * item.quantity, 0);
    return acc + saleCost;
  }, 0);
  const totalExpensesAmount = expenses.reduce((acc, e) => acc + e.amount, 0);

  // Real Net Profit
  const totalProfit = totalRevenue - totalCostOfGoods - totalExpensesAmount;

  const lowStockCount = products.filter((p) => p.stock <= p.minStockAlert).length;

  // Inventory Valuation
  const inventoryValueBuy = products.reduce((acc, p) => acc + p.buyPrice * p.stock, 0);
  const inventoryValueSell = products.reduce((acc, p) => acc + p.sellPrice * p.stock, 0);

  const dueCheques = cheques
    .filter((c) => c.status === 'pending')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);
  const myTasks = tasks
    .filter((t) => !t.isCompleted && t.assignedTo === currentUser?.id)
    .slice(0, 3);
  const totalCash = accounts.reduce((acc, a) => acc + (a.type === 'cash' ? a.balance : 0), 0);
  const totalBank = accounts.reduce((acc, a) => acc + (a.type === 'bank' ? a.balance : 0), 0);

  // Prepare Chart Data
  const chartData = sales.slice(-10).map((sale, idx) => ({
    name: `فاتورة ${idx + 1}`,
    amount: sale.netTotal,
  }));

  const categorySales = React.useMemo(() => {
    const counts: Record<string, number> = {};
    sales.forEach((s) => {
      s.items.forEach((i) => {
        counts[i.category] = (counts[i.category] || 0) + i.sellPrice * i.quantity;
      });
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [sales]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const topSelling = React.useMemo(() => {
    const counts: Record<string, number> = {};
    sales.forEach((s) => {
      s.items.forEach((i) => {
        counts[i.name] = (counts[i.name] || 0) + i.quantity;
      });
    });
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
  }, [sales]);

  const handleAiAnalysis = async () => {
    if (!process.env.API_KEY) {
      setAiAnalysis('عذراً، لم يتم إعداد مفتاح API للذكاء الاصطناعي.');
      notify('error', 'مفتاح API غير موجود');
      return;
    }

    setLoadingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const summary = `
        Total Revenue: ${totalRevenue} EGP.
        Total Net Profit (after expenses): ${totalProfit} EGP.
        Inventory Value (Cost): ${inventoryValueBuy} EGP.
        Low Stock Items: ${lowStockCount}.
        Number of Sales: ${sales.length}.
        `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Act as a business consultant. Analyze this sales data summary for a retail shop and give 3 short, actionable strategic tips in Arabic: ${summary}`,
      });

      setAiAnalysis(response.text);
      notify('success', 'تم تحليل البيانات بنجاح');
    } catch (e) {
      setAiAnalysis('حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.');
      notify('error', 'فشل الاتصال بالذكاء الاصطناعي');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-gray-800">نظرة عامة على النظام</h2>
        <div className="flex gap-2">
          <a
            href="#/pos"
            className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-emerald-700 text-sm font-bold shadow"
          >
            <ShoppingCart size={16} /> بيع جديد
          </a>
          <a
            href="#/create_invoice"
            className="bg-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-blue-700 text-sm font-bold shadow"
          >
            <PlusCircle size={16} /> فاتورة
          </a>
          <a
            href="#/expenses"
            className="bg-red-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 hover:bg-red-700 text-sm font-bold shadow"
          >
            <Receipt size={16} /> مصروف
          </a>
          <button
            onClick={refreshData}
            className="text-gray-500 hover:text-emerald-600 flex items-center gap-1 text-xs font-bold bg-white px-3 py-1.5 rounded-lg shadow-sm border hover:shadow-md transition-all"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Stats Row 1: Financials */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="إجمالي المبيعات"
          value={`${totalRevenue.toLocaleString()} ج.م`}
          icon={DollarSign}
          color="bg-emerald-500"
          trend="+12%"
        />
        <StatCard
          title="صافي الأرباح (بعد المصاريف)"
          value={`${totalProfit.toLocaleString()} ج.م`}
          icon={TrendingUp}
          color={totalProfit >= 0 ? 'bg-blue-500' : 'bg-red-500'}
          trend={totalProfit >= 0 ? '+8%' : '-2%'}
        />

        {/* Treasury Cards */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm mb-1">السيولة النقدية (الكاش)</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalCash.toLocaleString()}</h3>
            <p className="text-xs text-gray-400 mt-2">في الخزينة</p>
          </div>
          <div className="p-4 rounded-full bg-green-100 text-green-600">
            <Wallet size={24} />
          </div>
        </div>

        {/* Inventory Value Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm mb-1">قيمة المخزون (رأس المال)</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {inventoryValueBuy.toLocaleString()}
            </h3>
            <p className="text-xs text-gray-400 mt-2">
              سعر بيع متوقع: {inventoryValueSell.toLocaleString()}
            </p>
          </div>
          <div className="p-4 rounded-full bg-purple-100 text-purple-600">
            <Layers size={24} />
          </div>
        </div>
      </div>

      {/* Row 2: Charts & Quick Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="font-bold text-gray-700 mb-4">حركة المبيعات الأخيرة</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  cursor={{ fill: '#f3f4f6' }}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Center Column */}
        <div className="space-y-6">
          {/* Cheques Alert */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
              <CreditCard size={18} className="text-purple-500" /> شيكات تستحق قريباً
            </h3>
            <div className="space-y-2">
              {dueCheques.map((c) => (
                <div
                  key={c.id}
                  className="p-2 border rounded-lg flex justify-between items-center text-sm bg-purple-50"
                >
                  <div>
                    <div className="font-bold text-purple-800">{c.amount.toLocaleString()} ج.م</div>
                    <div className="text-xs text-gray-500">
                      {new Date(c.dueDate).toLocaleDateString('ar-EG')} - {c.partyName}
                    </div>
                  </div>
                  <div
                    className={`text-[10px] font-bold px-2 py-1 rounded ${
                      c.type === 'incoming'
                        ? 'bg-green-200 text-green-800'
                        : 'bg-red-200 text-red-800'
                    }`}
                  >
                    {c.type === 'incoming' ? 'وارد' : 'صادر'}
                  </div>
                </div>
              ))}
              {dueCheques.length === 0 && (
                <p className="text-gray-400 text-center text-sm">لا توجد شيكات قريبة</p>
              )}
            </div>
          </div>

          {/* Tasks Alert */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
              <ClipboardList size={18} className="text-blue-500" /> مهامي المعلقة
            </h3>
            <div className="space-y-2">
              {myTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-2 border rounded-lg flex justify-between items-center text-sm bg-blue-50"
                >
                  <div>
                    <div className="font-bold text-blue-800">{t.title}</div>
                    <div className="text-xs text-gray-500">استحقاق: {t.dueDate}</div>
                  </div>
                  <div
                    className={`w-2 h-2 rounded-full ${
                      t.priority === 'high' ? 'bg-red-500' : 'bg-yellow-500'
                    }`}
                  ></div>
                </div>
              ))}
              {myTasks.length === 0 && (
                <p className="text-gray-400 text-center text-sm">لا توجد مهام نشطة</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Analysis & Logs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Category Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <PieChartIcon className="text-blue-500" size={20} /> المبيعات حسب التصنيف
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySales}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categorySales.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Trophy className="text-yellow-500" size={20} /> الأكثر مبيعاً
          </h3>
          <div className="space-y-3">
            {topSelling.length > 0 ? (
              topSelling.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center p-2 hover:bg-gray-50 rounded border-b last:border-0"
                >
                  <span className="text-sm font-medium text-gray-700">
                    <span className="font-bold text-gray-400 ml-2">#{idx + 1}</span>
                    {item.name}
                  </span>
                  <span className="text-sm font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                    {item.count}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center text-sm">لا توجد مبيعات كافية</p>
            )}
          </div>
        </div>

        {/* AI Advisor */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              <BrainCircuit className="text-purple-600" />
              المستشار الذكي
            </h3>
            <button
              onClick={handleAiAnalysis}
              disabled={loadingAi}
              className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200"
            >
              {loadingAi ? '...' : 'تحليل'}
            </button>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-sm text-gray-700 h-[200px] overflow-y-auto">
            {aiAnalysis ? (
              <div className="prose prose-sm font-arabic whitespace-pre-wrap">{aiAnalysis}</div>
            ) : (
              <p className="text-gray-400 text-center mt-8">اضغط "تحليل" للحصول على نصائح.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
