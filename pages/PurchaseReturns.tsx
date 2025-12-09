import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Product, Supplier, PurchaseReturn, Account } from '../types';
import { Repeat, Trash2, Save, ShoppingBag, Truck, DollarSign } from 'lucide-react';

const PurchaseReturns: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [returns, setReturns] = useState<PurchaseReturn[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Form State
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [returnItems, setReturnItems] = useState<
    { productId: string; name: string; cost: number; quantity: number }[]
  >([]);
  const [searchProduct, setSearchProduct] = useState('');
  const [activeTab, setActiveTab] = useState<'create' | 'list'>('create');

  // Refund Settings
  const [refundMethod, setRefundMethod] = useState<'balance' | 'cash'>('balance');
  const [refundAccountId, setRefundAccountId] = useState('');

  useEffect(() => {
    setSuppliers(db.getSuppliers());
    setProducts(db.getProducts());
    setReturns(db.getPurchaseReturns());
    setAccounts(db.getAccounts());
  }, []);

  const addToReturn = (product: Product) => {
    const exists = returnItems.find((i) => i.productId === product.id);
    if (exists) return;
    setReturnItems([
      ...returnItems,
      { productId: product.id, name: product.name, cost: product.buyPrice, quantity: 1 },
    ]);
    setSearchProduct('');
  };

  const updateItem = (productId: string, val: number) => {
    setReturnItems((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: val } : item)),
    );
  };

  const removeItem = (productId: string) => {
    setReturnItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const totalAmount = returnItems.reduce((acc, item) => acc + item.cost * item.quantity, 0);

  const handleSave = () => {
    if (!selectedSupplier || returnItems.length === 0) {
      notify('error', 'الرجاء اختيار المورد والأصناف');
      return;
    }
    if (refundMethod === 'cash' && !refundAccountId) {
      notify('error', 'الرجاء اختيار الخزينة لاسترداد المبلغ');
      return;
    }

    const ret: PurchaseReturn = {
      id: Date.now().toString(),
      supplierId: selectedSupplier,
      date: new Date().toISOString(),
      items: returnItems,
      totalAmount: totalAmount,
      refundMethod,
      refundAccountId: refundMethod === 'cash' ? refundAccountId : undefined,
    };

    if (db.savePurchaseReturn(ret)) {
      setReturnItems([]);
      setSelectedSupplier('');
      setReturns(db.getPurchaseReturns());
      setActiveTab('list');
    }
  };

  const filteredProducts = products.filter(
    (p) => p.name.includes(searchProduct) || p.barcode.includes(searchProduct),
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Repeat className="text-orange-600" /> مرتجع المشتريات (إلى المورد)
        </h2>
        <div className="flex gap-2 bg-white p-1 rounded-lg border">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-4 py-1 rounded font-bold ${
              activeTab === 'create' ? 'bg-orange-100 text-orange-700' : 'text-gray-500'
            }`}
          >
            تسجيل مرتجع جديد
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-1 rounded font-bold ${
              activeTab === 'list' ? 'bg-orange-100 text-orange-700' : 'text-gray-500'
            }`}
          >
            سجل المرتجعات
          </button>
        </div>
      </div>

      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow border overflow-hidden flex flex-col min-h-[400px]">
            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
              <h3 className="font-bold text-gray-700">الأصناف المرتجعة</h3>
              <div className="relative w-64">
                <input
                  className="w-full border p-2 rounded text-sm"
                  placeholder="بحث عن منتج..."
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                />
                {searchProduct && (
                  <div className="absolute top-full w-full bg-white border shadow-lg mt-1 z-50 max-h-48 overflow-y-auto">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => addToReturn(p)}
                        className="p-2 hover:bg-orange-50 cursor-pointer text-sm border-b"
                      >
                        {p.name} (مخزون: {p.stock})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="p-2">المنتج</th>
                    <th className="p-2">سعر التكلفة</th>
                    <th className="p-2">الكمية</th>
                    <th className="p-2">الإجمالي</th>
                    <th className="p-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {returnItems.map((item) => (
                    <tr key={item.productId} className="hover:bg-gray-50">
                      <td className="p-2 font-medium">{item.name}</td>
                      <td className="p-2">{item.cost}</td>
                      <td className="p-2">
                        <input
                          type="number"
                          className="w-16 border p-1 rounded text-center"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.productId, Number(e.target.value))}
                        />
                      </td>
                      <td className="p-2 font-bold">
                        {(item.cost * item.quantity).toLocaleString()}
                      </td>
                      <td className="p-2">
                        <button onClick={() => removeItem(item.productId)} className="text-red-500">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow border p-5 space-y-4 h-fit">
            <h3 className="font-bold text-gray-800 border-b pb-2">بيانات المرتجع</h3>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                <Truck size={14} /> المورد (المرتجع إليه)
              </label>
              <select
                className="w-full border p-2 rounded"
                value={selectedSupplier}
                onChange={(e) => setSelectedSupplier(e.target.value)}
              >
                <option value="">-- اختر المورد --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.companyName})
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t pt-4">
              <label className="block text-xs font-bold text-gray-600 mb-2">طريقة الاسترداد</label>
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => setRefundMethod('balance')}
                  className={`flex-1 py-2 text-xs font-bold rounded border ${
                    refundMethod === 'balance'
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white text-gray-600'
                  }`}
                >
                  خصم من الرصيد
                </button>
                <button
                  onClick={() => setRefundMethod('cash')}
                  className={`flex-1 py-2 text-xs font-bold rounded border ${
                    refundMethod === 'cash'
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-white text-gray-600'
                  }`}
                >
                  استرداد نقدي
                </button>
              </div>

              {refundMethod === 'cash' && (
                <div className="animate-in fade-in slide-in-from-top-1">
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    إيداع في خزينة
                  </label>
                  <select
                    className="w-full border p-2 rounded"
                    value={refundAccountId}
                    onChange={(e) => setRefundAccountId(e.target.value)}
                  >
                    <option value="">-- اختر الخزينة --</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="bg-orange-50 p-4 rounded text-center">
              <span className="block text-gray-600 text-sm">إجمالي قيمة المرتجع</span>
              <span className="block text-2xl font-bold text-orange-600 mt-1">
                {totalAmount.toLocaleString()} ج.م
              </span>
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700 shadow-lg mt-4 flex justify-center items-center gap-2"
            >
              <Save size={20} /> تأكيد المرتجع
            </button>
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <div className="bg-white rounded-xl shadow border overflow-hidden">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-3">رقم العملية</th>
                <th className="p-3">المورد</th>
                <th className="p-3">التاريخ</th>
                <th className="p-3">القيمة</th>
                <th className="p-3">طريقة الاسترداد</th>
                <th className="p-3">الأصناف</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {returns
                .slice()
                .reverse()
                .map((ret) => {
                  const supp = suppliers.find((s) => s.id === ret.supplierId);
                  return (
                    <tr key={ret.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono">#{ret.id.slice(-6)}</td>
                      <td className="p-3 font-bold">{supp?.name}</td>
                      <td className="p-3">{new Date(ret.date).toLocaleDateString('ar-EG')}</td>
                      <td className="p-3 font-bold text-orange-600">
                        {ret.totalAmount.toLocaleString()}
                      </td>
                      <td className="p-3">
                        {ret.refundMethod === 'cash' ? (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold flex items-center w-fit gap-1">
                            <DollarSign size={12} /> نقدي
                          </span>
                        ) : (
                          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-bold">
                            خصم رصيد
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-xs text-gray-500">
                        {ret.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PurchaseReturns;
