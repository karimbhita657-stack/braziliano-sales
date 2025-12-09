import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { MaintenanceTicket, Account } from '../types';
import {
  Wrench,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  Edit,
  DollarSign,
  X,
} from 'lucide-react';

const Maintenance: React.FC = () => {
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [view, setView] = useState<'list' | 'create'>('list');
  const [formData, setFormData] = useState<Partial<MaintenanceTicket>>({
    customerName: '',
    phone: '',
    deviceModel: '',
    serialNumber: '',
    problemDescription: '',
    status: 'received',
    cost: 0,
    price: 0,
  });

  // Pay Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<MaintenanceTicket | null>(null);
  const [selectedAccount, setSelectedAccount] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setTickets(db.getMaintenanceTickets());
    setAccounts(db.getAccounts());
  };

  const handleSave = () => {
    if (!formData.customerName || !formData.deviceModel || !formData.problemDescription) {
      notify('error', 'يرجى ملء البيانات الأساسية');
      return;
    }

    const ticket: MaintenanceTicket = {
      id: formData.id || Date.now().toString(),
      customerId: '0',
      customerName: formData.customerName!,
      phone: formData.phone || '',
      deviceModel: formData.deviceModel!,
      serialNumber: formData.serialNumber || '',
      problemDescription: formData.problemDescription!,
      status: formData.status || 'received',
      technicianNotes: formData.technicianNotes || '',
      cost: Number(formData.cost),
      price: Number(formData.price),
      receivedDate: formData.receivedDate || new Date().toISOString(),
      completedDate:
        formData.status === 'completed' || formData.status === 'delivered'
          ? new Date().toISOString()
          : undefined,
    };

    if (db.saveMaintenanceTicket(ticket)) {
      refreshData();
      setView('list');
      setFormData({
        customerName: '',
        phone: '',
        deviceModel: '',
        serialNumber: '',
        problemDescription: '',
        status: 'received',
        cost: 0,
        price: 0,
      });
    }
  };

  const openEdit = (t: MaintenanceTicket) => {
    setFormData(t);
    setView('create');
  };

  const openPayment = (t: MaintenanceTicket) => {
    setSelectedTicket(t);
    setIsPayModalOpen(true);
  };

  const confirmPayment = () => {
    if (!selectedTicket || !selectedAccount) {
      notify('error', 'يرجى اختيار الخزينة');
      return;
    }
    if (db.collectMaintenancePayment(selectedTicket.id, selectedTicket.price, selectedAccount)) {
      setIsPayModalOpen(false);
      refreshData();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'received':
        return (
          <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs">تم الاستلام</span>
        );
      case 'in_progress':
        return (
          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
            قيد الفحص/الإصلاح
          </span>
        );
      case 'waiting_parts':
        return (
          <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs">
            بانتظار قطع
          </span>
        );
      case 'completed':
        return (
          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">تم الإصلاح</span>
        );
      case 'delivered':
        return (
          <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-xs">
            تم التسليم
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Wrench className="text-orange-600" /> مركز الصيانة والدعم الفني
        </h2>
        <button
          onClick={() => {
            setFormData({});
            setView(view === 'list' ? 'create' : 'list');
          }}
          className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
        >
          {view === 'list' ? 'استلام جهاز جديد' : 'عودة للقائمة'}
        </button>
      </div>

      {view === 'list' && (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">رقم التذكرة</th>
                <th className="p-4">العميل</th>
                <th className="p-4">الجهاز</th>
                <th className="p-4">المشكلة</th>
                <th className="p-4">ت. الاستلام</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">التكلفة/السعر</th>
                <th className="p-4">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {tickets
                .slice()
                .reverse()
                .map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="p-4 font-mono">#{t.id.slice(-4)}</td>
                    <td className="p-4 font-bold">
                      {t.customerName} <div className="text-xs text-gray-400">{t.phone}</div>
                    </td>
                    <td className="p-4">{t.deviceModel}</td>
                    <td className="p-4 text-gray-600 max-w-xs truncate">{t.problemDescription}</td>
                    <td className="p-4">{new Date(t.receivedDate).toLocaleDateString('ar-EG')}</td>
                    <td className="p-4">{getStatusBadge(t.status)}</td>
                    <td className="p-4 font-bold">{t.price} ج.م</td>
                    <td className="p-4">
                      <button
                        onClick={() => openEdit(t)}
                        className="text-blue-600 hover:bg-blue-50 p-2 rounded"
                      >
                        <Edit size={18} />
                      </button>
                      {t.status === 'completed' && (
                        <button
                          onClick={() => openPayment(t)}
                          className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold flex items-center gap-1 hover:bg-emerald-200"
                          title="تسليم وتحصيل"
                        >
                          <DollarSign size={14} /> تسليم
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              {tickets.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    لا توجد أجهزة في الصيانة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {view === 'create' && (
        <div className="bg-white p-6 rounded-xl shadow border grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="font-bold text-gray-700 border-b pb-2">بيانات العميل والجهاز</h3>
            <div>
              <label className="block text-sm font-bold mb-1">اسم العميل</label>
              <input
                className="w-full border p-2 rounded"
                value={formData.customerName || ''}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">رقم الهاتف</label>
              <input
                className="w-full border p-2 rounded"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">موديل الجهاز</label>
              <input
                className="w-full border p-2 rounded"
                placeholder="مثال: Laptop Dell G3"
                value={formData.deviceModel || ''}
                onChange={(e) => setFormData({ ...formData, deviceModel: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">السيريال (اختياري)</label>
              <input
                className="w-full border p-2 rounded"
                value={formData.serialNumber || ''}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">وصف العطل / المشكلة</label>
              <textarea
                className="w-full border p-2 rounded h-24"
                value={formData.problemDescription || ''}
                onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-gray-700 border-b pb-2">حالة الإصلاح والتكاليف</h3>
            <div>
              <label className="block text-sm font-bold mb-1">حالة التذكرة</label>
              <select
                className="w-full border p-2 rounded"
                value={formData.status || 'received'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as MaintenanceTicket['status'],
                  })
                }
              >
                <option value="received">تم الاستلام (قيد الانتظار)</option>
                <option value="in_progress">قيد الفحص والإصلاح</option>
                <option value="waiting_parts">بانتظار قطع غيار</option>
                <option value="completed">تم الإصلاح (جاهز للتسليم)</option>
                <option value="delivered">تم التسليم للعميل</option>
                <option value="cancelled">ملغي / غير قابل للإصلاح</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">ملاحظات الفني (داخلي)</label>
              <textarea
                className="w-full border p-2 rounded h-24"
                value={formData.technicianNotes || ''}
                onChange={(e) => setFormData({ ...formData, technicianNotes: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-red-600">
                  التكلفة (قطع غيار)
                </label>
                <input
                  type="number"
                  className="w-full border p-2 rounded"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-green-600">
                  المبلغ المطلوب من العميل
                </label>
                <input
                  type="number"
                  className="w-full border p-2 rounded"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                />
              </div>
            </div>
            <button
              onClick={handleSave}
              className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700 mt-4"
            >
              حفظ التذكرة
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPayModalOpen && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">تسليم الجهاز وتحصيل المبلغ</h3>
              <button onClick={() => setIsPayModalOpen(false)}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="mb-4 bg-orange-50 p-3 rounded text-sm text-orange-800">
              <p>العميل: {selectedTicket.customerName}</p>
              <p>الجهاز: {selectedTicket.deviceModel}</p>
              <p className="mt-2 text-lg font-bold">المطلوب سداده: {selectedTicket.price} ج.م</p>
            </div>

            <div className="space-y-3">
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
                onClick={confirmPayment}
                className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold hover:bg-emerald-700"
              >
                تأكيد التسليم والتحصيل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
