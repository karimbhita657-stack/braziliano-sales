import React, { useEffect, useState } from 'react';
import { db, notify } from '../services/dataService';
import type { Installment, Customer, Account } from '../types';
import { Calendar, CheckCircle, AlertCircle, Banknote, X } from 'lucide-react';

const Installments: React.FC = () => {
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Payment Modal State
  const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setInstallments(db.getInstallments());
    setCustomers(db.getCustomers());
    setAccounts(db.getAccounts());
  };

  const getCustomerName = (id: string) => customers.find((c) => c.id === id)?.name || 'غير معروف';

  const openPayModal = (inst: Installment) => {
    setSelectedInstallment(inst);
    setPayAmount(inst.totalAmount - inst.paidAmount);
    setIsModalOpen(true);
  };

  const handlePay = () => {
    if (!selectedInstallment || payAmount <= 0 || !selectedAccount) {
      notify('error', 'الرجاء إدخال المبلغ واختيار الخزينة');
      return;
    }

    const remaining = selectedInstallment.totalAmount - selectedInstallment.paidAmount;
    if (payAmount > remaining) {
      notify('error', 'المبلغ المدفوع أكبر من المتبقي!');
      return;
    }

    if (db.payInstallment(selectedInstallment.id, payAmount, selectedAccount)) {
      setIsModalOpen(false);
      refreshData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">إدارة الأقساط والمديونيات</h2>
        <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg font-bold">
          إجمالي المديونيات: {customers.reduce((acc, c) => acc + c.balance, 0).toLocaleString()} ج.م
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4">العميل</th>
              <th className="p-4">المبلغ الكلي</th>
              <th className="p-4">المدفوع</th>
              <th className="p-4">المتبقي</th>
              <th className="p-4">تاريخ الاستحقاق</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {installments.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-400">
                  لا توجد أقساط نشطة
                </td>
              </tr>
            ) : (
              installments.map((inst) => {
                const remaining = inst.totalAmount - inst.paidAmount;
                const isOverdue =
                  new Date(inst.dueDate) < new Date() && inst.status !== 'completed';
                return (
                  <tr key={inst.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold">{getCustomerName(inst.customerId)}</td>
                    <td className="p-4">{inst.totalAmount.toLocaleString()}</td>
                    <td className="p-4 text-green-600">{inst.paidAmount.toLocaleString()}</td>
                    <td className="p-4 text-red-600 font-bold">{remaining.toLocaleString()}</td>
                    <td className="p-4 flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      {new Date(inst.dueDate).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="p-4">
                      {inst.status === 'completed' ? (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex w-fit items-center gap-1">
                          <CheckCircle size={12} /> مسدد
                        </span>
                      ) : isOverdue ? (
                        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold flex w-fit items-center gap-1">
                          <AlertCircle size={12} /> متأخر
                        </span>
                      ) : (
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                          نشط
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {inst.status !== 'completed' && (
                        <button
                          onClick={() => openPayModal(inst)}
                          className="bg-emerald-600 text-white px-3 py-1 rounded hover:bg-emerald-700 text-sm flex items-center gap-2"
                        >
                          <Banknote size={16} /> سداد
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Payment Modal */}
      {isModalOpen && selectedInstallment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">سداد قسط</h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="mb-4 bg-blue-50 p-3 rounded text-sm text-blue-800">
              <p>العميل: {getCustomerName(selectedInstallment.customerId)}</p>
              <p>
                المتبقي:{' '}
                {(
                  selectedInstallment.totalAmount - selectedInstallment.paidAmount
                ).toLocaleString()}{' '}
                ج.م
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">المبلغ المدفوع</label>
                <input
                  type="number"
                  className="w-full border p-2 rounded font-bold text-lg"
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">توريد إلى خزينة</label>
                <select
                  className="w-full border p-2 rounded"
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                >
                  <option value="">-- اختر الخزينة --</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (رصيد: {acc.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handlePay}
                className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold hover:bg-emerald-700"
              >
                تأكيد السداد
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Installments;
