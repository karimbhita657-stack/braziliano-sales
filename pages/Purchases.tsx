import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Product, Supplier, Purchase, Employee } from '../types';
import { Plus, Trash2, Save, ShoppingBag, Truck, User } from 'lucide-react';

const Purchases: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Form State
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [purchaseItems, setPurchaseItems] = useState<
    { productId: string; name: string; cost: number; quantity: number }[]
  >([]);
  const [searchProduct, setSearchProduct] = useState('');
  const [paidAmount, setPaidAmount] = useState(0);
  const [taxRate, setTaxRate] = useState(14); // Default VAT

  useEffect(() => {
    setSuppliers(db.getSuppliers());
    setProducts(db.getProducts());
    setEmployees(db.getEmployees());
    const settings = db.getSettings();
    if (settings) setTaxRate(settings.taxRate);
  }, []);

  const addToPurchase = (product: Product) => {
    const exists = purchaseItems.find((i) => i.productId === product.id);
    if (exists) return;
    setPurchaseItems([
      ...purchaseItems,
      { productId: product.id, name: product.name, cost: product.buyPrice, quantity: 1 },
    ]);
    setSearchProduct('');
  };

  const updateItem = (productId: string, field: 'quantity' | 'cost', value: number) => {
    setPurchaseItems((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, [field]: value } : item)),
    );
  };

  const removeItem = (productId: string) => {
    setPurchaseItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const subTotal = purchaseItems.reduce((acc, item) => acc + item.cost * item.quantity, 0);
  const taxAmount = subTotal * (taxRate / 100);
  const grandTotal = subTotal + taxAmount;

  const handleSave = () => {
    if (!selectedSupplier || !selectedEmployee || purchaseItems.length === 0) {
      notify('error', 'الرجاء إكمال البيانات (المورد، الموظف، والأصناف)');
      return;
    }

    const purchase: Purchase = {
      id: Date.now().toString(),
      supplierId: selectedSupplier,
      employeeId: selectedEmployee,
      date: new Date().toISOString(),
      items: purchaseItems,
      totalAmount: subTotal,
      taxAmount,
      grandTotal,
      paidAmount,
    };

    if (db.savePurchase(purchase)) {
      setPurchaseItems([]);
      setPaidAmount(0);
      setSelectedSupplier('');
    }
  };

  const filteredProducts = products.filter(
    (p) => p.name.includes(searchProduct) || p.barcode.includes(searchProduct),
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ShoppingBag className="text-blue-600" /> فاتورة مشتريات (توريد)
          </h2>
          <p className="text-gray-500 text-sm">إضافة مخزون جديد من الموردين</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow border overflow-hidden flex flex-col min-h-[500px]">
          <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
            <h3 className="font-bold text-gray-700">بنود الفاتورة</h3>
            <div className="relative w-64">
              <input
                className="w-full border p-2 rounded text-sm"
                placeholder="بحث لإضافة منتج..."
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
              />
              {searchProduct && (
                <div className="absolute top-full w-full bg-white border shadow-lg mt-1 z-50 max-h-48 overflow-y-auto">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => addToPurchase(p)}
                      className="p-2 hover:bg-blue-50 cursor-pointer text-sm border-b"
                    >
                      {p.name}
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
                  <th className="p-2">تكلفة الوحدة (بدون ضريبة)</th>
                  <th className="p-2">الكمية</th>
                  <th className="p-2">الإجمالي</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {purchaseItems.map((item) => (
                  <tr key={item.productId} className="hover:bg-gray-50">
                    <td className="p-2 font-medium">{item.name}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        className="w-20 border p-1 rounded text-center"
                        value={item.cost}
                        onChange={(e) => updateItem(item.productId, 'cost', Number(e.target.value))}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        className="w-16 border p-1 rounded text-center"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.productId, 'quantity', Number(e.target.value))
                        }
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

        {/* Totals & Data */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow border p-5 space-y-4">
            <h3 className="font-bold text-gray-800 border-b pb-2">بيانات الفاتورة</h3>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                <Truck size={14} /> المورد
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
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                <User size={14} /> الموظف المستلم
              </label>
              <select
                className="w-full border p-2 rounded"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
              >
                <option value="">-- اختر الموظف --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl shadow border border-blue-100 p-5 space-y-3">
            <h3 className="font-bold text-blue-800 border-b border-blue-200 pb-2">الحسابات</h3>

            <div className="flex justify-between items-center text-sm text-gray-700">
              <span>المجموع الفرعي:</span>
              <span>{subTotal.toLocaleString()} ج.م</span>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-700">
              <span>ضريبة القيمة المضافة ({taxRate}%):</span>
              <span>{taxAmount.toLocaleString()} ج.م</span>
            </div>
            <div className="flex justify-between items-center text-lg font-bold text-gray-800 border-t border-blue-200 pt-2">
              <span>الإجمالي النهائي:</span>
              <span>{grandTotal.toLocaleString()} ج.م</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 mt-2">
                المدفوع (نقداً)
              </label>
              <input
                type="number"
                className="w-full border p-2 rounded text-lg font-bold text-green-700"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
              />
            </div>

            <div className="flex justify-between items-center text-sm font-bold text-red-600 border-t pt-2 border-blue-200">
              <span>المتبقي (دين للمورد):</span>
              <span>{(grandTotal - paidAmount).toLocaleString()} ج.م</span>
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg mt-4 flex justify-center items-center gap-2"
            >
              <Save size={20} /> حفظ الفاتورة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Purchases;
