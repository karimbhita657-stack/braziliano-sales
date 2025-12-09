import React, { useState, useRef, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { AppSettings, SystemLog, Category, Coupon } from '../types';
import {
  Save,
  Download,
  Upload,
  Database,
  Store,
  RefreshCw,
  List,
  ShieldAlert,
  Trash2,
  Plus,
  Clock,
  AlertOctagon,
  Ticket,
  Activity,
  HardDrive,
  Info,
} from 'lucide-react';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'general' | 'categories' | 'coupons' | 'data' | 'logs' | 'about'
  >('general');
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [storageUsage, setStorageUsage] = useState(0); // in KB

  const [newCat, setNewCat] = useState({ name: '', type: 'product' });
  const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({
    code: '',
    type: 'fixed',
    value: 0,
    expiryDate: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    refreshData();
  }, [activeTab]);

  const refreshData = () => {
    setLogs(db.getSystemLogs());
    setCategories(db.getCategories());
    setCoupons(db.getCoupons());
    setSettings(db.getSettings());
    // Get storage usage
    const usage = db.getStorageUsage();
    setStorageUsage(Number(usage));
  };

  const handleSaveSettings = () => {
    db.saveSettings(settings);
    // notify handled in dataService
  };

  // Category Logic
  const handleAddCategory = () => {
    if (!newCat.name) return;
    db.saveCategory({
      id: Date.now().toString(),
      name: newCat.name,
      type: newCat.type as Category['type'],
    });
    setNewCat({ name: '', type: 'product' });
    refreshData();
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا التصنيف؟')) {
      db.deleteCategory(id);
      refreshData();
    }
  };

  // Coupon Logic
  const handleAddCoupon = () => {
    if (!newCoupon.code || !newCoupon.value || !newCoupon.expiryDate) {
      notify('error', 'يرجى ملء جميع الحقول');
      return;
    }
    db.saveCoupon({
      id: Date.now().toString(),
      code: newCoupon.code,
      type: newCoupon.type as Coupon['type'],
      value: Number(newCoupon.value),
      expiryDate: newCoupon.expiryDate as string,
      isActive: true,
      usageCount: 0,
    });
    setNewCoupon({ code: '', type: 'fixed', value: 0, expiryDate: '' });
    refreshData();
  };

  const toggleCouponStatus = (coupon: Coupon) => {
    db.saveCoupon({ ...coupon, isActive: !coupon.isActive });
    refreshData();
  };

  const handleDeleteCoupon = (id: string) => {
    if (confirm('حذف الكوبون؟')) {
      db.deleteCoupon(id);
      refreshData();
    }
  };

  const handleBackup = () => {
    const data = {
      products: db.getProducts(),
      sales: db.getSales(),
      customers: db.getCustomers(),
      settings: db.getSettings(),
      suppliers: db.getSuppliers(),
      employees: db.getEmployees(),
      partners: db.getPartners(),
      expenses: db.getExpenses(),
      users: db.getUsers(),
      formulas: db.getFormulas(),
      raw_materials: db.getRawMaterials(),
      categories: db.getCategories(),
      coupons: db.getCoupons(),
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pos_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (
          confirm(
            'تحذير: سيتم استبدال جميع البيانات الحالية بالبيانات الموجودة في ملف النسخة الاحتياطية. هل أنت متأكد؟',
          )
        ) {
          if (db.restoreBackup(json)) {
            notify('success', 'تم استعادة البيانات بنجاح! سيتم إعادة تحميل الصفحة.');
            setTimeout(() => window.location.reload(), 2000);
          } else {
            notify('error', 'حدث خطأ أثناء استعادة البيانات.');
          }
        }
      } catch (error) {
        notify('error', 'الملف غير صالح.');
      }
    };
    reader.readAsText(file);
  };

  const handleFactoryReset = () => {
    const confirmation = prompt(
      'تحذير شديد الخطورة: سيتم حذف جميع البيانات (المنتجات، المبيعات، العملاء، الإعدادات...) ولن يمكن استرجاعها.\n\nللتأكيد، اكتب "حذف" في المربع أدناه:',
    );
    if (confirmation === 'حذف') {
      localStorage.clear();
      notify('info', 'تم تصفير النظام بنجاح. سيتم إعادة التشغيل.');
      setTimeout(() => window.location.reload(), 2000);
    }
  };

  // 5MB Limit approx 5120 KB
  const usagePercent = Math.min((storageUsage / 5120) * 100, 100);

  return (
    <div className="space-y-6">
      {/* Tabs Header */}
      <div className="bg-white p-2 rounded-xl shadow-sm border flex gap-2 w-fit overflow-x-auto">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'general'
              ? 'bg-emerald-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Store size={18} /> عام
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'categories'
              ? 'bg-emerald-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <List size={18} /> التصنيفات
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'coupons'
              ? 'bg-emerald-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Ticket size={18} /> الكوبونات
        </button>
        <button
          onClick={() => setActiveTab('data')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'data' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Database size={18} /> البيانات
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'logs' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <ShieldAlert size={18} /> سجل النظام
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'about' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Info size={18} /> عن النظام
        </button>
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="font-bold text-xl mb-6 border-b pb-4">إعدادات المتجر والفاتورة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">اسم المتجر / الشركة</label>
              <input
                className="w-full border p-2 rounded"
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">العنوان</label>
              <input
                className="w-full border p-2 rounded"
                value={settings.storeAddress}
                onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">رابط الشعار (URL)</label>
              <input
                className="w-full border p-2 rounded"
                value={settings.logoUrl || ''}
                placeholder="https://example.com/logo.png"
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
              <input
                className="w-full border p-2 rounded"
                value={settings.storePhone}
                onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">رقم السجل التجاري</label>
              <input
                className="w-full border p-2 rounded"
                value={settings.commercialReg || ''}
                onChange={(e) => setSettings({ ...settings, commercialReg: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">الرقم الضريبي</label>
              <input
                className="w-full border p-2 rounded"
                value={settings.taxNumber || ''}
                onChange={(e) => setSettings({ ...settings, taxNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">نسبة الضريبة (%)</label>
              <input
                type="number"
                className="w-full border p-2 rounded"
                value={settings.taxRate}
                onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">نوع الطباعة الافتراضي</label>
              <select
                className="w-full border p-2 rounded"
                value={settings.printerType}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    printerType: e.target.value as AppSettings['printerType'],
                  })
                }
              >
                <option value="A4">طباعة مفصلة (A4)</option>
                <option value="80mm">طابعة كاشير حرارية (80mm)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">تذييل الفاتورة</label>
              <textarea
                className="w-full border p-2 rounded"
                rows={3}
                value={settings.invoiceFooter}
                onChange={(e) => setSettings({ ...settings, invoiceFooter: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-emerald-700 flex items-center gap-2"
            >
              <Save size={20} /> حفظ التغييرات
            </button>
          </div>
        </div>
      )}

      {/* Categories Manager */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white p-6 rounded-xl shadow border h-fit">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Plus size={18} /> إضافة تصنيف جديد
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">اسم التصنيف</label>
                <input
                  className="w-full border p-2 rounded"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">النوع</label>
                <select
                  className="w-full border p-2 rounded"
                  value={newCat.type}
                  onChange={(e) => setNewCat({ ...newCat, type: e.target.value })}
                >
                  <option value="product">منتجات (للمخزون)</option>
                  <option value="expense">مصروفات</option>
                </select>
              </div>
              <button
                onClick={handleAddCategory}
                className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700"
              >
                إضافة
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl shadow border overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">اسم التصنيف</th>
                  <th className="p-3">النوع</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {categories.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold">{c.name}</td>
                    <td className="p-3">
                      {c.type === 'product' ? (
                        <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs">
                          منتجات
                        </span>
                      ) : (
                        <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs">
                          مصروفات
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteCategory(c.id)}
                        className="text-red-500 hover:bg-red-50 p-1 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Coupons Manager */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white p-6 rounded-xl shadow border h-fit">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Ticket size={18} /> كوبون خصم جديد
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold mb-1">كود الكوبون</label>
                <input
                  className="w-full border p-2 rounded uppercase"
                  placeholder="SALE2024"
                  value={newCoupon.code}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-bold mb-1">النوع</label>
                  <select
                    className="w-full border p-2 rounded"
                    value={newCoupon.type}
                    onChange={(e) =>
                      setNewCoupon({ ...newCoupon, type: e.target.value as Coupon['type'] })
                    }
                  >
                    <option value="fixed">مبلغ ثابت</option>
                    <option value="percentage">نسبة مئوية</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-1">القيمة</label>
                  <input
                    type="number"
                    className="w-full border p-2 rounded"
                    value={newCoupon.value}
                    onChange={(e) => setNewCoupon({ ...newCoupon, value: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">تاريخ الانتهاء</label>
                <input
                  type="date"
                  className="w-full border p-2 rounded"
                  value={newCoupon.expiryDate}
                  onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                />
              </div>
              <button
                onClick={handleAddCoupon}
                className="w-full bg-purple-600 text-white py-2 rounded font-bold hover:bg-purple-700"
              >
                إنشاء الكوبون
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl shadow border overflow-hidden">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">الكود</th>
                  <th className="p-3">القيمة</th>
                  <th className="p-3">الانتهاء</th>
                  <th className="p-3">الاستخدامات</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="p-3 font-mono font-bold text-purple-700">{c.code}</td>
                    <td className="p-3 font-bold">
                      {c.value} {c.type === 'percentage' ? '%' : 'ج.م'}
                    </td>
                    <td className="p-3">{c.expiryDate}</td>
                    <td className="p-3 text-center bg-gray-100 rounded">{c.usageCount}</td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleCouponStatus(c)}
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {c.isActive ? 'نشط' : 'معطل'}
                      </button>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteCoupon(c.id)}
                        className="text-red-500 hover:bg-red-50 p-1 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-400">
                      لا توجد كوبونات
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Data Backup */}
      {activeTab === 'data' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow border grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold text-xl mb-4">حالة قاعدة البيانات</h3>

              {/* Storage Usage Bar */}
              <div className="mb-6 bg-gray-50 p-4 rounded-lg border">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold flex items-center gap-2">
                    <HardDrive size={16} /> استهلاك الذاكرة
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      usagePercent > 80 ? 'text-red-600' : 'text-green-600'
                    }`}
                  >
                    {usagePercent.toFixed(1)}% ({storageUsage} KB)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${
                      usagePercent > 80 ? 'bg-red-600' : 'bg-green-600'
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-gray-400 mt-2">
                  يعتمد النظام على ذاكرة المتصفح (localStorage) بحد أقصى ~5MB. يرجى أخذ نسخ احتياطية
                  دورياً لتفريغ المساحة.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between p-3 bg-gray-50 rounded border">
                  <span className="flex items-center gap-2">
                    <Activity size={16} /> المنتجات
                  </span>
                  <span className="font-bold">{db.getProducts().length}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded border">
                  <span className="flex items-center gap-2">
                    <Activity size={16} /> الفواتير
                  </span>
                  <span className="font-bold">{db.getSales().length}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded border">
                  <span className="flex items-center gap-2">
                    <Activity size={16} /> العملاء
                  </span>
                  <span className="font-bold">{db.getCustomers().length}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-xl mb-4">النسخ الاحتياطي واستعادة البيانات</h3>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleBackup}
                  className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-blue-50 flex items-center justify-center gap-2"
                >
                  <Download size={20} /> تحميل نسخة احتياطية (JSON)
                </button>

                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".json"
                  onChange={handleFileChange}
                />
                <button
                  onClick={handleRestoreClick}
                  className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-900 flex items-center justify-center gap-2"
                >
                  <Upload size={20} /> استعادة نسخة احتياطية
                </button>
              </div>

              <div className="mt-6 pt-6 border-t">
                <h4 className="font-bold text-red-800 mb-2 flex items-center gap-2 text-sm">
                  <AlertOctagon size={16} /> منطقة الخطر
                </h4>
                <button
                  onClick={handleFactoryReset}
                  className="w-full bg-red-100 text-red-700 px-6 py-2 rounded-lg font-bold hover:bg-red-200 flex items-center justify-center gap-2 text-sm"
                >
                  <Trash2 size={16} /> تصفير النظام (Factory Reset)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audit Logs */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-xl shadow border overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h3 className="font-bold text-gray-700">سجل نشاط النظام (Audit Logs)</h3>
          </div>
          <div className="max-h-[600px] overflow-y-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-100 text-gray-600 sticky top-0">
                <tr>
                  <th className="p-3">الوقت</th>
                  <th className="p-3">المستخدم</th>
                  <th className="p-3">الإجراء</th>
                  <th className="p-3">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className={`hover:bg-gray-50 border-l-4 ${
                      log.severity === 'danger'
                        ? 'border-l-red-500 bg-red-50'
                        : log.severity === 'warning'
                        ? 'border-l-orange-400'
                        : 'border-l-transparent'
                    }`}
                  >
                    <td className="p-3 text-gray-500 font-mono flex items-center gap-1">
                      <Clock size={12} /> {new Date(log.timestamp).toLocaleString('ar-EG')}
                    </td>
                    <td className="p-3 font-bold">{log.userName}</td>
                    <td className="p-3 font-bold text-gray-700">{log.action}</td>
                    <td className="p-3 text-gray-600">{log.details}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-400">
                      لا توجد سجلات
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* About */}
      {activeTab === 'about' && (
        <div className="bg-white p-8 rounded-xl shadow border text-center">
          <h1 className="text-3xl font-bold text-emerald-700 mb-2">برازليانو سيلز</h1>
          <p className="text-gray-500 mb-8">نظام إدارة المبيعات والمخازن المتكامل</p>

          <div className="max-w-md mx-auto space-y-4 text-sm bg-gray-50 p-6 rounded-xl border">
            <div className="flex justify-between">
              <span className="font-bold text-gray-600">الإصدار:</span>
              <span>v1.2.0 (Stable)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-gray-600">حقوق الملكية الفكرية:</span>
              <span className="font-bold text-emerald-800">د. كريم محمود</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-gray-600">الترخيص:</span>
              <span>نسخة كاملة (غير محدودة)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold text-gray-600">الدعم الفني:</span>
              <span>متوفر 24/7</span>
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-8">
            جميع الحقوق محفوظة © {new Date().getFullYear()}
          </p>
        </div>
      )}
    </div>
  );
};

export default Settings;
