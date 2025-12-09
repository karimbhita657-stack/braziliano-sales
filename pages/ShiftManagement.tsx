import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { WorkShift } from '../types';
import { ShiftTransaction } from '../types';
import {
  Clock,
  DollarSign,
  Lock,
  AlertTriangle,
  Printer,
  ArrowDown,
  ArrowUp,
  Plus,
  Minus,
} from 'lucide-react';

const ShiftManagement: React.FC = () => {
  const [currentShift, setCurrentShift] = useState<WorkShift | null>(null);
  const [shifts, setShifts] = useState<WorkShift[]>([]);
  const [startCash, setStartCash] = useState<number>(0);
  const [endCash, setEndCash] = useState<number>(0);

  const [txAmount, setTxAmount] = useState<number>(0);
  const [txReason, setTxReason] = useState('');
  const [txType, setTxType] = useState<'cash_in' | 'cash_out'>('cash_in');
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setShifts(db.getShifts());
    setCurrentShift(db.getCurrentShift());
  };

  const handleOpenShift = () => {
    const user = db.getCurrentUser();
    if (!user) {
      notify('error', 'يجب تسجيل الدخول لفتح وردية');
      return;
    }

    db.openShift(user.id, user.fullName, startCash);
    refreshData();
    setStartCash(0);
    notify('success', 'تم فتح الوردية بنجاح');
  };

  const handleCloseShift = () => {
    if (!confirm('هل أنت متأكد من إغلاق الوردية الحالية؟')) return;
    db.closeShift(endCash);
    refreshData();
    setEndCash(0);
  };

  const handleAddTransaction = () => {
    if (txAmount <= 0 || !txReason) {
      notify('error', 'الرجاء إدخال المبلغ والسبب');
      return;
    }
    db.addShiftTransaction(txAmount, txType, txReason);
    setIsTxModalOpen(false);
    setTxAmount(0);
    setTxReason('');
    refreshData();
  };

  const calculateVariance = (shift: WorkShift) => {
    if (shift.endCash === undefined || shift.expectedCash === undefined) return 0;
    return shift.endCash - shift.expectedCash;
  };

  const printShiftReport = (shift: WorkShift) => {
    const variance = calculateVariance(shift);
    const settings = db.getSettings();

    const cashIn =
      shift.transactions?.filter((t) => t.type === 'cash_in').reduce((a, b) => a + b.amount, 0) ||
      0;
    const cashOut =
      shift.transactions?.filter((t) => t.type === 'cash_out').reduce((a, b) => a + b.amount, 0) ||
      0;

    const content = `
        <div style="font-family: 'Cairo', sans-serif; text-align: center; width: 80mm; margin: 0 auto; padding: 10px;">
            <h2 style="margin: 0;">${settings.storeName}</h2>
            <p style="margin: 5px 0;">تقرير إغلاق وردية (Z-Report)</p>
            <p style="margin: 5px 0; border-bottom: 1px dashed #000; padding-bottom: 5px;">${new Date(
              shift.endTime || new Date(),
            ).toLocaleString('ar-EG')}</p>
            
            <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                <span>الكاشير:</span>
                <b>${shift.cashierName}</b>
            </div>
            
            <div style="text-align: right; border-bottom: 1px dashed #000; padding: 5px 0; margin-bottom: 5px;">
                <div style="display: flex; justify-content: space-between;"><span>رصيد الافتتاح:</span> <b>${
                  shift.startCash
                }</b></div>
                <div style="display: flex; justify-content: space-between;"><span>مبيعات (نقدية):</span> <b>${
                  shift.totalSalesCash
                }</b></div>
                <div style="display: flex; justify-content: space-between;"><span>مبيعات (شبكة):</span> <b>${
                  shift.totalSalesCard
                }</b></div>
                <div style="display: flex; justify-content: space-between;"><span>إيداعات نقدية:</span> <b>+${cashIn}</b></div>
                <div style="display: flex; justify-content: space-between;"><span>سحوبات نقدية:</span> <b>-${cashOut}</b></div>
                <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 5px; border-top: 1px solid #000; padding-top: 2px;"><span>المتوقع بالدرج:</span> <b>${
                  shift.expectedCash
                }</b></div>
            </div>

            <div style="display: flex; justify-content: space-between; font-size: 1.2em; font-weight: bold; margin: 10px 0;">
                <span>العد الفعلي:</span>
                <span>${shift.endCash}</span>
            </div>

            <div style="display: flex; justify-content: space-between; padding: 5px; background: #eee;">
                <span>الفارق (العجز/الزيادة):</span>
                <b style="color: ${variance < 0 ? 'red' : 'black'}">${
      variance > 0 ? '+' : ''
    }${variance}</b>
            </div>

            <p style="margin-top: 20px; font-size: 0.8em;">تم الطباعة بواسطة نظام المتكامل</p>
        </div>
      `;

    const win = window.open('', '', 'width=400,height=600');
    win?.document.write(
      `<html><head><title>Z-Report</title><style>@media print {.no-print{display:none}} body{margin:0} .btn{padding:5px 10px;background:#ef4444;color:white;border:none;border-radius:3px;cursor:pointer;margin:10px;font-family:sans-serif}</style></head><body><div class="no-print" style="text-align:center;"><button onclick="window.close()" class="btn">إغلاق النافذة</button></div>${content}</body></html>`,
    );
    win?.document.close();
    win?.print();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <Clock className="text-blue-600" /> إدارة الورديات (Z-Report)
      </h2>

      {/* Active Shift Card */}
      <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-blue-600">
        {currentShift ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-green-600 flex items-center gap-2">
                <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                الوردية الحالية مفتوحة
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 p-3 rounded">
                  <span className="text-gray-500 block">بدأت بواسطة:</span>
                  <span className="font-bold">{currentShift.cashierName}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <span className="text-gray-500 block">وقت البدء:</span>
                  <span className="font-bold font-mono">
                    {new Date(currentShift.startTime).toLocaleTimeString('ar-EG')}
                  </span>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <span className="text-gray-500 block">رصيد البداية:</span>
                  <span className="font-bold text-blue-600">
                    {currentShift.startCash.toLocaleString()} ج.م
                  </span>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <span className="text-gray-500 block">مبيعات الكاش:</span>
                  <span className="font-bold text-emerald-600">
                    {currentShift.totalSalesCash.toLocaleString()} ج.م
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setTxType('cash_in');
                    setIsTxModalOpen(true);
                  }}
                  className="flex-1 bg-green-100 text-green-700 py-2 rounded font-bold hover:bg-green-200 flex items-center justify-center gap-2"
                >
                  <Plus size={16} /> إيداع نقدية
                </button>
                <button
                  onClick={() => {
                    setTxType('cash_out');
                    setIsTxModalOpen(true);
                  }}
                  className="flex-1 bg-red-100 text-red-700 py-2 rounded font-bold hover:bg-red-200 flex items-center justify-center gap-2"
                >
                  <Minus size={16} /> سحب نقدية
                </button>
              </div>
            </div>

            <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex flex-col justify-center">
              <h4 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                <Lock size={18} /> إغلاق الوردية
              </h4>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                النقدية الفعلية في الدرج (العد الفعلي):
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  className="flex-1 p-2 border rounded text-lg font-bold"
                  placeholder="أدخل المبلغ الموجود في الدرج"
                  value={endCash}
                  onChange={(e) => setEndCash(Number(e.target.value))}
                />
                <button
                  onClick={handleCloseShift}
                  className="bg-red-600 text-white px-4 py-2 rounded font-bold hover:bg-red-700 shadow"
                >
                  إغلاق
                </button>
              </div>
              <p className="text-xs text-red-400 mt-2">
                سيتم حساب العجز أو الزيادة تلقائياً بعد الإغلاق
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <h3 className="text-xl font-bold text-gray-700 mb-4">لا توجد وردية مفتوحة حالياً</h3>
            <div className="max-w-md mx-auto bg-gray-50 p-6 rounded-xl border">
              <label className="block text-sm font-bold text-gray-700 mb-2 text-right">
                رصيد بداية الوردية (العهدة):
              </label>
              <input
                type="number"
                className="w-full p-3 border rounded-lg mb-4 text-center text-lg"
                value={startCash}
                onChange={(e) => setStartCash(Number(e.target.value))}
              />
              <button
                onClick={handleOpenShift}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg"
              >
                فتح وردية جديدة
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      {isTxModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-lg mb-4 text-gray-800">
              {txType === 'cash_in' ? 'إيداع نقدية في الدرج' : 'سحب نقدية من الدرج'}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium">المبلغ</label>
                <input
                  className="w-full border p-2 rounded font-bold"
                  type="number"
                  value={txAmount}
                  onChange={(e) => setTxAmount(Number(e.target.value))}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium">السبب / الملاحظات</label>
                <input
                  className="w-full border p-2 rounded"
                  value={txReason}
                  onChange={(e) => setTxReason(e.target.value)}
                  placeholder={txType === 'cash_in' ? 'مثال: فكة' : 'مثال: مصروفات عاجلة'}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setIsTxModalOpen(false)}
                  className="flex-1 bg-gray-200 py-2 rounded"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleAddTransaction}
                  className={`flex-1 py-2 rounded text-white font-bold ${
                    txType === 'cash_in' ? 'bg-green-600' : 'bg-red-600'
                  }`}
                >
                  تأكيد
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History */}
      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-4 bg-gray-50 border-b">
          <h3 className="font-bold text-gray-700">سجل الورديات السابقة</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-3">الكاشير</th>
                <th className="p-3">البداية</th>
                <th className="p-3">النهاية</th>
                <th className="p-3">رصيد الافتتاح</th>
                <th className="p-3">مبيعات (كاش)</th>
                <th className="p-3">المتوقع</th>
                <th className="p-3">الفعلي</th>
                <th className="p-3">الفارق</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">طباعة</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {shifts
                .slice()
                .reverse()
                .map((shift) => {
                  const variance = calculateVariance(shift);
                  return (
                    <tr key={shift.id} className="hover:bg-gray-50">
                      <td className="p-3 font-medium">{shift.cashierName}</td>
                      <td className="p-3">{new Date(shift.startTime).toLocaleString('ar-EG')}</td>
                      <td className="p-3">
                        {shift.endTime ? new Date(shift.endTime).toLocaleString('ar-EG') : '-'}
                      </td>
                      <td className="p-3">{shift.startCash}</td>
                      <td className="p-3 text-green-600">{shift.totalSalesCash}</td>
                      <td className="p-3 text-gray-500">{shift.expectedCash || '-'}</td>
                      <td className="p-3 font-bold">{shift.endCash || '-'}</td>
                      <td className="p-3 dir-ltr text-right">
                        {shift.status === 'closed' ? (
                          <span
                            className={`font-bold ${
                              variance < 0
                                ? 'text-red-600'
                                : variance > 0
                                ? 'text-green-600'
                                : 'text-gray-600'
                            }`}
                          >
                            {variance > 0 ? '+' : ''}
                            {variance}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="p-3">
                        {shift.status === 'open' ? (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                            مفتوح
                          </span>
                        ) : (
                          <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">
                            مغلق
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {shift.status === 'closed' && (
                          <button
                            onClick={() => printShiftReport(shift)}
                            className="text-gray-600 hover:text-blue-600 p-1"
                            title="طباعة Z-Report"
                          >
                            <Printer size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ShiftManagement;
