import React, { useEffect, useState } from 'react';
import { db, notify } from '../services/dataService';
import type { Sale, Employee, Partner, Account } from '../types';
import { User, Briefcase, Percent, Wallet, Banknote, X, Calendar } from 'lucide-react';

const Management: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Filters
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));

  // Payment Modal State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  useEffect(() => {
    setEmployees(db.getEmployees());
    setPartners(db.getPartners());
    setSales(db.getSales());
    setAccounts(db.getAccounts());
  }, []);

  // Filter Sales by Month
  const filteredSales = sales.filter((s) => s.date.startsWith(selectedMonth));

  // Calculations
  const totalProfit = filteredSales.reduce(
    (acc, s) => acc + (s.netTotal - s.items.reduce((iAcc, i) => iAcc + i.buyPrice * i.quantity, 0)),
    0,
  );

  const getEmployeeSales = (empId: string) => {
    return filteredSales
      .filter((s) => s.employeeId === empId)
      .reduce((acc, s) => acc + s.netTotal, 0);
  };

  const handleOpenPayModal = (partner: Partner, share: number) => {
    setSelectedPartner(partner);
    setPayAmount(Math.floor(share)); // Suggest rounded amount
    setIsPayModalOpen(true);
  };

  const handlePayShare = () => {
    if (!selectedPartner || payAmount <= 0 || !selectedAccountId) {
      notify('error', 'يرجى إكمال البيانات واختيار الخزينة');
      return;
    }

    db.processTreasuryTransaction({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: payAmount,
      type: 'withdrawal',
      sourceAccountId: selectedAccountId,
      description: `صرف أرباح للشريك: ${selectedPartner.name} - عن شهر ${selectedMonth}`,
      performedBy: 'System',
      referenceId: selectedPartner.id,
    });

    notify('success', 'تم تسجيل صرف الأرباح بنجاح');
    setIsPayModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Filters Header */}
      <div className="bg-white p-4 rounded-xl shadow border flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">إدارة العمولات والأرباح</h2>
        <div className="flex items-center gap-2">
          <span className="text-gray-600 font-bold text-sm">
            <Calendar size={16} className="inline ml-1" /> اختر الشهر:
          </span>
          <input
            type="month"
            className="border p-2 rounded-lg font-bold text-gray-700 bg-gray-50"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Employee Section */}
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <User className="text-blue-500" /> أداء الموظفين (لشهر {selectedMonth})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-3">الموظف</th>
                  <th className="p-3">الدور</th>
                  <th className="p-3">مبيعات الشهر</th>
                  <th className="p-3">العمولة (%)</th>
                  <th className="p-3">المستحق</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {employees.map((emp) => {
                  const salesTotal = getEmployeeSales(emp.id);
                  const commission = salesTotal * (emp.commissionRate / 100);
                  return (
                    <tr key={emp.id}>
                      <td className="p-3 font-medium">{emp.name}</td>
                      <td className="p-3 text-gray-500 text-sm">{emp.role}</td>
                      <td className="p-3 text-emerald-600 font-bold">
                        {salesTotal.toLocaleString()}
                      </td>
                      <td className="p-3">{emp.commissionRate}%</td>
                      <td className="p-3 font-bold text-blue-600">{commission.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Partners Section */}
        <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Briefcase className="text-purple-500" /> أرباح الشركاء (تقديري لشهر {selectedMonth})
          </h3>
          <div className="bg-green-50 p-4 rounded-lg mb-4 flex justify-between items-center border border-green-100">
            <span className="font-bold text-green-800">صافي الربح الشهري:</span>
            <span className="text-2xl font-bold text-green-700">
              {totalProfit.toLocaleString()} ج.م
            </span>
          </div>

          <div className="space-y-4">
            {partners.map((partner) => {
              const share = totalProfit * (partner.sharePercentage / 100);
              return (
                <div
                  key={partner.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 bg-white shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                      <Percent size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">{partner.name}</h4>
                      <span className="text-sm text-gray-500">
                        حصة الشراكة: {partner.sharePercentage}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-purple-700 mb-1">
                      {share.toLocaleString()} <span className="text-xs text-gray-500">ج.م</span>
                    </div>
                    <button
                      onClick={() => handleOpenPayModal(partner, share)}
                      className="text-xs bg-emerald-600 text-white px-3 py-1 rounded hover:bg-emerald-700 flex items-center gap-1"
                    >
                      <Wallet size={12} /> صرف الأرباح
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Modal */}
        {isPayModalOpen && selectedPartner && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-sm p-6">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="font-bold text-lg">صرف أرباح للشريك</h3>
                <button onClick={() => setIsPayModalOpen(false)}>
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-purple-50 p-3 rounded text-purple-900 font-medium text-sm">
                  الشريك: {selectedPartner.name}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">المبلغ المراد صرفه</label>
                  <input
                    type="number"
                    className="w-full border p-2 rounded font-bold text-lg"
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">خصم من خزينة/حساب</label>
                  <select
                    className="w-full border p-2 rounded"
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                  >
                    <option value="">-- اختر الحساب --</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} (رصيد: {acc.balance.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handlePayShare}
                  className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold hover:bg-emerald-700 mt-2 flex items-center justify-center gap-2"
                >
                  <Banknote size={18} /> تأكيد الصرف
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Management;
