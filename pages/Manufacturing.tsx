import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Product, RawMaterial, Formula, ProductionLog } from '../types';
import {
  Plus,
  FlaskConical,
  Save,
  Trash2,
  Edit,
  Beaker,
  Archive,
  AlertTriangle,
  Calculator,
  FileText,
  Info,
  Truck,
} from 'lucide-react';

const Manufacturing: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'materials' | 'formulas' | 'production'>(
    'materials',
  );
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [logs, setLogs] = useState<ProductionLog[]>([]);

  // State for Material Form
  const [materialForm, setMaterialForm] = useState<Partial<RawMaterial>>({
    name: '',
    unit: 'gm',
    costPerUnit: 0,
    stock: 0,
  });
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);

  // State for Formula Form
  const [selectedProductForFormula, setSelectedProductForFormula] = useState<string>('');
  const [formulaItems, setFormulaItems] = useState<{ materialId: string; quantity: number }[]>([]);
  const [formulaCosts, setFormulaCosts] = useState({ labor: 0, overhead: 0 });
  const [formulaInstructions, setFormulaInstructions] = useState('');

  // State for Production
  const [productionProduct, setProductionProduct] = useState<string>('');
  const [productionQty, setProductionQty] = useState<number>(1);
  const [productionExpiry, setProductionExpiry] = useState<string>('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setMaterials(db.getRawMaterials());
    setProducts(db.getProducts());
    setFormulas(db.getFormulas());
    setLogs(db.getProductionLogs());
  };

  // --- Materials Logic ---
  const saveMaterial = () => {
    if (!materialForm.name) {
      notify('error', 'الرجاء إدخال اسم المادة');
      return;
    }
    let updated = [...materials];
    if (editingMaterial) {
      updated = updated.map((m) =>
        m.id === editingMaterial.id ? ({ ...m, ...materialForm } as RawMaterial) : m,
      );
    } else {
      updated.push({
        id: Date.now().toString(),
        minStockAlert: 10,
        ...materialForm,
      } as RawMaterial);
    }
    db.saveRawMaterials(updated);
    setMaterials(updated);
    setMaterialForm({ name: '', unit: 'gm', costPerUnit: 0, stock: 0 });
    setEditingMaterial(null);
  };

  const restockMaterial = (material: RawMaterial) => {
    const qty = prompt(`إضافة كمية للمخزون (${material.unit}):`, '0');
    if (qty && !isNaN(Number(qty))) {
      const updated = materials.map((m) =>
        m.id === material.id ? { ...m, stock: m.stock + Number(qty) } : m,
      );
      db.saveRawMaterials(updated);
      setMaterials(updated);
      notify('success', 'تم تحديث مخزون الخامة');
    }
  };

  // --- Formula Logic ---
  const addToFormula = (materialId: string) => {
    if (formulaItems.find((i) => i.materialId === materialId)) return;
    setFormulaItems([...formulaItems, { materialId, quantity: 1 }]);
  };

  const updateFormulaItemQty = (materialId: string, qty: number) => {
    setFormulaItems((prev) =>
      prev.map((i) => (i.materialId === materialId ? { ...i, quantity: qty } : i)),
    );
  };

  const removeFormulaItem = (materialId: string) => {
    setFormulaItems((prev) => prev.filter((i) => i.materialId !== materialId));
  };

  const calculateCosts = () => {
    const rawCost = formulaItems.reduce((total, item) => {
      const mat = materials.find((m) => m.id === item.materialId);
      return total + item.quantity * (mat?.costPerUnit || 0);
    }, 0);
    return {
      raw: rawCost,
      total: rawCost + formulaCosts.labor + formulaCosts.overhead,
    };
  };

  const saveFormula = () => {
    if (!selectedProductForFormula || formulaItems.length === 0) {
      notify('error', 'الرجاء اختيار المنتج وإضافة مكونات');
      return;
    }
    const formula: Formula = {
      id: Date.now().toString(),
      productId: selectedProductForFormula,
      items: formulaItems,
      laborCost: formulaCosts.labor,
      overheadCost: formulaCosts.overhead,
      instructions: formulaInstructions,
      estimatedCost: calculateCosts().total,
    };
    db.saveFormula(formula);
    refreshData();
  };

  // --- Production Logic ---
  const handleProduction = () => {
    if (!productionProduct || productionQty <= 0 || !productionExpiry) {
      notify('error', 'الرجاء إدخال جميع البيانات بما في ذلك تاريخ الصلاحية');
      return;
    }
    const result = db.manufactureProduct(productionProduct, productionQty, productionExpiry);
    if (result.success) {
      notify('success', result.message);
      refreshData();
    } else {
      notify('error', result.message);
    }
  };

  // ... (JSX remains largely the same, updated buttons and inputs are handled) ...
  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl shadow-sm border w-fit mx-auto md:mx-0">
        <button
          onClick={() => setActiveSubTab('materials')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${
            activeSubTab === 'materials'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          المواد الخام
        </button>
        <button
          onClick={() => setActiveSubTab('formulas')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${
            activeSubTab === 'formulas'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          التركيبات والتكلفة
        </button>
        <button
          onClick={() => setActiveSubTab('production')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${
            activeSubTab === 'production'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          خط الإنتاج والتشغيلات
        </button>
      </div>

      {/* --- Raw Materials Tab --- */}
      {activeSubTab === 'materials' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white p-6 rounded-xl shadow border">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Plus size={20} className="text-emerald-600" />{' '}
              {editingMaterial ? 'تعديل مادة' : 'إضافة مادة خام'}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">اسم المادة</label>
                <input
                  className="w-full border p-2 rounded"
                  value={materialForm.name}
                  onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
                  placeholder="مثال: زيت اللوز"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-sm font-medium">الوحدة</label>
                  <select
                    className="w-full border p-2 rounded"
                    value={materialForm.unit}
                    onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
                  >
                    <option value="gm">جرام (gm)</option>
                    <option value="ml">مل (ml)</option>
                    <option value="kg">كيلو (kg)</option>
                    <option value="l">لتر (L)</option>
                    <option value="pcs">قطعة</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">التكلفة (للوحدة)</label>
                  <input
                    type="number"
                    className="w-full border p-2 rounded"
                    value={materialForm.costPerUnit}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, costPerUnit: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">الرصيد الحالي</label>
                <input
                  type="number"
                  className="w-full border p-2 rounded"
                  value={materialForm.stock}
                  onChange={(e) =>
                    setMaterialForm({ ...materialForm, stock: Number(e.target.value) })
                  }
                />
              </div>
              <button
                onClick={saveMaterial}
                className="w-full bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700 font-bold"
              >
                حفظ البيانات
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl shadow border overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">المادة</th>
                  <th className="p-3">الوحدة</th>
                  <th className="p-3">التكلفة/وحدة</th>
                  <th className="p-3">المخزون</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {materials.map((mat) => (
                  <tr key={mat.id} className="hover:bg-gray-50">
                    <td className="p-3 font-medium">{mat.name}</td>
                    <td className="p-3 text-sm bg-gray-100 rounded w-fit">{mat.unit}</td>
                    <td className="p-3">{mat.costPerUnit} ج.م</td>
                    <td className="p-3 font-bold text-emerald-600">{mat.stock}</td>
                    <td className="p-3 flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingMaterial(mat);
                          setMaterialForm(mat);
                        }}
                        className="text-blue-600 p-1 bg-blue-50 rounded"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => restockMaterial(mat)}
                        className="text-emerald-600 p-1 bg-emerald-50 rounded"
                        title="إضافة مخزون (شراء)"
                      >
                        <Truck size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- Formulas Tab --- */}
      {activeSubTab === 'formulas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow border">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <FlaskConical className="text-purple-600" /> تصميم تركيبة جديدة
            </h3>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">المنتج النهائي</label>
              <select
                className="w-full p-2 border rounded"
                value={selectedProductForFormula}
                onChange={(e) => {
                  setSelectedProductForFormula(e.target.value);
                  const existing = formulas.find((f) => f.productId === e.target.value);
                  setFormulaItems(existing ? existing.items : []);
                  setFormulaCosts({
                    labor: existing?.laborCost || 0,
                    overhead: existing?.overheadCost || 0,
                  });
                  setFormulaInstructions(existing?.instructions || '');
                }}
              >
                <option value="">-- اختر المنتج المراد تصنيعه --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedProductForFormula && (
              <>
                <div className="bg-gray-50 p-3 rounded-lg border mb-4">
                  <h4 className="text-sm font-bold text-gray-500 mb-2">إضافة مكونات (Recipe)</h4>
                  <div className="flex gap-2">
                    <select className="flex-1 p-2 border rounded text-sm" id="matSelect">
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.costPerUnit} ج.م/{m.unit})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        const select = document.getElementById('matSelect') as HTMLSelectElement;
                        addToFormula(select.value);
                      }}
                      className="bg-blue-600 text-white px-3 rounded"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {formulaItems.map((item) => {
                    const mat = materials.find((m) => m.id === item.materialId);
                    return (
                      <div
                        key={item.materialId}
                        className="flex items-center justify-between p-2 bg-white border rounded shadow-sm"
                      >
                        <div className="text-sm font-bold">{mat?.name}</div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            className="w-20 p-1 border rounded text-center text-sm"
                            value={item.quantity}
                            step="0.01"
                            onChange={(e) =>
                              updateFormulaItemQty(item.materialId, Number(e.target.value))
                            }
                          />
                          <span className="text-xs text-gray-500">{mat?.unit}</span>
                          <button
                            onClick={() => removeFormulaItem(item.materialId)}
                            className="text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Additional Costs & Instructions */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      تكلفة عمالة (للقطعة)
                    </label>
                    <input
                      type="number"
                      className="w-full p-2 border rounded text-sm"
                      value={formulaCosts.labor}
                      onChange={(e) =>
                        setFormulaCosts({ ...formulaCosts, labor: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">
                      مصاريف غير مباشرة (للقطعة)
                    </label>
                    <input
                      type="number"
                      className="w-full p-2 border rounded text-sm"
                      value={formulaCosts.overhead}
                      onChange={(e) =>
                        setFormulaCosts({ ...formulaCosts, overhead: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                    <FileText size={14} /> خطوات التصنيع
                  </label>
                  <textarea
                    className="w-full p-2 border rounded text-sm h-20"
                    placeholder="1. اخلط المكونات A مع B...&#10;2. سخن الخليط إلى درجة..."
                    value={formulaInstructions}
                    onChange={(e) => setFormulaInstructions(e.target.value)}
                  />
                </div>

                {/* Totals */}
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 mb-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>تكلفة الخامات:</span>
                    <span>{calculateCosts().raw.toFixed(2)} ج.م</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>تكاليف أخرى:</span>
                    <span>{(formulaCosts.labor + formulaCosts.overhead).toFixed(2)} ج.م</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-purple-200">
                    <div className="text-purple-800 font-bold flex items-center gap-2">
                      <Calculator size={18} /> التكلفة التقديرية (للقطعة):
                    </div>
                    <div className="text-2xl font-bold text-purple-700">
                      {calculateCosts().total.toFixed(2)} ج.م
                    </div>
                  </div>
                </div>

                <button
                  onClick={saveFormula}
                  className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 shadow"
                >
                  حفظ التركيبة
                </button>
              </>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow border">
            <h3 className="font-bold text-lg mb-4">التركيبات المحفوظة</h3>
            <div className="space-y-3">
              {formulas.map((f) => {
                const prod = products.find((p) => p.id === f.productId);
                return (
                  <div
                    key={f.id}
                    className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      setSelectedProductForFormula(f.productId);
                      setFormulaItems(f.items);
                      setFormulaCosts({ labor: f.laborCost || 0, overhead: f.overheadCost || 0 });
                      setFormulaInstructions(f.instructions || '');
                    }}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-bold text-emerald-700">{prod?.name || 'منتج محذوف'}</h4>
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded">
                        {f.items.length} مكونات
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      التكلفة:{' '}
                      <span className="font-bold text-gray-800">
                        {f.estimatedCost.toFixed(2)} ج.م
                      </span>
                    </div>
                  </div>
                );
              })}
              {formulas.length === 0 && (
                <p className="text-gray-400 text-center">لا توجد تركيبات محفوظة</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- Production Queue Tab --- */}
      {activeSubTab === 'production' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white p-6 rounded-xl shadow border h-fit">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Beaker className="text-blue-600" /> أمر تشغيلة جديد (Batch)
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">المنتج</label>
                <select
                  className="w-full p-2 border rounded"
                  value={productionProduct}
                  onChange={(e) => setProductionProduct(e.target.value)}
                >
                  <option value="">-- اختر منتج للتصنيع --</option>
                  {formulas.map((f) => {
                    const p = products.find((prod) => prod.id === f.productId);
                    return (
                      <option key={f.id} value={f.productId}>
                        {p?.name}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الكمية المطلوبة</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded"
                  value={productionQty}
                  onChange={(e) => setProductionQty(Number(e.target.value))}
                  min={1}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">تاريخ انتهاء الصلاحية</label>
                <input
                  type="date"
                  className="w-full p-2 border rounded"
                  value={productionExpiry}
                  onChange={(e) => setProductionExpiry(e.target.value)}
                />
              </div>

              <div className="bg-blue-50 p-3 rounded text-sm text-blue-800">
                سيقوم النظام بإنشاء رقم تشغيلة (Batch ID) تلقائياً وتسجيل تاريخ الصلاحية.
              </div>

              <button
                onClick={handleProduction}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow"
              >
                بدء التصنيع
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl shadow border overflow-hidden">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-700">سجل عمليات التصنيع (Production Logs)</h3>
            </div>
            <table className="w-full text-right">
              <thead className="bg-gray-100 text-gray-600 text-sm">
                <tr>
                  <th className="p-3">رقم التشغيلة</th>
                  <th className="p-3">المنتج</th>
                  <th className="p-3">الكمية</th>
                  <th className="p-3">التكلفة</th>
                  <th className="p-3">ت. الانتهاء</th>
                  <th className="p-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs
                  .slice()
                  .reverse()
                  .map((log) => {
                    const prod = products.find((p) => p.id === log.productId);
                    return (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="p-3 text-sm font-mono text-blue-700">{log.batchNumber}</td>
                        <td className="p-3 font-medium text-sm">{prod?.name}</td>
                        <td className="p-3 font-bold">{log.quantityProduced}</td>
                        <td className="p-3 text-emerald-600 text-sm">{log.totalCost.toFixed(1)}</td>
                        <td className="p-3 text-sm">{log.expiryDate}</td>
                        <td className="p-3">
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                            مكتمل
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400">
                      لا توجد عمليات تصنيع سابقة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Manufacturing;
