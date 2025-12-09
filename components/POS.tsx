import React, { useState, useEffect } from 'react';
import type { Product, CartItem, Customer, Employee, HeldInvoice, Category } from '../types';
import { PaymentMethod } from '../types';
import { db } from '../services/dataService';
import {
  Search,
  Plus,
  Trash2,
  Printer,
  CreditCard,
  Banknote,
  User,
  ShoppingCart,
  PauseCircle,
  PlayCircle,
  X,
  Award,
  Ticket,
  Box,
  Filter,
  RotateCcw,
} from 'lucide-react';

const POS: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [isSuccess, setIsSuccess] = useState(false);

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  // Hold / Recall State
  const [heldInvoices, setHeldInvoices] = useState<HeldInvoice[]>([]);
  const [isHeldModalOpen, setIsHeldModalOpen] = useState(false);

  // Shift State
  const [hasOpenShift, setHasOpenShift] = useState(false);

  useEffect(() => {
    setProducts(db.getProducts());
    setCategories(db.getCategories().filter((c) => c.type === 'product'));
    setCustomers(db.getCustomers());
    setEmployees(db.getEmployees());
    setHeldInvoices(db.getHeldInvoices());
    setHasOpenShift(!!db.getCurrentShift());

    // Default to first employee
    const emps = db.getEmployees();
    if (emps.length > 0) setSelectedEmployee(emps[0].id);
  }, []);

  const addToCart = (product: Product) => {
    if (!hasOpenShift) return alert('عفواً، لا يمكنك البيع قبل فتح وردية جديدة.');

    // Check if adding exceeds stock
    const inCart = cart.find((p) => p.id === product.id)?.quantity || 0;
    if (!product.isBundle && product.stock - inCart <= 0) {
      alert('المنتج غير متوفر في المخزون (الكمية نفذت)');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      if (existing) {
        return prev.map((p) => (p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    if (delta > 0 && !item.isBundle) {
      // Validate Stock
      const product = products.find((p) => p.id === id);
      if (product && item.quantity >= product.stock) {
        return alert('لا توجد كمية كافية في المخزون');
      }
    }

    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }),
    );
  };

  const handleHoldInvoice = () => {
    if (cart.length === 0) return;
    const custName = customers.find((c) => c.id === selectedCustomer)?.name || 'عميل عام';
    db.holdInvoice(cart, custName);
    setCart([]);
    setHeldInvoices(db.getHeldInvoices());
    alert('تم تعليق الفاتورة بنجاح');
  };

  const handleResumeInvoice = (id: string) => {
    const held = db.resumeInvoice(id);
    if (held) {
      setCart(held.items);
      setHeldInvoices(db.getHeldInvoices());
      setIsHeldModalOpen(false);
    }
  };

  const handleDeleteHeld = (id: string) => {
    if (confirm('هل تريد حذف هذه الفاتورة المعلقة؟')) {
      db.deleteHeldInvoice(id);
      setHeldInvoices(db.getHeldInvoices());
    }
  };

  const handleQuickReturn = () => {
    const saleId = prompt('أدخل رقم الفاتورة للاسترجاع (أو آخر أرقام منها):');
    if (!saleId) return;

    const sale = db.getSales().find((s) => s.id === saleId || s.id.endsWith(saleId));
    if (!sale) return alert('لم يتم العثور على الفاتورة');

    if (confirm(`هل أنت متأكد من استرجاع الفاتورة بقيمة ${sale.netTotal}؟`)) {
      if (db.returnSale(sale.id)) {
        alert('تم تسجيل المرتجع بنجاح');
      } else {
        alert('الفاتورة مسترجعة بالفعل أو حدث خطأ');
      }
    }
  };

  // Coupon Logic
  const handleApplyCoupon = () => {
    if (!couponCode) return;
    const coupon = db.validateCoupon(couponCode.toUpperCase());
    if (coupon) {
      const discountVal =
        coupon.type === 'percentage' ? (subTotal * coupon.value) / 100 : coupon.value;
      setAppliedDiscount(Math.min(discountVal, subTotal)); // Can't exceed total
    } else {
      alert('كود الكوبون غير صالح أو منتهي');
      setAppliedDiscount(0);
    }
  };

  const subTotal = cart.reduce((acc, item) => acc + item.sellPrice * item.quantity, 0);
  const tax = (subTotal - appliedDiscount) * 0.14; // 14% VAT Egypt
  const total = subTotal - appliedDiscount + tax;

  const handleCheckout = () => {
    if (!hasOpenShift) return alert("يجب فتح وردية أولاً من قائمة 'إدارة الورديات'");
    if (cart.length === 0) return;
    if (!selectedEmployee) {
      alert('الرجاء اختيار الموظف (الكاشير)');
      return;
    }
    if (paymentMethod === PaymentMethod.CREDIT && !selectedCustomer) {
      alert('الرجاء اختيار عميل للبيع الآجل');
      return;
    }

    const sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      customerId: selectedCustomer || undefined,
      employeeId: selectedEmployee,
      items: cart,
      total: subTotal,
      discount: appliedDiscount,
      couponCode: appliedDiscount > 0 ? couponCode : undefined,
      tax: tax,
      netTotal: total,
      paymentMethod: paymentMethod,
    };

    const saved = db.saveSale(sale);

    if (saved) {
      // Increased Delay to 500ms to fix race condition
      setTimeout(() => {
        window.open(`#/invoice/${sale.id}`, '_blank', 'width=900,height=600');
      }, 500);

      // Reset
      setCart([]);
      setCouponCode('');
      setAppliedDiscount(0);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);

      // Refresh products to show new stock and customer points
      setProducts(db.getProducts());
      setCustomers(db.getCustomers());
    } else {
      // Error alert is handled in dataService
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.includes(search) || p.barcode.includes(search);
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const currentCustomerData = customers.find((c) => c.id === selectedCustomer);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
      {!hasOpenShift && (
        <div className="absolute inset-0 bg-gray-900 bg-opacity-80 z-50 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-white p-8 rounded-xl shadow-2xl text-center max-w-md">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
              <PauseCircle size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">الوردية مغلقة</h2>
            <p className="text-gray-500 mb-6">
              لا يمكنك إجراء عمليات بيع قبل فتح الوردية واستلام العهدة.
            </p>
            <a
              href="#/shifts"
              className="block w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700"
            >
              الذهاب لفتح وردية
            </a>
          </div>
        </div>
      )}

      {/* Products Section */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Search & Categories */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute right-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="بحث عن منتج بالاسم أو الباركود..."
              className="w-full pr-10 pl-4 py-3 rounded-xl border-0 shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none text-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 rounded-lg font-bold whitespace-nowrap transition-colors flex items-center gap-2 ${
                selectedCategory === 'All'
                  ? 'bg-emerald-600 text-white shadow-lg'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Filter size={14} /> الكل
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-lg font-bold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.name
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto p-1 content-start">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => addToCart(product)}
              className={`bg-white p-3 rounded-xl shadow-sm hover:shadow-lg cursor-pointer transition-all border border-gray-100 group relative overflow-hidden h-fit ${
                !product.isBundle && product.stock <= 0 ? 'opacity-60 grayscale' : ''
              }`}
            >
              {product.isBundle && (
                <div className="absolute top-0 right-0 bg-purple-500 text-white text-[10px] px-2 py-1 font-bold rounded-bl shadow-sm z-10">
                  عرض
                </div>
              )}

              <div className="h-28 bg-gray-50 rounded-lg mb-2 flex items-center justify-center text-gray-400 overflow-hidden relative group-hover:scale-105 transition-transform duration-300">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : product.isBundle ? (
                  <Box size={32} className="text-purple-300" />
                ) : (
                  <ShoppingCart size={32} className="text-gray-300" />
                )}

                {/* Quick Stock Badge */}
                {!product.isBundle && (
                  <div
                    className={`absolute bottom-1 right-1 text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      product.stock <= 0 ? 'bg-red-500 text-white' : 'bg-black/50 text-white'
                    }`}
                  >
                    {product.stock}
                  </div>
                )}
              </div>

              <h3 className="font-bold text-gray-800 text-sm leading-tight mb-1 h-9 overflow-hidden">
                {product.name}
              </h3>
              <div className="flex justify-between items-center">
                <span className="text-emerald-700 font-black text-lg">
                  {product.sellPrice} <span className="text-xs font-normal">ج.م</span>
                </span>
                <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Plus size={14} />
                </div>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full text-center py-10 text-gray-400">
              <p>لا توجد منتجات مطابقة للبحث</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-full lg:w-[400px] bg-white rounded-xl shadow-xl flex flex-col border border-gray-200 z-10">
        <div className="p-4 border-b bg-gray-50 rounded-t-xl flex justify-between items-center">
          <h3 className="font-bold text-lg flex items-center gap-2 text-gray-800">
            <ShoppingCart size={20} className="text-emerald-600" /> الفاتورة الحالية
          </h3>
          <div className="flex gap-2">
            <button
              onClick={handleQuickReturn}
              className="bg-red-50 text-red-600 p-2 rounded hover:bg-red-100 transition-colors"
              title="مرتجع سريع"
            >
              <RotateCcw size={20} />
            </button>
            <button
              onClick={handleHoldInvoice}
              disabled={cart.length === 0}
              className="bg-orange-100 text-orange-600 p-2 rounded hover:bg-orange-200 disabled:opacity-50 transition-colors"
              title="تعليق الفاتورة"
            >
              <PauseCircle size={20} />
            </button>
            <button
              onClick={() => setIsHeldModalOpen(true)}
              className="bg-blue-100 text-blue-600 p-2 rounded hover:bg-blue-200 relative transition-colors"
              title="استرجاع فاتورة"
            >
              <PlayCircle size={20} />
              {heldInvoices.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center animate-bounce">
                  {heldInvoices.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50/50">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
              <ShoppingCart size={48} className="opacity-20" />
              <p>السلة فارغة، ابدأ بإضافة منتجات</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100 shadow-sm animate-in slide-in-from-right-2 duration-300"
              >
                <div className="flex-1">
                  <div className="font-bold text-gray-800 text-sm flex items-center gap-1">
                    {item.isBundle && <Box size={12} className="text-purple-500" />}
                    {item.name}
                  </div>
                  <div className="text-xs text-gray-500">{item.sellPrice.toLocaleString()} ج.م</div>
                </div>

                <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-2 py-1 mx-2">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-6 h-6 bg-white rounded shadow-sm flex items-center justify-center hover:text-red-600 font-bold"
                  >
                    -
                  </button>
                  <span className="font-bold w-4 text-center text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-6 h-6 bg-white rounded shadow-sm flex items-center justify-center hover:text-green-600 font-bold"
                  >
                    +
                  </button>
                </div>

                <div className="font-bold text-gray-800 w-16 text-left">
                  {(item.sellPrice * item.quantity).toLocaleString()}
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-gray-400 hover:text-red-500 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Calculation & Checkout */}
        <div className="p-4 bg-white rounded-b-xl border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] space-y-3">
          {/* Coupon Input */}
          <div className="flex gap-2">
            <input
              className="flex-1 border rounded-lg px-3 py-2 text-sm uppercase bg-gray-50 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none transition-all"
              placeholder="كود الخصم (Promo)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
            <button
              onClick={handleApplyCoupon}
              className="bg-purple-100 text-purple-700 p-2 rounded-lg hover:bg-purple-200 transition-colors"
            >
              <Ticket size={18} />
            </button>
          </div>

          <div className="space-y-1 text-sm bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300">
            <div className="flex justify-between text-gray-600">
              <span>المجموع:</span> <span>{subTotal.toLocaleString()}</span>
            </div>
            {appliedDiscount > 0 && (
              <div className="flex justify-between text-red-600 font-bold">
                <span>خصم:</span> <span>- {appliedDiscount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>الضريبة (14%):</span> <span>{tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-2xl font-black text-gray-800 pt-2 border-t border-gray-300 mt-1">
              <span>الإجمالي:</span>
              <span>
                {total.toLocaleString()}{' '}
                <span className="text-xs font-normal text-gray-500">ج.م</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <select
                className="w-full p-2 border rounded-lg bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
              >
                <option value="">عميل نقدي (عام)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {currentCustomerData && (
                <div className="text-[10px] mt-1 text-purple-700 bg-purple-50 rounded px-2 py-0.5 font-bold flex items-center gap-1">
                  <Award size={10} /> نقاط الولاء: {currentCustomerData.loyaltyPoints || 0}
                </div>
              )}
            </div>
            <select
              className="w-full p-2 border rounded-lg bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-emerald-500"
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            {[PaymentMethod.CASH, PaymentMethod.CARD, PaymentMethod.CREDIT].map((method) => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${
                  paymentMethod === method
                    ? 'bg-gray-800 text-white border-gray-800 shadow-md transform scale-105'
                    : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className={`w-full py-4 rounded-xl font-bold text-xl text-white shadow-lg flex items-center justify-center gap-2 transition-all ${
              cart.length === 0
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-xl active:scale-95'
            }`}
          >
            {isSuccess ? (
              '✅ تم الحفظ!'
            ) : (
              <>
                <Printer size={24} /> دفع وطباعة
              </>
            )}
          </button>
        </div>
      </div>

      {/* Held Invoices Modal */}
      {isHeldModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold">الفواتير المعلقة</h3>
              <button onClick={() => setIsHeldModalOpen(false)}>
                <X size={24} className="text-gray-500" />
              </button>
            </div>
            <div className="max-h-[400px] overflow-y-auto p-4 space-y-2">
              {heldInvoices.length === 0 ? (
                <div className="text-center text-gray-400 py-8">لا توجد فواتير معلقة</div>
              ) : (
                heldInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="border p-3 rounded-lg flex justify-between items-center hover:bg-gray-50"
                  >
                    <div>
                      <div className="font-bold text-sm mb-1">{inv.customerName}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(inv.date).toLocaleTimeString('ar-EG')} - {inv.items.length} أصناف
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleResumeInvoice(inv.id)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        استرجاع
                      </button>
                      <button
                        onClick={() => handleDeleteHeld(inv.id)}
                        className="bg-red-100 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-200"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
