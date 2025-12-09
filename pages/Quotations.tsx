import React, { useState, useEffect, useRef } from 'react';
import { db, notify } from '../services/dataService';
import type { Quotation, Product, Customer, Employee, CartItem } from '../types';
import { PaymentMethod } from '../types';
import { Plus, Trash2, Save, Eye, CheckCircle, FileText, ChevronDown, Search } from 'lucide-react';

const Quotations: React.FC = () => {
  const [view, setView] = useState<'list' | 'create'>('list');
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Form State
  const [quoteItems, setQuoteItems] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [discount, setDiscount] = useState(0);

  // Dropdown
  const [searchProduct, setSearchProduct] = useState('');
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    refreshData();
    // Click outside listener
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProductDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const refreshData = () => {
    setQuotations(db.getQuotations());
    setProducts(db.getProducts());
    setCustomers(db.getCustomers());
    setEmployees(db.getEmployees());
  };

  const handleAddProduct = (product: Product) => {
    setQuoteItems((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setSearchProduct('');
    setIsProductDropdownOpen(false);
  };

  const updateItem = (
    id: string,
    field: keyof CartItem,
    value: string | number | boolean | undefined,
  ) => {
    setQuoteItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const removeItem = (id: string) => {
    setQuoteItems((prev) => prev.filter((item) => item.id !== id));
  };

  const subTotal = quoteItems.reduce((acc, item) => acc + item.sellPrice * item.quantity, 0);
  const tax = (subTotal - discount) * 0.14;
  const netTotal = subTotal - discount + tax;

  const handleSave = () => {
    if (quoteItems.length === 0 || !selectedEmployee || !expiryDate) {
      notify('error', 'يرجى إكمال البيانات واختيار الموظف والتاريخ');
      return;
    }

    const quote: Quotation = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      expiryDate,
      customerId: selectedCustomer,
      employeeId: selectedEmployee,
      items: quoteItems,
      total: subTotal,
      discount,
      tax,
      netTotal,
      notes,
      status: 'active',
    };

    if (db.saveQuotation(quote)) {
      refreshData();
      setView('list');
      // Reset
      setQuoteItems([]);
      setNotes('');
      setDiscount(0);
    }
  };

  const handleConvert = (quote: Quotation) => {
    if (
      confirm('هل تريد تحويل عرض السعر هذا إلى فاتورة مبيعات حقيقية؟ سيتم خصم الكميات من المخزون.')
    ) {
      const saleId = db.convertQuoteToSale(quote.id, PaymentMethod.CASH);
      if (saleId) {
        notify('success', 'تم التحويل بنجاح!');
        setTimeout(() => {
          window.open(`#/invoice/${saleId}`, '_blank');
        }, 500);
      } else {
        notify('error', 'فشل التحويل. قد يكون تم تحويله مسبقاً.');
      }
    }
  };

  const handlePrint = (id: string) => {
    window.open(`#/invoice/quote_${id}`, '_blank');
  };

  const filteredProducts = products.filter(
    (p) => p.name.includes(searchProduct) || p.barcode.includes(searchProduct),
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FileText className="text-indigo-600" /> إدارة عروض الأسعار (Quotations)
        </h2>
        {view === 'list' ? (
          <button
            onClick={() => setView('create')}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2"
          >
            <Plus size={20} /> عرض سعر جديد
          </button>
        ) : (
          <button
            onClick={() => setView('list')}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
          >
            عودة للقائمة
          </button>
        )}
      </div>

      {view === 'list' && (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">رقم العرض</th>
                <th className="p-4">التاريخ</th>
                <th className="p-4">العميل</th>
                <th className="p-4">القيمة</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {quotations
                .slice()
                .reverse()
                .map((q) => {
                  const cust = customers.find((c) => c.id === q.customerId);
                  return (
                    <tr key={q.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono text-indigo-700">#{q.id.slice(-6)}</td>
                      <td className="p-4">{new Date(q.date).toLocaleDateString('ar-EG')}</td>
                      <td className="p-4 font-bold">{cust?.name || 'عميل عام'}</td>
                      <td className="p-4 font-bold text-emerald-600">
                        {q.netTotal.toLocaleString()} ج.م
                      </td>
                      <td className="p-4">
                        {q.status === 'active' && (
                          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                            نشط
                          </span>
                        )}
                        {q.status === 'converted' && (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                            تم التحويل لبيع
                          </span>
                        )}
                        {q.status === 'expired' && (
                          <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                            منتهي
                          </span>
                        )}
                      </td>
                      <td className="p-4 flex gap-2">
                        <button
                          onClick={() => handlePrint(q.id)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                          title="عرض وطباعة"
                        >
                          <Eye size={18} />
                        </button>
                        {q.status === 'active' && (
                          <button
                            onClick={() => handleConvert(q)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded"
                            title="تحويل لفاتورة"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              {quotations.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    لا توجد عروض أسعار
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {view === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Product Selection */}
            <div className="bg-white p-4 rounded-xl shadow border min-h-[400px]">
              <div className="flex justify-between items-center mb-4 relative" ref={dropdownRef}>
                <h3 className="font-bold text-gray-700">أصناف العرض</h3>
                <button
                  className="bg-gray-100 px-4 py-2 rounded flex items-center gap-2 hover:bg-gray-200"
                  onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                >
                  <span>إضافة صنف</span> <ChevronDown size={16} />
                </button>
                {isProductDropdownOpen && (
                  <div className="absolute top-12 left-0 right-0 bg-white border shadow-xl z-20 rounded-lg max-h-60 overflow-y-auto p-2">
                    <input
                      autoFocus
                      className="w-full border p-2 rounded mb-2 text-sm"
                      placeholder="بحث..."
                      value={searchProduct}
                      onChange={(e) => setSearchProduct(e.target.value)}
                    />
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => handleAddProduct(p)}
                        className="p-2 hover:bg-indigo-50 cursor-pointer text-sm flex justify-between border-b"
                      >
                        <span>{p.name}</span>
                        <span className="font-bold text-indigo-600">{p.sellPrice}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2">المنتج</th>
                    <th className="p-2">الكمية</th>
                    <th className="p-2">السعر</th>
                    <th className="p-2">الإجمالي</th>
                    <th className="p-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {quoteItems.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="p-2">{item.name}</td>
                      <td className="p-2">
                        <input
                          type="number"
                          className="w-16 border rounded text-center"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          className="w-20 border rounded text-center"
                          value={item.sellPrice}
                          onChange={(e) => updateItem(item.id, 'sellPrice', Number(e.target.value))}
                        />
                      </td>
                      <td className="p-2 font-bold">
                        {(item.sellPrice * item.quantity).toLocaleString()}
                      </td>
                      <td className="p-2">
                        <button onClick={() => removeItem(item.id)} className="text-red-500">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow border space-y-4">
              <h3 className="font-bold border-b pb-2">تفاصيل العرض</h3>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">العميل</label>
                <select
                  className="w-full border p-2 rounded"
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                >
                  <option value="">-- اختر العميل --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">الموظف</label>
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
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">
                  تاريخ انتهاء العرض
                </label>
                <input
                  type="date"
                  className="w-full border p-2 rounded"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">ملاحظات</label>
                <textarea
                  className="w-full border p-2 rounded h-20"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 space-y-2">
              <div className="flex justify-between text-sm">
                <span>المجموع:</span> <span className="font-bold">{subTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span>الخصم:</span>
                <input
                  type="number"
                  className="w-20 p-1 rounded border text-center"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                />
              </div>
              <div className="flex justify-between text-sm">
                <span>الضريبة (14%):</span>{' '}
                <span className="font-bold">{tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-indigo-800 border-t border-indigo-200 pt-2">
                <span>الصافي:</span> <span>{netTotal.toLocaleString()}</span>
              </div>
              <button
                onClick={handleSave}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 shadow mt-2"
              >
                حفظ العرض
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quotations;
