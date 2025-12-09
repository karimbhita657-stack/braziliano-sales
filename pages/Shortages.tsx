import React, { useState, useEffect } from 'react';
import { db } from '../services/dataService';
import type { Product, RawMaterial } from '../types';
import {
  AlertTriangle,
  Printer,
  Package,
  FlaskConical,
  ArrowRight,
  DollarSign,
  ShoppingCart,
} from 'lucide-react';

const Shortages: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);

  useEffect(() => {
    setProducts(db.getProducts());
    setMaterials(db.getRawMaterials());
  }, []);

  // Filter low stock items
  const lowStockProducts = products.filter((p) => p.stock <= p.minStockAlert);
  const lowStockMaterials = materials.filter((m) => m.stock <= m.minStockAlert);

  // Calculate Estimation (Targeting 2x MinStock as safe level)
  const productRestockCost = lowStockProducts.reduce((acc, p) => {
    const deficit = p.minStockAlert * 2 - p.stock;
    return acc + deficit * p.buyPrice;
  }, 0);

  const materialRestockCost = lowStockMaterials.reduce((acc, m) => {
    const deficit = m.minStockAlert * 2 - m.stock;
    return acc + deficit * m.costPerUnit;
  }, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <AlertTriangle className="text-red-600" /> تقرير النواقص وحد الطلب
          </h2>
          <p className="text-gray-500 text-sm">تحليل شامل للمواد والمنتجات التي أوشكت على النفاذ</p>
        </div>
        <button
          onClick={handlePrint}
          className="bg-gray-800 text-white px-6 py-2 rounded-lg hover:bg-gray-900 flex items-center gap-2 font-bold shadow"
        >
          <Printer size={18} /> طباعة التقرير
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
        <div className="bg-red-50 p-6 rounded-xl border border-red-100">
          <h3 className="text-red-800 font-bold mb-2 flex items-center gap-2">
            <Package size={20} /> منتجات ناقصة
          </h3>
          <p className="text-3xl font-bold text-red-600">{lowStockProducts.length}</p>
          <p className="text-xs text-red-400 mt-1">وصلت لحد الطلب</p>
        </div>
        <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
          <h3 className="text-orange-800 font-bold mb-2 flex items-center gap-2">
            <FlaskConical size={20} /> خامات ناقصة
          </h3>
          <p className="text-3xl font-bold text-orange-600">{lowStockMaterials.length}</p>
          <p className="text-xs text-orange-400 mt-1">تؤثر على التصنيع</p>
        </div>
        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-100">
          <h3 className="text-emerald-800 font-bold mb-2 flex items-center gap-2">
            <DollarSign size={20} /> تكلفة التغطية المتوقعة
          </h3>
          <p className="text-3xl font-bold text-emerald-600">
            {(productRestockCost + materialRestockCost).toLocaleString()}{' '}
            <span className="text-sm">ج.م</span>
          </p>
          <p className="text-xs text-emerald-500 mt-1">للوصول لضعف حد الأمان</p>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex items-center gap-2">
          <Package className="text-gray-600" />
          <h3 className="font-bold text-gray-800">نواقص المنتجات (جاهزة للبيع)</h3>
        </div>
        <table className="w-full text-right text-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-3">المنتج</th>
              <th className="p-3">الباركود</th>
              <th className="p-3">الرصيد الحالي</th>
              <th className="p-3">حد الطلب</th>
              <th className="p-3">العجز</th>
              <th className="p-3">الكمية المقترحة</th>
              <th className="p-3">تكلفة الشراء</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lowStockProducts.map((p) => {
              const deficit = p.minStockAlert - p.stock;
              const suggested = p.minStockAlert * 2 - p.stock;
              return (
                <tr key={p.id} className="hover:bg-red-50">
                  <td className="p-3 font-bold text-gray-800">{p.name}</td>
                  <td className="p-3 font-mono text-gray-500">{p.barcode}</td>
                  <td className="p-3 text-red-600 font-bold">{p.stock}</td>
                  <td className="p-3">{p.minStockAlert}</td>
                  <td className="p-3 text-red-600 font-bold flex items-center gap-1">
                    {deficit > 0 ? deficit : 0} <ArrowRight size={12} className="rotate-90" />
                  </td>
                  <td className="p-3 font-bold bg-blue-50 text-blue-700 w-fit rounded text-center block mx-auto mt-1">
                    {suggested}
                  </td>
                  <td className="p-3 text-emerald-700 font-mono">
                    {(suggested * p.buyPrice).toLocaleString()} ج.م
                  </td>
                </tr>
              );
            })}
            {lowStockProducts.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-green-600 font-bold">
                  المخزون ممتاز! لا توجد نواقص في المنتجات.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Materials Table */}
      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex items-center gap-2">
          <FlaskConical className="text-gray-600" />
          <h3 className="font-bold text-gray-800">نواقص المواد الخام (التصنيع)</h3>
        </div>
        <table className="w-full text-right text-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-3">المادة الخام</th>
              <th className="p-3">الوحدة</th>
              <th className="p-3">الرصيد الحالي</th>
              <th className="p-3">حد الطلب</th>
              <th className="p-3">الكمية المقترحة</th>
              <th className="p-3">التكلفة التقديرية</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lowStockMaterials.map((m) => {
              const suggested = m.minStockAlert * 2 - m.stock;
              return (
                <tr key={m.id} className="hover:bg-orange-50">
                  <td className="p-3 font-bold text-gray-800">{m.name}</td>
                  <td className="p-3 text-gray-500">{m.unit}</td>
                  <td className="p-3 text-orange-600 font-bold">{m.stock}</td>
                  <td className="p-3">{m.minStockAlert}</td>
                  <td className="p-3 font-bold bg-blue-50 text-blue-700 w-fit rounded text-center block mx-auto mt-1">
                    {suggested}
                  </td>
                  <td className="p-3 text-emerald-700 font-mono">
                    {(suggested * m.costPerUnit).toLocaleString()} ج.م
                  </td>
                </tr>
              );
            })}
            {lowStockMaterials.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-green-600 font-bold">
                  رصيد الخامات ممتاز! لا توجد نواقص.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="print:block hidden text-center text-xs text-gray-400 mt-10">
        تم استخراج هذا التقرير من نظام المتكامل للمبيعات بتاريخ{' '}
        {new Date().toLocaleDateString('ar-EG')}
      </div>
    </div>
  );
};

export default Shortages;
