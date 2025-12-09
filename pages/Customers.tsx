import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Customer, Sale, Installment, Account } from '../types';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Phone,
  User,
  Save,
  X,
  FileText,
  Wallet,
  Banknote,
} from 'lucide-react';

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<Partial<Customer>>({ name: '', phone: '', balance: 0 });

  // History Modal State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedCustomerHistory, setSelectedCustomerHistory] = useState<{
    customer: Customer;
    sales: Sale[];
    installments: Installment[];
  } | null>(null);

  // Payment State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState({
    customerId: '',
    amount: 0,
    accountId: '',
    notes: '',
  });

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setCustomers(db.getCustomers());
    setAccounts(db.getAccounts());
  };

  const handleSave = () => {
    if (!formData.name) {
      notify('error', 'الاسم مطلوب');
      return;
    }
    let updated = [...customers];
    if (editingCustomer) {
      updated = updated.map((c) =>
        c.id === editingCustomer.id ? ({ ...c, ...formData } as Customer) : c,
      );
    } else {
      updated.push({ id: Date.now().toString(), ...formData } as Customer);
    }
    if (db.saveCustomers(updated)) {
      setCustomers(updated);
      setIsModalOpen(false);
      setEditingCustomer(null);
      setFormData({ name: '', phone: '', balance: 0 });
      notify('success', 'تم حفظ العميل');
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد؟')) {
      const updated = customers.filter((c) => c.id !== id);
      if (db.saveCustomers(updated)) {
        setCustomers(updated);
        notify('info', 'تم حذف العميل');
      }
    }
  };

  const openHistory = (customer: Customer) => {
    const sales = db
      .getSales()
      .filter((s) => s.customerId === customer.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const installments = db.getInstallments().filter((i) => i.customerId === customer.id);
    setSelectedCustomerHistory({ customer, sales, installments });
    setIsHistoryOpen(true);
  };

  const openPayment = (customer: Customer) => {
    setPaymentData({ customerId: customer.id, amount: 0, accountId: '', notes: '' });
    setIsPayModalOpen(true);
  };

  const submitPayment = () => {
    if (paymentData.amount <= 0 || !paymentData.accountId) {
      notify('error', 'الرجاء إدخال المبلغ وتحديد الخزينة');
      return;
    }
    if (
      db.receiveCustomerPayment(
        paymentData.customerId,
        paymentData.amount,
        paymentData.accountId,
        paymentData.notes,
      )
    ) {
      setIsPayModalOpen(false);
      refreshData();
    }
  };

  const filtered = customers.filter((c) => c.name.includes(search) || c.phone.includes(search));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">إدارة العملاء</h2>
        <button
          onClick={() => {
            setEditingCustomer(null);
            setFormData({ name: '', phone: '', balance: 0 });
            setIsModalOpen(true);
          }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700"
        >
          <Plus size={20} /> إضافة عميل
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="بحث بالاسم أو الهاتف..."
              className="w-full pr-10 pl-4 py-2 border rounded-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4">الاسم</th>
              <th className="p-4">رقم الهاتف</th>
              <th className="p-4">الرصيد (عليه)</th>
              <th className="p-4">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50">
                <td className="p-4 font-medium flex items-center gap-2">
                  <User size={18} className="text-gray-400" /> {customer.name}
                </td>
                <td className="p-4 text-gray-600 flex items-center gap-2">
                  <Phone size={16} className="text-gray-400" /> {customer.phone}
                </td>
                <td
                  className={`p-4 font-bold ${
                    customer.balance > 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {customer.balance.toLocaleString()} ج.م
                </td>
                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => openPayment(customer)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded"
                    title="استلام دفعة"
                  >
                    <Banknote size={18} />
                  </button>
                  <button
                    onClick={() => openHistory(customer)}
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded"
                    title="سجل العمليات"
                  >
                    <FileText size={18} />
                  </button>
                  <button
                    onClick={() => {
                      setEditingCustomer(customer);
                      setFormData(customer);
                      setIsModalOpen(true);
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(customer.id)}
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
                {editingCustomer ? 'تعديل بيانات عميل' : 'إضافة عميل جديد'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">اسم العميل</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
              <h3 className="text-lg font-bold">استلام دفعة من العميل</h3>
              <button onClick={() => setIsPayModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">المبلغ المستلم</label>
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
                تأكيد الاستلام
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryOpen && selectedCustomerHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <FileText className="text-purple-600" /> سجل عمليات:{' '}
                  {selectedCustomerHistory.customer.name}
                </h3>
                <p className="text-sm text-gray-500">
                  الرصيد الحالي:{' '}
                  <span className="font-bold text-red-600">
                    {selectedCustomerHistory.customer.balance} ج.م
                  </span>
                </p>
              </div>
              <button onClick={() => setIsHistoryOpen(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 space-y-6">
              {/* Invoices */}
              <div>
                <h4 className="font-bold text-gray-700 mb-2 border-b pb-1">
                  سجل الفواتير والمبيعات
                </h4>
                <table className="w-full text-right text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2">رقم الفاتورة</th>
                      <th className="p-2">التاريخ</th>
                      <th className="p-2">المبلغ</th>
                      <th className="p-2">طريقة الدفع</th>
                      <th className="p-2">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {selectedCustomerHistory.sales.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="p-2 font-mono">#{s.id.slice(-6)}</td>
                        <td className="p-2">{new Date(s.date).toLocaleDateString('ar-EG')}</td>
                        <td className="p-2 font-bold">{s.netTotal.toLocaleString()}</td>
                        <td className="p-2">{s.paymentMethod}</td>
                        <td className="p-2">
                          {s.status === 'returned' ? (
                            <span className="text-red-500">مرتجع</span>
                          ) : (
                            <span className="text-green-500">مكتمل</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {selectedCustomerHistory.sales.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-gray-400">
                          لا توجد مبيعات
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Installments */}
              <div>
                <h4 className="font-bold text-gray-700 mb-2 border-b pb-1">سجل الأقساط والديون</h4>
                <table className="w-full text-right text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2">أصل الفاتورة</th>
                      <th className="p-2">تاريخ الاستحقاق</th>
                      <th className="p-2">المبلغ الكلي</th>
                      <th className="p-2">المدفوع</th>
                      <th className="p-2">المتبقي</th>
                      <th className="p-2">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {selectedCustomerHistory.installments.map((i) => (
                      <tr key={i.id} className="hover:bg-gray-50">
                        <td className="p-2 font-mono">#{i.saleId.slice(-6)}</td>
                        <td className="p-2">{new Date(i.dueDate).toLocaleDateString('ar-EG')}</td>
                        <td className="p-2">{i.totalAmount.toLocaleString()}</td>
                        <td className="p-2 text-green-600">{i.paidAmount.toLocaleString()}</td>
                        <td className="p-2 text-red-600 font-bold">
                          {(i.totalAmount - i.paidAmount).toLocaleString()}
                        </td>
                        <td className="p-2">
                          {i.status === 'completed' ? (
                            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs">
                              خالص
                            </span>
                          ) : (
                            <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs">
                              نشط
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {selectedCustomerHistory.installments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-gray-400">
                          لا توجد أقساط
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
