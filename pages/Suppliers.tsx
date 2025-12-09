import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Supplier, Purchase, Account } from '../types';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Phone,
  Truck,
  Save,
  X,
  Building2,
  ShoppingBag,
  Banknote,
} from 'lucide-react';

const Suppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    phone: '',
    companyName: '',
    balance: 0,
  });

  // History State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedSupplierHistory, setSelectedSupplierHistory] = useState<{
    supplier: Supplier;
    purchases: Purchase[];
  } | null>(null);

  // Payment State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState({
    supplierId: '',
    amount: 0,
    accountId: '',
    notes: '',
  });

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setSuppliers(db.getSuppliers());
    setAccounts(db.getAccounts());
  };

  const handleSave = () => {
    if (!formData.name) {
      notify('error', 'الاسم مطلوب');
      return;
    }
    let updated = [...suppliers];
    if (editingSupplier) {
      updated = updated.map((s) =>
        s.id === editingSupplier.id ? ({ ...s, ...formData } as Supplier) : s,
      );
    } else {
      updated.push({ id: Date.now().toString(), ...formData } as Supplier);
    }
    if (db.saveSuppliers(updated)) {
      setSuppliers(updated);
      setIsModalOpen(false);
      setEditingSupplier(null);
      setFormData({ name: '', phone: '', companyName: '', balance: 0 });
      notify('success', 'تم حفظ المورد');
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد؟')) {
      const updated = suppliers.filter((s) => s.id !== id);
      if (db.saveSuppliers(updated)) {
        setSuppliers(updated);
        notify('info', 'تم حذف المورد');
      }
    }
  };

  const openHistory = (supplier: Supplier) => {
    const purchases = db
      .getPurchases()
      .filter((p) => p.supplierId === supplier.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setSelectedSupplierHistory({ supplier, purchases });
    setIsHistoryOpen(true);
  };

  const openPayment = (supplier: Supplier) => {
    setPaymentData({ supplierId: supplier.id, amount: 0, accountId: '', notes: '' });
    setIsPayModalOpen(true);
  };

  const submitPayment = () => {
    if (paymentData.amount <= 0 || !paymentData.accountId) {
      notify('error', 'الرجاء إدخال المبلغ وتحديد الخزينة');
      return;
    }
    if (
      db.paySupplier(
        paymentData.supplierId,
        paymentData.amount,
        paymentData.accountId,
        paymentData.notes,
      )
    ) {
      setIsPayModalOpen(false);
      refreshData();
    }
  };

  const filtered = suppliers.filter(
    (s) => s.name.includes(search) || s.companyName.includes(search),
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">إدارة الموردين</h2>
        <button
          onClick={() => {
            setEditingSupplier(null);
            setFormData({ name: '', phone: '', companyName: '', balance: 0 });
            setIsModalOpen(true);
          }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700"
        >
          <Plus size={20} /> إضافة مورد
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="بحث بالاسم أو الشركة..."
              className="w-full pr-10 pl-4 py-2 border rounded-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4">اسم المورد</th>
              <th className="p-4">الشركة</th>
              <th className="p-4">الهاتف</th>
              <th className="p-4">الرصيد (لنا/علينا)</th>
              <th className="p-4">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((supplier) => (
              <tr key={supplier.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium flex items-center gap-2">
                  <Truck size={18} className="text-gray-400" /> {supplier.name}
                </td>
                <td className="p-4 text-gray-600">
                  <span className="flex items-center gap-2">
                    <Building2 size={16} /> {supplier.companyName}
                  </span>
                </td>
                <td className="p-4 text-gray-600">{supplier.phone}</td>
                <td
                  className={`p-4 font-bold ${
                    supplier.balance > 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {supplier.balance.toLocaleString()} ج.م
                </td>
                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => openPayment(supplier)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded"
                    title="سداد دفعة"
                  >
                    <Banknote size={18} />
                  </button>
                  <button
                    onClick={() => openHistory(supplier)}
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded"
                    title="سجل المشتريات"
                  >
                    <ShoppingBag size={18} />
                  </button>
                  <button
                    onClick={() => {
                      setEditingSupplier(supplier);
                      setFormData(supplier);
                      setIsModalOpen(true);
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(supplier.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">
                {editingSupplier ? 'تعديل بيانات مورد' : 'إضافة مورد جديد'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">اسم المورد</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">اسم الشركة</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الرصيد الافتتاحي</label>
                <input
                  type="number"
                  className="w-full border rounded p-2"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
                />
              </div>
              <button
                onClick={handleSave}
                className="w-full bg-emerald-600 text-white py-2 rounded font-bold hover:bg-emerald-700 mt-4"
              >
                حفظ البيانات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPayModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">تسديد دفعة للمورد</h3>
              <button onClick={() => setIsPayModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">المبلغ المدفوع</label>
                <input
                  type="number"
                  className="w-full border p-2 rounded"
                  value={paymentData.amount}
                  onChange={(e) =>
                    setPaymentData({ ...paymentData, amount: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الخزينة / الحساب</label>
                <select
                  className="w-full border p-2 rounded"
                  value={paymentData.accountId}
                  onChange={(e) => setPaymentData({ ...paymentData, accountId: e.target.value })}
                >
                  <option value="">-- اختر الحساب --</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (رصيد: {acc.balance})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ملاحظات</label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={paymentData.notes}
                  onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                />
              </div>
              <button
                onClick={submitPayment}
                className="w-full bg-emerald-600 text-white py-2 rounded font-bold hover:bg-emerald-700"
              >
                تأكيد السداد
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryOpen && selectedSupplierHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-3xl h-[80vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <ShoppingBag className="text-purple-600" /> سجل مشتريات من:{' '}
                  {selectedSupplierHistory.supplier.name}
                </h3>
                <p className="text-sm text-gray-500">
                  رصيد المورد:{' '}
                  <span className="font-bold text-red-600">
                    {selectedSupplierHistory.supplier.balance} ج.م
                  </span>
                </p>
              </div>
              <button onClick={() => setIsHistoryOpen(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-0">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="p-3">رقم العملية</th>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">إجمالي الفاتورة</th>
                    <th className="p-3">المدفوع</th>
                    <th className="p-3">المنتجات</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selectedSupplierHistory.purchases.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono">#{p.id.slice(-6)}</td>
                      <td className="p-3">{new Date(p.date).toLocaleDateString('ar-EG')}</td>
                      <td className="p-3 font-bold">{p.totalAmount.toLocaleString()}</td>
                      <td className="p-3 text-green-600">{p.paidAmount.toLocaleString()}</td>
                      <td className="p-3 text-xs text-gray-500">
                        {p.items.map((i) => i.name).join(', ')}
                      </td>
                    </tr>
                  ))}
                  {selectedSupplierHistory.purchases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">
                        لا توجد عمليات شراء سابقة
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
