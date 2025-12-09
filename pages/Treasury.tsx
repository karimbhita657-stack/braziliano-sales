import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Account, TreasuryTransaction, SystemUser } from '../types';
import {
  Landmark,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCcw,
  DollarSign,
  Wallet,
  Filter,
} from 'lucide-react';

const Treasury: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<TreasuryTransaction[]>([]);
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);

  // Form State
  const [type, setType] = useState<'deposit' | 'withdrawal' | 'transfer'>('deposit');
  const [amount, setAmount] = useState<number>(0);
  const [sourceId, setSourceId] = useState<string>('');
  const [destinationId, setDestinationId] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  // Filter State
  const [filterAccount, setFilterAccount] = useState<string>('all');

  useEffect(() => {
    refreshData();
    setCurrentUser(db.getCurrentUser());
  }, []);

  const refreshData = () => {
    setAccounts(db.getAccounts());
    setTransactions(db.getTreasuryTransactions());
  };

  const handleTransaction = () => {
    if (amount <= 0 || !description) {
      notify('error', 'الرجاء إدخال المبلغ والوصف');
      return;
    }

    const tx: TreasuryTransaction = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: amount,
      type,
      sourceAccountId: type === 'withdrawal' || type === 'transfer' ? sourceId : undefined,
      destinationAccountId: type === 'deposit' || type === 'transfer' ? destinationId : undefined,
      description,
      performedBy: currentUser?.fullName || 'System',
    };

    if (type === 'deposit' && !destinationId) {
      notify('error', 'اختر الحساب المستلم');
      return;
    }
    if (type === 'withdrawal' && !sourceId) {
      notify('error', 'اختر الحساب المخصوم منه');
      return;
    }
    if (type === 'transfer' && (!sourceId || !destinationId)) {
      notify('error', 'اختر الحسابين');
      return;
    }

    db.processTreasuryTransaction(tx);
    notify('success', 'تمت العملية بنجاح');
    setAmount(0);
    setDescription('');
    refreshData();
  };

  const totalLiquidity = accounts.reduce((acc, a) => acc + a.balance, 0);

  const filteredTransactions =
    filterAccount === 'all'
      ? transactions
      : transactions.filter(
          (t) => t.sourceAccountId === filterAccount || t.destinationAccountId === filterAccount,
        );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Landmark className="text-emerald-700" /> الخزينة والحسابات المالية
        </h2>
        <div className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg font-bold flex items-center gap-2 border border-emerald-200 shadow-sm">
          <DollarSign size={20} /> السيولة الكلية: {totalLiquidity.toLocaleString()} ج.م
        </div>
      </div>

      {/* Accounts Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="bg-white p-6 rounded-xl shadow border border-gray-100 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{acc.name}</h3>
                <p className="text-sm text-gray-500">
                  {acc.type === 'cash' ? 'خزينة نقدية' : 'حساب بنكي'}
                </p>
              </div>
              <div className="bg-gray-100 p-2 rounded-full text-gray-600 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                {acc.type === 'cash' ? <Wallet size={24} /> : <Landmark size={24} />}
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-800">
              {acc.balance.toLocaleString()} <span className="text-sm text-gray-400">ج.م</span>
            </p>
            {acc.accountNumber && (
              <p className="text-xs text-gray-400 mt-2 font-mono">{acc.accountNumber}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transaction Form */}
        <div className="bg-white p-6 rounded-xl shadow border h-fit">
          <h3 className="font-bold text-lg mb-4 text-gray-700 border-b pb-2">تسجيل حركة مالية</h3>

          <div className="flex bg-gray-100 p-1 rounded-lg mb-4">
            <button
              onClick={() => setType('deposit')}
              className={`flex-1 py-2 text-sm font-bold rounded ${
                type === 'deposit' ? 'bg-white shadow text-green-600' : 'text-gray-500'
              }`}
            >
              إيداع
            </button>
            <button
              onClick={() => setType('withdrawal')}
              className={`flex-1 py-2 text-sm font-bold rounded ${
                type === 'withdrawal' ? 'bg-white shadow text-red-600' : 'text-gray-500'
              }`}
            >
              سحب
            </button>
            <button
              onClick={() => setType('transfer')}
              className={`flex-1 py-2 text-sm font-bold rounded ${
                type === 'transfer' ? 'bg-white shadow text-blue-600' : 'text-gray-500'
              }`}
            >
              تحويل
            </button>
          </div>

          <div className="space-y-3">
            {(type === 'withdrawal' || type === 'transfer') && (
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">من حساب</label>
                <select
                  className="w-full border p-2 rounded"
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                >
                  <option value="">-- اختر الحساب --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(type === 'deposit' || type === 'transfer') && (
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">إلى حساب</label>
                <select
                  className="w-full border p-2 rounded"
                  value={destinationId}
                  onChange={(e) => setDestinationId(e.target.value)}
                >
                  <option value="">-- اختر الحساب --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">المبلغ</label>
              <input
                type="number"
                className="w-full border p-2 rounded font-bold"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">البيان / الوصف</label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="سبب العملية..."
              />
            </div>

            <button
              onClick={handleTransaction}
              className="w-full bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-900 mt-2"
            >
              تـنـفـيـذ
            </button>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow border overflow-hidden">
          <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
            <h3 className="font-bold text-gray-700">سجل الحركات المالية</h3>

            {/* Account Filter */}
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-gray-400" />
              <select
                className="bg-white border rounded text-sm p-1"
                value={filterAccount}
                onChange={(e) => setFilterAccount(e.target.value)}
              >
                <option value="all">كل الحسابات</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-100 text-gray-600 sticky top-0">
                <tr>
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">النوع</th>
                  <th className="p-3">الوصف</th>
                  <th className="p-3">المبلغ</th>
                  <th className="p-3">بواسطة</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50">
                    <td className="p-3 text-gray-500 font-mono">
                      {new Date(tx.date).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="p-3">
                      {tx.type === 'deposit' && (
                        <span className="flex items-center gap-1 text-green-600 font-bold">
                          <ArrowDownLeft size={16} /> إيداع
                        </span>
                      )}
                      {tx.type === 'withdrawal' && (
                        <span className="flex items-center gap-1 text-red-600 font-bold">
                          <ArrowUpRight size={16} /> سحب
                        </span>
                      )}
                      {tx.type === 'transfer' && (
                        <span className="flex items-center gap-1 text-blue-600 font-bold">
                          <RefreshCcw size={16} /> تحويل
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-gray-800">{tx.description}</td>
                    <td className="p-3 font-bold">{tx.amount.toLocaleString()}</td>
                    <td className="p-3 text-xs text-gray-500">{tx.performedBy}</td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      لا توجد حركات لهذا الحساب
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Treasury;
