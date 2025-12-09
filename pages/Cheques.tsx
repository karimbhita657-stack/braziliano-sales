import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Cheque, Account } from '../types';
import {
  CreditCard,
  Plus,
  Trash2,
  CheckCircle,
  AlertOctagon,
  ArrowDownLeft,
  ArrowUpRight,
  X,
} from 'lucide-react';

const Cheques: React.FC = () => {
  const [cheques, setCheques] = useState<Cheque[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [form, setForm] = useState<Partial<Cheque>>({ type: 'incoming', status: 'pending' });
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');

  // Cash Modal State
  const [isCashModalOpen, setIsCashModalOpen] = useState(false);
  const [selectedChequeForCash, setSelectedChequeForCash] = useState<Cheque | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setCheques(db.getCheques());
    setAccounts(db.getAccounts());
  };

  const handleSave = () => {
    if (!form.chequeNumber || !form.amount || !form.partyName || !form.dueDate) {
      notify('error', 'الرجاء إكمال البيانات');
      return;
    }

    const newCheque: Cheque = {
      id: Date.now().toString(),
      chequeNumber: form.chequeNumber,
      bankName: form.bankName || 'غير محدد',
      amount: Number(form.amount),
      issueDate: new Date().toISOString(),
      dueDate: form.dueDate,
      type: form.type || 'incoming',
      partyName: form.partyName,
      status: form.status || 'pending',
      notes: form.notes,
    };

    if (db.saveCheque(newCheque)) {
      refreshData();
      setForm({
        type: 'incoming',
        status: 'pending',
        amount: 0,
        chequeNumber: '',
        partyName: '',
        bankName: '',
        dueDate: '',
      });
    }
  };

  const openCashModal = (cheque: Cheque) => {
    setSelectedChequeForCash(cheque);
    setIsCashModalOpen(true);
  };

  const handleCashCheque = () => {
    if (!selectedChequeForCash || !selectedAccountId) {
      notify('error', 'اختر الحساب أولاً');
      return;
    }
    db.cashCheque(selectedChequeForCash.id, selectedAccountId);
    refreshData();
    setIsCashModalOpen(false);
    setSelectedChequeForCash(null);
    setSelectedAccountId('');
  };

  const updateStatus = (cheque: Cheque, status: Cheque['status']) => {
    if (db.saveCheque({ ...cheque, status })) {
      refreshData();
    }
  };

  const filteredCheques = cheques.filter((c) => c.type === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <CreditCard className="text-purple-600" /> إدارة الشيكات والأوراق المالية
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-white p-6 rounded-xl shadow border h-fit">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-purple-700">
            <Plus size={20} /> تسجيل شيك جديد
          </h3>
          <div className="space-y-3">
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setForm({ ...form, type: 'incoming' })}
                className={`flex-1 py-1 text-sm font-bold rounded ${
                  form.type === 'incoming' ? 'bg-white shadow text-green-600' : 'text-gray-500'
                }`}
              >
                وارد (تحصيل)
              </button>
              <button
                onClick={() => setForm({ ...form, type: 'outgoing' })}
                className={`flex-1 py-1 text-sm font-bold rounded ${
                  form.type === 'outgoing' ? 'bg-white shadow text-red-600' : 'text-gray-500'
                }`}
              >
                صادر (دفع)
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">رقم الشيك</label>
              <input
                className="w-full border p-2 rounded"
                value={form.chequeNumber || ''}
                onChange={(e) => setForm({ ...form, chequeNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">اسم البنك</label>
              <input
                className="w-full border p-2 rounded"
                value={form.bankName || ''}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                placeholder="مثال: البنك الأهلي"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">المبلغ</label>
              <input
                type="number"
                className="w-full border p-2 rounded"
                value={form.amount || ''}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                {form.type === 'incoming' ? 'اسم العميل / المستفيد' : 'اسم المورد / الجهة'}
              </label>
              <input
                className="w-full border p-2 rounded"
                value={form.partyName || ''}
                onChange={(e) => setForm({ ...form, partyName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">تاريخ الاستحقاق</label>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={form.dueDate || ''}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">ملاحظات</label>
              <textarea
                className="w-full border p-2 rounded"
                value={form.notes || ''}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-purple-600 text-white py-2 rounded font-bold hover:bg-purple-700"
            >
              حفظ الشيك
            </button>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('incoming')}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 ${
                activeTab === 'incoming' ? 'bg-green-600 text-white' : 'bg-white text-gray-600'
              }`}
            >
              <ArrowDownLeft size={18} /> شيكات واردة (عملاء)
            </button>
            <button
              onClick={() => setActiveTab('outgoing')}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 ${
                activeTab === 'outgoing' ? 'bg-red-600 text-white' : 'bg-white text-gray-600'
              }`}
            >
              <ArrowUpRight size={18} /> شيكات صادرة (موردين)
            </button>
          </div>

          <div className="bg-white rounded-xl shadow border overflow-hidden">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-3">رقم الشيك</th>
                  <th className="p-3">البنك</th>
                  <th className="p-3">الطرف</th>
                  <th className="p-3">استحقاق</th>
                  <th className="p-3">المبلغ</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCheques.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="p-3 font-mono font-bold">{c.chequeNumber}</td>
                    <td className="p-3">{c.bankName}</td>
                    <td className="p-3">{c.partyName}</td>
                    <td className="p-3">{c.dueDate}</td>
                    <td className="p-3 font-bold text-lg">{c.amount.toLocaleString()}</td>
                    <td className="p-3">
                      {c.status === 'pending' && (
                        <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">
                          تحت التحصيل
                        </span>
                      )}
                      {c.status === 'cashed' && (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                          تم الصرف
                        </span>
                      )}
                      {c.status === 'returned' && (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                          مرتجع
                        </span>
                      )}
                    </td>
                    <td className="p-3 flex gap-2">
                      {c.status === 'pending' && (
                        <>
                          <button
                            onClick={() => openCashModal(c)}
                            className="text-green-600 hover:bg-green-50 p-1 rounded"
                            title="تأكيد الصرف"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => updateStatus(c, 'returned')}
                            className="text-red-600 hover:bg-red-50 p-1 rounded"
                            title="شيك مرتجع"
                          >
                            <AlertOctagon size={18} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredCheques.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      لا توجد شيكات
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cash Cheque Modal */}
      {isCashModalOpen && selectedChequeForCash && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">تحصيل/صرف الشيك</h3>
              <button onClick={() => setIsCashModalOpen(false)}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="mb-4 text-sm text-gray-600">
              <p>
                رقم الشيك:{' '}
                <span className="font-mono font-bold">{selectedChequeForCash.chequeNumber}</span>
              </p>
              <p>
                القيمة:{' '}
                <span className="font-bold">
                  {selectedChequeForCash.amount.toLocaleString()} ج.م
                </span>
              </p>
              <p className="mt-2 font-bold text-purple-700">
                {selectedChequeForCash.type === 'incoming'
                  ? 'سيتم إيداع المبلغ في:'
                  : 'سيتم خصم المبلغ من:'}
              </p>
            </div>

            <select
              className="w-full border p-3 rounded-lg mb-4"
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
            >
              <option value="">-- اختر الحساب المالي --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} (رصيد: {acc.balance})
                </option>
              ))}
            </select>

            <button
              onClick={handleCashCheque}
              className="w-full bg-emerald-600 text-white py-2 rounded font-bold hover:bg-emerald-700"
            >
              تأكيد العملية
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cheques;
