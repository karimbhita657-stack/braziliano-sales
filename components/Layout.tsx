import React, { useEffect, useState, useRef } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  UserCog,
  Wallet,
  PieChart,
  Settings,
  LogOut,
  Menu,
  Truck,
  FlaskConical,
  Receipt,
  ShieldCheck,
  FileText,
  ShoppingBag,
  AlertTriangle,
  Bell,
  User as UserIcon,
  ChevronDown,
  Clock,
  HelpCircle,
  FileBadge,
  Wrench,
  Calculator,
  Search,
  Command,
  Bike,
  ClipboardList,
  MessageSquare,
  Repeat,
  CreditCard,
  Landmark,
  Power,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { db } from '../services/dataService';
import type { SystemUser, Product, Customer, Sale } from '../types';
import FloatingCalculator from './FloatingCalculator';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);

  // Notification State
  const [notifications, setNotifications] = useState<
    { type: 'stock' | 'debt'; message: string; count: number }[]
  >([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Search State
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchResults, setSearchResults] = useState<{
    products: Product[];
    customers: Customer[];
    sales: Sale[];
  } | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Online Status
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Toast State
  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
  } | null>(null);

  useEffect(() => {
    setCurrentUser(db.getCurrentUser());
    checkNotifications();

    // Keyboard Shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search');
        searchInput?.focus();
      }
      if (e.key === 'F1') {
        e.preventDefault();
        setActiveTab('pos');
      }
      if (e.key === 'F2') {
        e.preventDefault();
        setActiveTab('inventory');
      }
      if (e.key === 'F3') {
        e.preventDefault();
        setActiveTab('dashboard');
      }
      if (e.key === 'F4') {
        e.preventDefault();
        setActiveTab('create_invoice');
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setGlobalSearch('');
        setSearchResults(null);
      }
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    const handleToast = (e: Event) => {
      const customEvent = e as CustomEvent;
      setToast(customEvent.detail);
      setTimeout(() => setToast(null), 3000);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('app-notification', handleToast);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('app-notification', handleToast);
    };
  }, []);

  const checkNotifications = () => {
    const alerts = [];
    const products = db.getProducts();
    const lowStock = products.filter((p) => p.stock <= p.minStockAlert).length;
    if (lowStock > 0) {
      alerts.push({
        type: 'stock' as const,
        message: `يوجد ${lowStock} منتجات منخفضة المخزون`,
        count: lowStock,
      });
    }
    const installments = db.getInstallments();
    const overdue = installments.filter(
      (i) => i.status === 'active' && new Date(i.dueDate) < new Date(),
    ).length;
    if (overdue > 0) {
      alerts.push({
        type: 'debt' as const,
        message: `يوجد ${overdue} أقساط متأخرة`,
        count: overdue,
      });
    }
    setNotifications(alerts);
  };

  const handleGlobalSearch = (term: string) => {
    setGlobalSearch(term);
    if (term.length < 2) {
      setSearchResults(null);
      return;
    }
    const products = db
      .getProducts()
      .filter((p) => p.name.includes(term) || p.barcode.includes(term))
      .slice(0, 3);
    const customers = db
      .getCustomers()
      .filter((c) => c.name.includes(term) || c.phone.includes(term))
      .slice(0, 3);
    const sales = db
      .getSales()
      .filter((s) => s.id.includes(term))
      .slice(0, 3);

    if (products.length || customers.length || sales.length) {
      setSearchResults({ products, customers, sales });
    } else {
      setSearchResults(null);
    }
  };

  const menuItems = [
    {
      id: 'dashboard',
      label: 'لوحة التحكم',
      icon: LayoutDashboard,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'pos',
      label: 'نقطة البيع (الكاشير)',
      icon: ShoppingCart,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'shifts',
      label: 'إدارة الورديات (Z-Report)',
      icon: Clock,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'create_invoice',
      label: 'فواتير مفصلة (B2B)',
      icon: FileText,
      roles: ['admin', 'manager', 'cashier'],
    },
    { id: 'treasury', label: 'الخزينة والحسابات', icon: Landmark, roles: ['admin', 'manager'] },
    {
      id: 'delivery',
      label: 'تتبع الطلبات والتوصيل',
      icon: Bike,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'chat',
      label: 'محادثة المخزن (تجهيز)',
      icon: MessageSquare,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'tasks',
      label: 'المهام والملاحظات',
      icon: ClipboardList,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'quotations',
      label: 'عروض الأسعار',
      icon: FileBadge,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'maintenance',
      label: 'الصيانة والدعم',
      icon: Wrench,
      roles: ['admin', 'manager', 'cashier'],
    },
    {
      id: 'purchases',
      label: 'المشتريات والتوريد',
      icon: ShoppingBag,
      roles: ['admin', 'manager'],
    },
    { id: 'purchase_returns', label: 'مرتجع المشتريات', icon: Repeat, roles: ['admin', 'manager'] },
    {
      id: 'manufacturing',
      label: 'التصنيع والتركيبات',
      icon: FlaskConical,
      roles: ['admin', 'manager'],
    },
    {
      id: 'inventory',
      label: 'المخزون والمنتجات',
      icon: Package,
      roles: ['admin', 'manager', 'cashier'],
    },
    { id: 'shortages', label: 'تقرير النواقص', icon: AlertTriangle, roles: ['admin', 'manager'] },
    { id: 'customers', label: 'العملاء', icon: Users, roles: ['admin', 'manager', 'cashier'] },
    { id: 'suppliers', label: 'الموردين', icon: Truck, roles: ['admin', 'manager'] },
    { id: 'expenses', label: 'المصروفات', icon: Receipt, roles: ['admin', 'manager'] },
    { id: 'cheques', label: 'إدارة الشيكات', icon: CreditCard, roles: ['admin', 'manager'] },
    { id: 'hr', label: 'الموارد البشرية (HR)', icon: Users, roles: ['admin'] },
    { id: 'installments', label: 'الأقساط والديون', icon: Wallet, roles: ['admin', 'manager'] },
    { id: 'management', label: 'الشركاء والعمولات', icon: UserCog, roles: ['admin'] },
    { id: 'users', label: 'المستخدمين والصلاحيات', icon: ShieldCheck, roles: ['admin'] },
    { id: 'reports', label: 'التقارير والأرباح', icon: PieChart, roles: ['admin', 'manager'] },
    { id: 'tax_report', label: 'الإقرارات الضريبية', icon: FileText, roles: ['admin'] },
    { id: 'settings', label: 'الإعدادات', icon: Settings, roles: ['admin'] },
    {
      id: 'help',
      label: 'المساعدة والدعم',
      icon: HelpCircle,
      roles: ['admin', 'manager', 'cashier'],
    },
  ];

  const handleLogout = () => {
    db.logout();
    window.location.reload();
  };

  const handleCloseApp = () => {
    if (confirm('هل أنت متأكد من إغلاق النظام؟')) {
      window.close();
    }
  };

  const filteredMenuItems = menuItems.filter((item) => {
    if (!currentUser) return false;
    return item.roles.includes(currentUser.role);
  });

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden print:hidden">
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } bg-slate-900 text-white transition-all duration-300 flex flex-col shadow-xl z-20`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-700">
          {isSidebarOpen && <h1 className="font-bold text-xl text-emerald-400">برازليانو سيلز</h1>}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <Menu size={24} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-2 px-2">
            {filteredMenuItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center p-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-emerald-600 text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                  title={!isSidebarOpen ? item.label : ''}
                >
                  <item.icon size={24} className={isSidebarOpen ? 'ml-3' : 'mx-auto'} />
                  {isSidebarOpen && <span className="font-medium text-sm">{item.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-slate-700 space-y-2">
          {isSidebarOpen && currentUser && (
            <div
              className="mb-2 text-xs text-gray-400 text-center cursor-pointer hover:text-white"
              onClick={() => setActiveTab('profile')}
            >
              مسجل كـ: <span className="text-white font-bold">{currentUser.fullName}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center p-2 text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors"
            title="تسجيل خروج"
          >
            <LogOut size={24} className={isSidebarOpen ? 'ml-3' : 'mx-auto'} />
            {isSidebarOpen && <span>تسجيل خروج</span>}
          </button>

          <button
            onClick={handleCloseApp}
            className="w-full flex items-center p-2 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
            title="إغلاق النظام"
          >
            <Power size={24} className={isSidebarOpen ? 'ml-3' : 'mx-auto'} />
            {isSidebarOpen && <span>إغلاق النظام</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto relative flex flex-col">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              {activeTab === 'profile'
                ? 'الملف الشخصي'
                : menuItems.find((i) => i.id === activeTab)?.label}
            </h2>
            {/* Online Indicator */}
            <div
              className={`px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1 ${
                isOnline ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
              {isOnline ? 'متصل' : 'غير متصل'}
            </div>
          </div>
          <div className="flex-1 max-w-lg mx-6 relative" ref={searchRef}>
            <div className="relative">
              <Search className="absolute right-3 top-2.5 text-gray-400" size={18} />
              <input
                id="global-search"
                type="text"
                placeholder="بحث شامل (Ctrl + K)"
                className="w-full pr-10 pl-12 py-2 bg-gray-100 border border-transparent focus:bg-white focus:border-emerald-500 rounded-lg transition-all outline-none text-sm"
                value={globalSearch}
                onChange={(e) => handleGlobalSearch(e.target.value)}
              />
              <div className="absolute left-2 top-2 px-1.5 py-0.5 bg-gray-200 rounded text-[10px] text-gray-500 font-mono">
                Ctrl K
              </div>
            </div>
            {searchResults && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in slide-in-from-top-2">
                {searchResults.products.length > 0 && (
                  <div className="p-2 border-b">
                    <div className="text-[10px] uppercase font-bold text-gray-400 mb-1 px-2">
                      المنتجات
                    </div>
                    {searchResults.products.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setActiveTab('inventory');
                          setGlobalSearch('');
                          setSearchResults(null);
                        }}
                        className="p-2 hover:bg-emerald-50 rounded cursor-pointer flex justify-between items-center group"
                      >
                        <span className="font-medium text-sm group-hover:text-emerald-700">
                          {p.name}
                        </span>
                        <span className="text-xs bg-gray-100 px-1 rounded">{p.stock}</span>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.customers.length > 0 && (
                  <div className="p-2 border-b">
                    <div className="text-[10px] uppercase font-bold text-gray-400 mb-1 px-2">
                      العملاء
                    </div>
                    {searchResults.customers.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          setActiveTab('customers');
                          setGlobalSearch('');
                          setSearchResults(null);
                        }}
                        className="p-2 hover:bg-blue-50 rounded cursor-pointer flex justify-between items-center group"
                      >
                        <span className="font-medium text-sm group-hover:text-blue-700">
                          {c.name}
                        </span>
                        <span className="text-xs text-gray-400">{c.phone}</span>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.sales.length > 0 && (
                  <div className="p-2">
                    <div className="text-[10px] uppercase font-bold text-gray-400 mb-1 px-2">
                      الفواتير
                    </div>
                    {searchResults.sales.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => {
                          window.location.hash = `#/invoice/${s.id}`;
                          setGlobalSearch('');
                          setSearchResults(null);
                        }}
                        className="p-2 hover:bg-purple-50 rounded cursor-pointer flex justify-between items-center group"
                      >
                        <span className="font-medium text-sm font-mono group-hover:text-purple-700">
                          #{s.id.slice(-6)}
                        </span>
                        <span className="text-xs font-bold text-emerald-600">{s.netTotal}</span>
                      </div>
                    ))}
                  </div>
                )}
                {!searchResults.products.length &&
                  !searchResults.customers.length &&
                  !searchResults.sales.length && (
                    <div className="p-4 text-center text-sm text-gray-400">
                      لا توجد نتائج مطابقة
                    </div>
                  )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              >
                <Bell size={24} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-white">
                    {notifications.reduce((acc, n) => acc + n.count, 0)}
                  </span>
                )}
              </button>
              {isNotifOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  <div className="p-3 bg-gray-50 border-b font-bold text-gray-700 text-sm">
                    التنبيهات
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-400 text-sm">
                        لا توجد تنبيهات جديدة
                      </div>
                    ) : (
                      notifications.map((note, idx) => (
                        <div
                          key={idx}
                          className="p-3 border-b last:border-0 hover:bg-gray-50 cursor-pointer flex items-start gap-3"
                          onClick={() => {
                            setIsNotifOpen(false);
                            if (note.type === 'stock') setActiveTab('shortages');
                            if (note.type === 'debt') setActiveTab('installments');
                          }}
                        >
                          <div
                            className={`w-2 h-2 rounded-full mt-2 ${
                              note.type === 'stock' ? 'bg-red-500' : 'bg-orange-500'
                            }`}
                          ></div>
                          <div>
                            <p className="text-sm font-medium text-gray-800">{note.message}</p>
                            <p className="text-xs text-blue-600 mt-1 font-bold">عرض التفاصيل</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div
              className="flex items-center gap-3 cursor-pointer p-1 pr-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all"
              onClick={() => setActiveTab('profile')}
            >
              <div className="flex flex-col items-end">
                <span className="text-sm font-bold text-gray-800">{currentUser?.fullName}</span>
                <span className="text-[10px] text-gray-500 uppercase bg-gray-200 px-1 rounded">
                  {currentUser?.role}
                </span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 text-white rounded-full flex items-center justify-center font-bold shadow-md">
                {currentUser?.fullName.charAt(0)}
              </div>
            </div>
          </div>
        </header>
        <div className="p-6 flex-1">{children}</div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-white font-bold animate-in slide-in-from-right-10 fade-in duration-300 border border-white/10 ${
            toast.type === 'error'
              ? 'bg-red-600'
              : toast.type === 'success'
              ? 'bg-emerald-600'
              : toast.type === 'warning'
              ? 'bg-orange-500'
              : 'bg-blue-600'
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="hover:bg-white/20 rounded-full p-1">
            <X size={18} />
          </button>
        </div>
      )}

      <FloatingCalculator />
    </div>
  );
};

export default Layout;
