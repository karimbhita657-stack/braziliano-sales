import React, { useState, useEffect, useRef } from 'react';
import { db, notify } from '../services/dataService';
import type { Product, Customer, Sale, CartItem, Employee } from '../types';
import { PaymentMethod } from '../types';
import {
  Plus,
  Trash2,
  Save,
  Printer,
  Search,
  Calendar,
  User,
  FileText,
  AlertCircle,
  ChevronDown,
  Check,
} from 'lucide-react';

const CreateInvoice: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Invoice Header State
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [invoiceDate, setInvoiceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);

  // Invoice Items State
  const [invoiceItems, setInvoiceItems] = useState<CartItem[]>([]);

  // Totals State
  const [discount, setDiscount] = useState<number>(0);
  const [shippingCost, setShippingCost] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');

  // Dropdown States
  const [searchProduct, setSearchProduct] = useState('');
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProducts(db.getProducts());
    setCustomers(db.getCustomers());
    setEmployees(db.getEmployees());

    // Select first employee default if available
    const emps = db.getEmployees();
    if (emps.length > 0) setSelectedEmployee(emps[0].id);

    // Click outside listener for dropdown
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProductDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // -- Handlers --

  const handleAddProduct = (product: Product) => {
    if (product.stock <= 0) {
      notify('warning', 'تنبيه: الكمية غير متوفرة بالمخزون!');
    }
    setInvoiceItems((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setSearchProduct('');
    setIsProductDropdownOpen(false); // Close dropdown after selection
  };

  const updateItem = (
    id: string,
    field: keyof CartItem,
    value: string | number | boolean | undefined,
  ) => {
    setInvoiceItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    );
  };

  const removeItem = (id: string) => {
    setInvoiceItems((prev) => prev.filter((item) => item.id !== id));
  };

  // -- Calculations --
  const subTotal = invoiceItems.reduce((acc, item) => acc + item.sellPrice * item.quantity, 0);
  const taxRate = 0.14;
  const taxAmount = (subTotal - discount) * taxRate;
  const netTotal = subTotal - discount + taxAmount + shippingCost;

  const handleSave = (print: boolean) => {
    if (invoiceItems.length === 0) {
      notify('error', 'الفاتورة فارغة!');
      return;
    }
    if (!selectedEmployee) {
      notify('error', 'الرجاء اختيار الموظف المسؤول');
      return;
    }
    if (paymentMethod === PaymentMethod.CREDIT && !selectedCustomer) {
      notify('error', 'يجب اختيار عميل للفواتير الآجلة');
      return;
    }

    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date(invoiceDate).toISOString(),
      customerId: selectedCustomer || undefined,
      employeeId: selectedEmployee,
      items: invoiceItems,
      total: subTotal,
      discount: discount,
      tax: taxAmount,
      shippingCost: shippingCost,
      netTotal: netTotal,
      paymentMethod: paymentMethod,
      notes: notes,
      dueDate: dueDate,
      invoiceType: 'B2B',
    };

    const success = db.saveSale(sale);

    if (success) {
      if (print) {
        window.location.hash = `#/invoice/${sale.id}`;
      } else {
        // Reset
        setInvoiceItems([]);
        setDiscount(0);
        setShippingCost(0);
        setNotes('');
        setSelectedCustomer('');
        notify('success', 'تم حفظ مسودة الفاتورة');
      }
    }
  };

  const filteredProducts = products.filter(
    (p) => p.name.includes(searchProduct) || p.barcode.includes(searchProduct),
  );
  const selectedCustomerDetails = customers.find((c) => c.id === selectedCustomer);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FileText className="text-emerald-600" /> إنشاء فاتورة مبيعات مفصلة
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            إصدار فواتير للشركات والمؤسسات مع خيارات متقدمة
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handleSave(false)}
            className="px-6 py-2 bg-white border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <Save size={18} /> حفظ كمسودة
          </button>
          <button
            onClick={() => handleSave(true)}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 flex items-center gap-2 shadow-lg"
          >
            <Printer size={18} /> حفظ وطباعة
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items Table */}
          <div className="bg-white rounded-xl shadow border overflow-hidden min-h-[400px] flex flex-col">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-700">بنود الفاتورة</h3>

              {/* Custom Product Dropdown */}
              <div className="relative w-full md:w-80" ref={dropdownRef}>
                <button
                  className="w-full bg-white border border-gray-300 text-gray-700 py-2.5 px-4 rounded-lg flex justify-between items-center hover:bg-gray-50 transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                >
                  <span className="text-sm font-medium">
                    {isProductDropdownOpen ? 'ابحث عن المنتج...' : '➕ إضافة منتج للفاتورة'}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-gray-500 transition-transform ${
                      isProductDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isProductDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-2xl mt-2 z-50 max-h-80 overflow-y-auto p-2 animate-in fade-in zoom-in-95 duration-100">
                    <div className="relative mb-2">
                      <Search className="absolute right-3 top-2.5 text-gray-400" size={16} />
                      <input
                        type="text"
                        autoFocus
                        placeholder="بحث بالاسم أو الباركود..."
                        className="w-full pr-9 pl-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-emerald-500 outline-none"
                        value={searchProduct}
                        onChange={(e) => setSearchProduct(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      {filteredProducts.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => handleAddProduct(p)}
                          className="p-3 hover:bg-emerald-50 cursor-pointer rounded-md flex justify-between items-center group transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center text-xs font-bold text-gray-500">
                              {p.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-gray-800">{p.name}</div>
                              <div className="text-xs text-gray-400 font-mono">{p.barcode}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-emerald-600">{p.sellPrice} ج.م</div>
                            <div
                              className={`text-xs ${
                                p.stock <= 0 ? 'text-red-500' : 'text-gray-500'
                              }`}
                            >
                              مخزون: {p.stock}
                            </div>
                          </div>
                        </div>
                      ))}
                      {filteredProducts.length === 0 && (
                        <div className="p-4 text-sm text-gray-400 text-center">
                          لا توجد نتائج مطابقة
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100 text-gray-600 sticky top-0 z-10">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3 w-1/3">المنتج / الوصف</th>
                    <th className="p-3 text-center">الكمية</th>
                    <th className="p-3 text-center">السعر</th>
                    <th className="p-3 text-center">الإجمالي</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invoiceItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-gray-50 group">
                      <td className="p-3 text-gray-400">{idx + 1}</td>
                      <td className="p-3">
                        <div className="font-bold">{item.name}</div>
                        <div className="text-xs text-gray-400">{item.barcode}</div>
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          min="1"
                          className="w-16 text-center border rounded p-1 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                        />
                      </td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          className="w-20 text-center border rounded p-1 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                          value={item.sellPrice}
                          onChange={(e) => updateItem(item.id, 'sellPrice', Number(e.target.value))}
                        />
                      </td>
                      <td className="p-3 text-center font-bold">
                        {(item.sellPrice * item.quantity).toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {invoiceItems.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-10 text-center text-gray-400 border-dashed border-2 m-4 rounded bg-gray-50"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
                            <Plus size={24} />
                          </div>
                          <p>القائمة فارغة، قم بإضافة منتجات من القائمة المنسدلة أعلاه</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl shadow border p-4">
            <label className="font-bold text-gray-700 block mb-2 text-sm">
              ملاحظات وشروط الفاتورة
            </label>
            <textarea
              className="w-full border rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
              placeholder="مثال: البضاعة المباعة لا ترد ولا تستبدل بعد 14 يوم..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Right Column: Settings & Totals */}
        <div className="space-y-6">
          {/* Header Info */}
          <div className="bg-white rounded-xl shadow border p-5 space-y-4">
            <h3 className="font-bold text-gray-800 border-b pb-2 mb-2">بيانات العميل والفاتورة</h3>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">العميل</label>
              <div className="relative">
                <select
                  className="w-full border p-2.5 rounded-lg bg-gray-50 text-sm appearance-none outline-none focus:ring-2 focus:ring-emerald-500"
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                >
                  <option value="">-- اختر العميل من القائمة --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute left-3 top-3 text-gray-500 pointer-events-none"
                />
              </div>
              {selectedCustomerDetails && (
                <div className="text-xs mt-2 bg-gray-100 p-2 rounded flex justify-between text-gray-600">
                  <span>الهاتف: {selectedCustomerDetails.phone}</span>
                  <span
                    className={`${
                      selectedCustomerDetails.balance > 0 ? 'text-red-500' : 'text-green-500'
                    } font-bold`}
                  >
                    الرصيد: {selectedCustomerDetails.balance} ج.م
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">الموظف المسؤول</label>
              <div className="relative">
                <select
                  className="w-full border p-2.5 rounded-lg bg-gray-50 text-sm appearance-none outline-none focus:ring-2 focus:ring-emerald-500"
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
                <ChevronDown
                  size={16}
                  className="absolute left-3 top-3 text-gray-500 pointer-events-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">تاريخ الفاتورة</label>
                <input
                  type="date"
                  className="w-full border p-2 rounded-lg text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-emerald-500"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">طريقة الدفع</label>
                <div className="relative">
                  <select
                    className="w-full border p-2 rounded-lg text-sm bg-gray-50 appearance-none outline-none focus:ring-2 focus:ring-emerald-500"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  >
                    <option value={PaymentMethod.CASH}>كاش</option>
                    <option value={PaymentMethod.CARD}>شبكة / بنك</option>
                    <option value={PaymentMethod.CREDIT}>آجل (دين)</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="absolute left-3 top-3 text-gray-500 pointer-events-none"
                  />
                </div>
              </div>
            </div>

            {paymentMethod === PaymentMethod.CREDIT && (
              <div className="bg-orange-50 p-3 rounded-lg border border-orange-200 animate-in fade-in">
                <label className="block text-xs font-bold text-orange-800 mb-1 flex items-center gap-1">
                  <Calendar size={12} /> تاريخ الاستحقاق
                </label>
                <input
                  type="date"
                  className="w-full border p-2 rounded bg-white text-sm outline-none focus:ring-2 focus:ring-orange-500"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Totals Box */}
          <div className="bg-emerald-50 rounded-xl shadow border border-emerald-100 p-5 space-y-3">
            <h3 className="font-bold text-emerald-800 border-b border-emerald-200 pb-2 mb-2">
              ملخص الحساب
            </h3>

            <div className="flex justify-between text-sm text-gray-700">
              <span>المجموع الفرعي:</span>
              <span className="font-bold">{subTotal.toLocaleString()} ج.م</span>
            </div>

            <div className="flex justify-between items-center text-sm text-gray-700">
              <span>خصم إضافي:</span>
              <div className="relative w-24">
                <input
                  type="number"
                  className="w-full p-1 border rounded text-center text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                />
                <span className="absolute left-1 top-1 text-[10px] text-gray-400">ج.م</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-sm text-gray-700">
              <span>تكلفة شحن / توصيل:</span>
              <div className="relative w-24">
                <input
                  type="number"
                  className="w-full p-1 border rounded text-center text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                  value={shippingCost}
                  onChange={(e) => setShippingCost(Number(e.target.value))}
                />
                <span className="absolute left-1 top-1 text-[10px] text-gray-400">ج.م</span>
              </div>
            </div>

            <div className="flex justify-between text-sm text-gray-700">
              <span>ضريبة (14%):</span>
              <span className="font-bold">{taxAmount.toLocaleString()} ج.م</span>
            </div>

            <div className="border-t border-emerald-200 pt-3 mt-2">
              <div className="flex justify-between items-center text-xl font-bold text-emerald-900">
                <span>الإجمالي النهائي:</span>
                <span>{netTotal.toLocaleString()} ج.م</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateInvoice;
