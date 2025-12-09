import React, { useState, useEffect } from 'react';
import { db } from '../services/dataService';
import type { Sale } from '../types';
import { Bike, Clock, CheckCircle, Package, ArrowRight } from 'lucide-react';

const Delivery: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    setSales(db.getSales().filter((s) => s.status !== 'returned'));
  }, []);

  const updateStatus = (saleId: string, status: Sale['deliveryStatus']) => {
    db.updateSaleStatus(saleId, status);
    setSales(db.getSales().filter((s) => s.status !== 'returned'));
  };

  const getFilteredSales = (status: Sale['deliveryStatus']) => {
    return sales.filter((s) => (s.deliveryStatus || 'pending') === status);
  };

  interface StatusColumnProps {
    title: string;
    status: Sale['deliveryStatus'];
    icon: React.ComponentType<{ size?: number }>;
    colorClass?: string;
    nextStatus?: Sale['deliveryStatus'] | null;
    nextLabel?: string;
  }

  const StatusColumn: React.FC<StatusColumnProps> = ({
    title,
    status,
    icon: Icon,
    colorClass,
    nextStatus,
    nextLabel,
  }) => (
    <div className="flex-1 min-w-[300px] bg-gray-50 rounded-xl p-4 flex flex-col h-full border border-gray-200">
      <div className={`flex items-center gap-2 font-bold mb-4 pb-2 border-b ${colorClass}`}>
        <Icon size={20} /> {title}
        <span className="bg-white px-2 py-0.5 rounded text-xs ml-auto border shadow-sm">
          {getFilteredSales(status).length}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-3">
        {getFilteredSales(status).map((sale) => (
          <div
            key={sale.id}
            className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="font-mono text-xs font-bold bg-gray-100 px-2 py-1 rounded">
                #{sale.id.slice(-6)}
              </span>
              <span className="font-bold text-emerald-600">{sale.netTotal} ج.م</span>
            </div>
            <div className="text-sm text-gray-600 mb-2">
              <p>العميل: {sale.customerId ? 'عميل مسجل' : 'عميل نقدي'}</p>
              <p className="text-xs text-gray-400">{new Date(sale.date).toLocaleString('ar-EG')}</p>
            </div>
            <div className="text-xs text-gray-500 mb-3 bg-gray-50 p-2 rounded">
              {sale.items
                .map((i) => i.name)
                .join(', ')
                .substring(0, 50)}
              ...
            </div>
            {nextStatus && (
              <button
                onClick={() => updateStatus(sale.id, nextStatus)}
                className="w-full bg-slate-800 text-white py-2 rounded text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-900"
              >
                {nextLabel} <ArrowRight size={14} />
              </button>
            )}
          </div>
        ))}
        {getFilteredSales(status).length === 0 && (
          <div className="text-center text-gray-400 py-10 text-sm">لا توجد طلبات</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100vh-150px)] flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Bike className="text-orange-600" /> تتبع الطلبات والتوصيل
        </h2>
        <p className="text-gray-500 text-sm">
          مراقبة سير العمليات من الاستلام وحتى التسليم النهائي
        </p>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-4 h-full min-w-[1000px]">
          <StatusColumn
            title="قيد الانتظار"
            status="pending"
            icon={Clock}
            colorClass="text-gray-600"
            nextStatus="preparing"
            nextLabel="بدء التحضير"
          />
          <StatusColumn
            title="جاري التحضير"
            status="preparing"
            icon={Package}
            colorClass="text-blue-600"
            nextStatus="shipping"
            nextLabel="إرسال للتوصيل"
          />
          <StatusColumn
            title="خرج للتوصيل"
            status="shipping"
            icon={Bike}
            colorClass="text-orange-600"
            nextStatus="delivered"
            nextLabel="تأكيد التسليم"
          />
          <StatusColumn
            title="تم التسليم"
            status="delivered"
            icon={CheckCircle}
            colorClass="text-green-600"
            nextStatus={null}
            nextLabel=""
          />
        </div>
      </div>
    </div>
  );
};

export default Delivery;
