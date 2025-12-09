import React, { useState, useEffect, useRef } from 'react';
import { db, notify } from '../services/dataService';
import type { Product, StockMovement, Category, AppSettings } from '../types';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  AlertTriangle,
  Save,
  X,
  Package,
  History,
  Printer,
  ArrowDown,
  ArrowUp,
  Upload,
  Download,
  Image as ImageIcon,
  Box,
  CheckSquare,
  Square,
  FileText,
} from 'lucide-react';

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProductHistory, setSelectedProductHistory] = useState<StockMovement[]>([]);

  // Bulk Actions
  const [selectedProductForBarcode, setSelectedProductForBarcode] = useState<Product | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category: '',
    buyPrice: 0,
    sellPrice: 0,
    stock: 0,
    barcode: '',
    minStockAlert: 5,
    imageUrl: '',
    isBundle: false,
    bundleItems: [],
  });

  const [bundleSearch, setBundleSearch] = useState('');

  useEffect(() => {
    setProducts(db.getProducts());
    setCategories(db.getCategories().filter((c) => c.type === 'product'));
    setSettings(db.getSettings());
  }, []);

  const handleSave = () => {
    if (!formData.name || !formData.barcode) {
      notify('error', 'الرجاء تعبئة الحقول الأساسية (الاسم والباركود)');
      return;
    }
    if (formData.isBundle && (!formData.bundleItems || formData.bundleItems.length === 0)) {
      notify('error', 'يرجى إضافة مكونات للحزمة');
      return;
    }

    let updatedProducts = [...products];
    if (editingProduct) {
      if (editingProduct.stock !== formData.stock && !formData.isBundle) {
        db.updateProductStock(editingProduct.id, formData.stock!, 'adjustment');
        updatedProducts = db.getProducts();
      }
      updatedProducts = updatedProducts.map((p) =>
        p.id === editingProduct.id ? ({ ...p, ...formData, stock: p.stock } as Product) : p,
      );
    } else {
      const newProd = {
        id: Date.now().toString(),
        ...formData,
      } as Product;
      updatedProducts.push(newProd);
    }

    db.saveProducts(updatedProducts);
    setProducts(updatedProducts);
    setIsModalOpen(false);
    resetForm();
    notify('success', 'تم حفظ بيانات المنتج بنجاح');
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      const updated = products.filter((p) => p.id !== id);
      db.saveProducts(updated);
      setProducts(updated);
      notify('info', 'تم حذف المنتج');
    }
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData(product);
    setIsModalOpen(true);
  };

  const openHistory = (product: Product) => {
    const allMoves = db.getStockMovements();
    const productMoves = allMoves
      .filter((m) => m.productId === product.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setSelectedProductHistory(productMoves);
    setEditingProduct(product);
    setIsHistoryOpen(true);
  };

  const openBarcode = (product: Product) => {
    setSelectedProductForBarcode(product);
    setIsBarcodeOpen(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: categories[0]?.name || '',
      buyPrice: 0,
      sellPrice: 0,
      stock: 0,
      barcode: '',
      minStockAlert: 5,
      imageUrl: '',
      isBundle: false,
      bundleItems: [],
    });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  // Bundle Logic
  const addToBundle = (prod: Product) => {
    const items = formData.bundleItems || [];
    if (items.find((i) => i.productId === prod.id)) return;
    setFormData({
      ...formData,
      bundleItems: [...items, { productId: prod.id, quantity: 1 }],
    });
  };

  const removeFromBundle = (prodId: string) => {
    const items = formData.bundleItems || [];
    setFormData({
      ...formData,
      bundleItems: items.filter((i) => i.productId !== prodId),
    });
  };

  const updateBundleQty = (prodId: string, qty: number) => {
    const items = formData.bundleItems || [];
    setFormData({
      ...formData,
      bundleItems: items.map((i) => (i.productId === prodId ? { ...i, quantity: qty } : i)),
    });
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Category', 'Barcode', 'BuyPrice', 'SellPrice', 'Stock', 'MinStock'];
    const rows = products.map((p) => [
      `"${p.name}"`,
      `"${p.category}"`,
      `"${p.barcode}"`,
      p.buyPrice,
      p.sellPrice,
      p.stock,
      p.minStockAlert,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'products_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify('success', 'تم تصدير ملف المنتجات');
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const newProducts: Product[] = [];

      let counter = 0;
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, ''));
        if (cols.length >= 7) {
          const safeId =
            Date.now().toString() + '_' + counter++ + '_' + Math.floor(Math.random() * 1000);
          newProducts.push({
            id: safeId,
            name: cols[0],
            category: cols[1],
            barcode: cols[2],
            buyPrice: Number(cols[3]),
            sellPrice: Number(cols[4]),
            stock: Number(cols[5]),
            minStockAlert: Number(cols[6]),
          });
        }
      }
      if (newProducts.length > 0) {
        const merged = [...products, ...newProducts];
        db.saveProducts(merged);
        setProducts(merged);
        notify('success', `تم استيراد ${newProducts.length} منتج بنجاح`);
      } else {
        notify('error', 'لم يتم العثور على منتجات صالحة في الملف');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleSelect = (id: string) => {
    if (selectedProducts.includes(id)) {
      setSelectedProducts((prev) => prev.filter((p) => p !== id));
    } else {
      setSelectedProducts((prev) => [...prev, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map((p) => p.id));
    }
  };

  const handleBulkPrint = () => {
    if (selectedProducts.length === 0) {
      notify('warning', 'الرجاء تحديد منتجات لطباعة الباركود');
      return;
    }
    const selected = products.filter((p) => selectedProducts.includes(p.id));
    const storeName = settings.storeName;

    let content = '<div style="display:flex; flex-wrap:wrap; gap:10px;">';
    selected.forEach((p) => {
      content += `
            <div style="text-align: center; width: 200px; height: 100px; border: 1px dashed #000; padding: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; page-break-inside: avoid;">
                <h5 style="margin: 0; font-size: 10px;">${storeName}</h5>
                <h4 style="margin: 2px 0; font-size: 12px; font-weight: bold;">${p.name}</h4>
                <div style="margin: 2px 0; fontFamily: monospace; font-size: 20px; letter-spacing: 2px; font-weight: 900;">||| || ||| ||</div>
                <div style="font-size: 10px;">${p.barcode}</div>
                <div style="font-size: 14px; font-weight: bold;">${p.sellPrice} EGP</div>
            </div>
          `;
    });
    content += '</div>';

    const win = window.open('', '', 'width=800,height=600');
    win?.document.write(
      `<html><head><title>Print Barcodes</title><style>@media print { .no-print { display: none; } } body { font-family: sans-serif; padding: 20px; } .btn { padding: 10px 20px; background: #ef4444; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; }</style></head><body><div class="no-print" style="margin-bottom: 20px; text-align: right;"><button onclick="window.close()" class="btn">إغلاق النافذة</button></div>${content}</body></html>`,
    );
    win?.document.close();
    setTimeout(() => win?.print(), 500);
  };

  const handlePrintInventory = () => {
    const storeName = settings.storeName;
    const totalBuyPrice = products.reduce((acc, p) => acc + p.buyPrice * p.stock, 0);
    const totalSellPrice = products.reduce((acc, p) => acc + p.sellPrice * p.stock, 0);

    const tableRows = products
      .map(
        (p) => `
          <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 8px;">${p.name}</td>
              <td style="padding: 8px;">${p.category}</td>
              <td style="padding: 8px;">${p.stock}</td>
              <td style="padding: 8px;">${p.buyPrice}</td>
              <td style="padding: 8px;">${p.sellPrice}</td>
              <td style="padding: 8px;">${(p.buyPrice * p.stock).toLocaleString()}</td>
          </tr>
      `,
      )
      .join('');

    const content = `
          <div style="font-family: 'Cairo', sans-serif; direction: rtl; padding: 20px;">
              <div style="text-align: center; margin-bottom: 20px;">
                  <h1 style="margin: 0;">${storeName}</h1>
                  <h2 style="margin: 5px 0;">تقرير جرد المخزون</h2>
                  <p>التاريخ: ${new Date().toLocaleDateString('ar-EG')}</p>
              </div>
              <table style="width: 100%; border-collapse: collapse; text-align: right;">
                  <thead style="background-color: #f3f4f6;">
                      <tr>
                          <th style="padding: 10px; border-bottom: 2px solid #000;">المنتج</th>
                          <th style="padding: 10px; border-bottom: 2px solid #000;">التصنيف</th>
                          <th style="padding: 10px; border-bottom: 2px solid #000;">الكمية</th>
                          <th style="padding: 10px; border-bottom: 2px solid #000;">سعر الشراء</th>
                          <th style="padding: 10px; border-bottom: 2px solid #000;">سعر البيع</th>
                          <th style="padding: 10px; border-bottom: 2px solid #000;">إجمالي التكلفة</th>
                      </tr>
                  </thead>
                  <tbody>${tableRows}</tbody>
                  <tfoot style="background-color: #eee; font-weight: bold;">
                      <tr>
                          <td colspan="5" style="padding: 10px; text-align: left;">إجمالي قيمة المخزون (بسعر الشراء):</td>
                          <td style="padding: 10px;">${totalBuyPrice.toLocaleString()} ج.م</td>
                      </tr>
                      <tr>
                          <td colspan="5" style="padding: 10px; text-align: left;">إجمالي القيمة المتوقعة (بسعر البيع):</td>
                          <td style="padding: 10px;">${totalSellPrice.toLocaleString()} ج.م</td>
                      </tr>
                  </tfoot>
              </table>
          </div>
      `;

    const win = window.open('', '', 'width=900,height=700');
    win?.document.write(
      `<html><head><title>Inventory Report</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet"></head><body><div class="no-print" style="text-align: left; padding: 10px;"><button onclick="window.print()" style="padding: 10px 20px; background: #2563eb; color: white; border: none; border-radius: 5px; cursor: pointer;">طباعة</button><button onclick="window.close()" style="padding: 10px 20px; background: #ef4444; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">إغلاق</button></div>${content}</body></html>`,
    );
    win?.document.close();
  };

  const filteredProducts = products.filter(
    (p) => p.name.includes(search) || p.barcode.includes(search),
  );
  const printBarcode = () => {
    const content = document.getElementById('printable-barcode');
    const win = window.open('', '', 'height=500,width=500');
    win?.document.write('<html><head><title>Print Barcode</title></head><body>');
    win?.document.write(content?.innerHTML || '');
    win?.document.write('</body></html>');
    win?.document.close();
    win?.print();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">إدارة المخزون والمنتجات</h2>
        <div className="flex gap-2">
          {selectedProducts.length > 0 && (
            <button
              onClick={handleBulkPrint}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-purple-700 animate-in fade-in"
            >
              <Printer size={18} /> طباعة ({selectedProducts.length}) باركود
            </button>
          )}

          <button
            onClick={handlePrintInventory}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow"
          >
            <FileText size={18} /> طباعة تقرير الجرد
          </button>

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".csv"
            onChange={handleImportCSV}
          />
          <button
            onClick={handleImportClick}
            className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-200"
          >
            <Upload size={18} /> استيراد CSV
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-200"
          >
            <Download size={18} /> تصدير
          </button>
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700"
          >
            <Plus size={20} /> إضافة منتج جديد
          </button>
        </div>
      </div>

      {/* ... Rest of UI remains the same ... */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="بحث بالاسم أو الباركود..."
              className="w-full pr-10 pl-4 py-2 border rounded-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <table className="w-full text-right">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4 w-10">
                <button onClick={toggleSelectAll}>
                  {selectedProducts.length === filteredProducts.length &&
                  filteredProducts.length > 0 ? (
                    <CheckSquare size={18} className="text-blue-600" />
                  ) : (
                    <Square size={18} />
                  )}
                </button>
              </th>
              <th className="p-4">المنتج</th>
              <th className="p-4">التصنيف</th>
              <th className="p-4">سعر الشراء</th>
              <th className="p-4">سعر البيع</th>
              <th className="p-4">المخزون</th>
              <th className="p-4">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredProducts.map((product) => (
              <tr
                key={product.id}
                className={`hover:bg-gray-50 ${
                  selectedProducts.includes(product.id) ? 'bg-blue-50' : ''
                }`}
              >
                <td className="p-4">
                  <button onClick={() => toggleSelect(product.id)}>
                    {selectedProducts.includes(product.id) ? (
                      <CheckSquare size={18} className="text-blue-600" />
                    ) : (
                      <Square size={18} className="text-gray-400" />
                    )}
                  </button>
                </td>
                <td className="p-4 font-medium flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Package size={20} className="text-gray-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {product.isBundle && (
                        <span title="حزمة مجمعة">
                          <Box size={14} className="text-purple-600" />
                        </span>
                      )}
                      {product.name}
                    </div>
                    <div className="text-xs text-gray-400">{product.barcode}</div>
                  </div>
                </td>
                <td className="p-4 text-gray-600">{product.category}</td>
                <td className="p-4 text-gray-600">{product.buyPrice} ج.م</td>
                <td className="p-4 font-bold text-emerald-600">{product.sellPrice} ج.م</td>
                <td className="p-4">
                  {product.isBundle ? (
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-bold">
                      حزمة
                    </span>
                  ) : (
                    <>
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          product.stock <= product.minStockAlert
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {product.stock}
                      </span>
                      {product.stock <= product.minStockAlert && (
                        <AlertTriangle size={14} className="inline mr-1 text-red-500" />
                      )}
                    </>
                  )}
                </td>
                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => openEdit(product)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    title="تعديل"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => openHistory(product)}
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded"
                    title="سجل الحركة"
                  >
                    <History size={18} />
                  </button>
                  <button
                    onClick={() => openBarcode(product)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                    title="طباعة باركود"
                  >
                    <Printer size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                    title="حذف"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold">{editingProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}</h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X size={24} className="text-gray-500" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4 overflow-y-auto">
              {/* Bundle Toggle */}
              <div className="col-span-2 bg-purple-50 p-3 rounded border border-purple-100 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isBundle"
                  className="w-5 h-5"
                  checked={formData.isBundle}
                  onChange={(e) => setFormData({ ...formData, isBundle: e.target.checked })}
                />
                <label
                  htmlFor="isBundle"
                  className="font-bold text-purple-800 cursor-pointer select-none flex items-center gap-2"
                >
                  <Box size={18} /> هذا المنتج عبارة عن حزمة/عرض مجمع (Bundle)
                </label>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">اسم المنتج / الحزمة</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الباركود</label>
                <input
                  type="text"
                  className="w-full border rounded p-2"
                  value={formData.barcode}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">التصنيف</label>
                <select
                  className="w-full border rounded p-2"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="">-- اختر التصنيف --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">سعر الشراء</label>
                <input
                  type="number"
                  className="w-full border rounded p-2"
                  value={formData.buyPrice}
                  onChange={(e) => setFormData({ ...formData, buyPrice: Number(e.target.value) })}
                  disabled={formData.isBundle}
                  placeholder={formData.isBundle ? 'يحسب تلقائياً' : ''}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">سعر البيع</label>
                <input
                  type="number"
                  className="w-full border rounded p-2"
                  value={formData.sellPrice}
                  onChange={(e) => setFormData({ ...formData, sellPrice: Number(e.target.value) })}
                />
              </div>
              {!formData.isBundle && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">الكمية الحالية</label>
                    <input
                      type="number"
                      className="w-full border rounded p-2"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">حد التنبيه</label>
                    <input
                      type="number"
                      className="w-full border rounded p-2"
                      value={formData.minStockAlert}
                      onChange={(e) =>
                        setFormData({ ...formData, minStockAlert: Number(e.target.value) })
                      }
                    />
                  </div>
                </>
              )}
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">صورة المنتج</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="file"
                    ref={imageInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <button
                    onClick={() => imageInputRef.current?.click()}
                    className="bg-gray-100 border text-gray-700 px-4 py-2 rounded hover:bg-gray-200 flex items-center gap-2"
                  >
                    <ImageIcon size={18} /> رفع صورة
                  </button>
                  {formData.imageUrl && (
                    <div className="w-12 h-12 rounded border overflow-hidden relative group">
                      <img
                        src={formData.imageUrl}
                        alt="preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => setFormData({ ...formData, imageUrl: '' })}
                        className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Bundle Items Selection */}
              {formData.isBundle && (
                <div className="col-span-2 bg-gray-50 p-4 rounded border mt-2">
                  <h4 className="font-bold text-gray-700 mb-2">مكونات الحزمة</h4>

                  {/* Search to add */}
                  <div className="relative mb-3">
                    <input
                      placeholder="بحث لإضافة منتج للحزمة..."
                      className="w-full border p-2 rounded text-sm"
                      value={bundleSearch}
                      onChange={(e) => setBundleSearch(e.target.value)}
                    />
                    {bundleSearch && (
                      <div className="absolute top-full left-0 right-0 bg-white border shadow-lg max-h-40 overflow-y-auto z-10">
                        {products
                          .filter((p) => !p.isBundle && p.name.includes(bundleSearch))
                          .map((p) => (
                            <div
                              key={p.id}
                              onClick={() => {
                                addToBundle(p);
                                setBundleSearch('');
                              }}
                              className="p-2 hover:bg-blue-50 cursor-pointer text-sm border-b"
                            >
                              {p.name} ({p.buyPrice} ج.م)
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {formData.bundleItems?.map((item, idx) => {
                      const prod = products.find((p) => p.id === item.productId);
                      return (
                        <div
                          key={idx}
                          className="flex justify-between items-center bg-white p-2 rounded border"
                        >
                          <span className="text-sm font-medium">{prod?.name}</span>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              className="w-16 border text-center rounded p-1"
                              value={item.quantity}
                              onChange={(e) =>
                                updateBundleQty(item.productId, Number(e.target.value))
                              }
                            />
                            <button
                              onClick={() => removeFromBundle(item.productId)}
                              className="text-red-500"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {(!formData.bundleItems || formData.bundleItems.length === 0) && (
                      <p className="text-center text-gray-400 text-sm">لم يتم إضافة مكونات بعد</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded"
              >
                إلغاء
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 flex items-center gap-2"
              >
                <Save size={18} /> حفظ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryOpen && editingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold flex items-center gap-2">
                <History size={18} className="text-purple-600" /> سجل حركة: {editingProduct.name}
              </h3>
              <button onClick={() => setIsHistoryOpen(false)}>
                <X size={24} className="text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-0">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100 text-gray-600 sticky top-0">
                  <tr>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">النوع</th>
                    <th className="p-3">الكمية</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selectedProductHistory.map((log) => (
                    <tr key={log.id}>
                      <td className="p-3 text-gray-500">
                        {new Date(log.date).toLocaleString('ar-EG')}
                      </td>
                      <td className="p-3">
                        {log.type === 'sale' && <span className="text-red-600">مبيعات</span>}
                        {log.type === 'purchase' && <span className="text-green-600">مشتريات</span>}
                        {log.type === 'return' && <span className="text-orange-600">مرتجع</span>}
                        {log.type === 'manufacturing' && (
                          <span className="text-purple-600">تصنيع</span>
                        )}
                        {log.type === 'adjustment' && (
                          <span className="text-gray-600">تعديل يدوي</span>
                        )}
                      </td>
                      <td className="p-3 font-bold dir-ltr text-right">
                        {log.quantity > 0 ? (
                          <span className="text-green-600 flex items-center justify-end gap-1">
                            +{log.quantity} <ArrowUp size={12} />
                          </span>
                        ) : (
                          <span className="text-red-600 flex items-center justify-end gap-1">
                            {log.quantity} <ArrowDown size={12} />
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Print Modal */}
      {isBarcodeOpen && selectedProductForBarcode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 text-center">
            <h3 className="font-bold mb-4">طباعة ملصق الباركود</h3>
            <div
              id="printable-barcode"
              className="border-2 border-dashed p-4 rounded mb-4 flex flex-col items-center justify-center bg-white"
            >
              <div
                style={{
                  textAlign: 'center',
                  width: '200px',
                  height: '100px',
                  border: '1px solid #000',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <h5 style={{ margin: '0', fontSize: '10px' }}>{settings.storeName}</h5>
                <h4 style={{ margin: '0', fontSize: '14px', fontWeight: 'bold' }}>
                  {selectedProductForBarcode.name}
                </h4>
                <div
                  style={{
                    margin: '5px 0',
                    fontFamily: 'monospace',
                    fontSize: '24px',
                    letterSpacing: '2px',
                    fontWeight: '900',
                  }}
                >
                  ||| || ||| ||
                </div>
                <div style={{ fontSize: '12px' }}>{selectedProductForBarcode.barcode}</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
                  {selectedProductForBarcode.sellPrice} EGP
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setIsBarcodeOpen(false)}
                className="flex-1 bg-gray-200 py-2 rounded"
              >
                إغلاق
              </button>
              <button
                onClick={printBarcode}
                className="flex-1 bg-emerald-600 text-white py-2 rounded font-bold"
              >
                طباعة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
