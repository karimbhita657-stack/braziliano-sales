import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Expense, Category } from '../types';
import { Plus, Trash2, Receipt, Calendar } from 'lucide-react';

const Expenses: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ description: '', amount: '', category: '' });

  useEffect(() => {
    setExpenses(db.getExpenses());
    const cats = db.getCategories().filter((c) => c.type === 'expense');
    setCategories(cats);
    if (cats.length > 0) setForm((prev) => ({ ...prev, category: cats[0].name }));
  }, []);

  const handleAdd = () => {
    if (!form.description || !form.amount) {
      notify('error', 'الرجاء إدخال البيان والمبلغ');
      return;
    }
    const newExpense: Expense = {
      id: Date.now().toString(),
      description: form.description,
      amount: Number(form.amount),
      category: form.category || 'عام',
      date: new Date().toISOString(),
    };
    if (db.saveExpense(newExpense)) {
      setExpenses(db.getExpenses());
      setForm((prev) => ({ ...prev, description: '', amount: '' }));
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
      db.deleteExpense(id);
      setExpenses(db.getExpenses());
    }
  };

  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-white p-6 rounded-xl shadow border h-fit">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-red-600">
            <Plus size={20} /> تسجيل مصروف جديد
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">بيان المصروف</label>
              <input
                className="w-full border p-2 rounded"
                placeholder="مثال: فاتورة كهرباء"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">المبلغ</label>
              <input
                type="number"
                className="w-full border p-2 rounded"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">التصنيف</label>
              <select
                className="w-full border p-2 rounded"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.length > 0 ? (
                  categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))
                ) : (
                  <option value="عام">عام</option>
                )}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                يمكنك إضافة تصنيفات جديدة من صفحة الإعدادات
              </p>
            </div>
            <button
              onClick={handleAdd}
              className="w-full bg-red-600 text-white py-2 rounded font-bold hover:bg-red-700"
            >
              تسجيل المصروف
            </button>
          </div>
        </div>

        {/* List */}
        <div className="md:col-span-2 bg-white rounded-xl shadow border overflow-hidden flex flex-col">
          <div className="p-4 border-b flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-700 flex items-center gap-2">
              <Receipt size={20} /> سجل المصروفات
            </h3>
            <div className="bg-red-100 text-red-800 px-3 py-1 rounded-lg font-bold text-sm">
              الإجمالي: {totalExpenses.toLocaleString()} ج.م
            </div>
          </div>

          <div className="flex-1 overflow-auto max-h-[500px]">
            <table className="w-full text-right">
              <thead className="bg-gray-100 text-gray-600 text-sm sticky top-0">
                <tr>
                  <th className="p-3">البيان</th>
                  <th className="p-3">التصنيف</th>
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">المبلغ</th>
                  <th className="p-3">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {expenses
                  .slice()
                  .reverse()
                  .map((ex) => (
                    <tr key={ex.id} className="hover:bg-gray-50">
                      <td className="p-3 font-medium">{ex.description}</td>
                      <td className="p-3 text-sm text-gray-500">{ex.category}</td>
                      <td className="p-3 text-sm flex items-center gap-1 text-gray-500">
                        <Calendar size={14} /> {new Date(ex.date).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="p-3 font-bold text-red-600">{ex.amount.toLocaleString()}</td>
                      <td className="p-3">
                        <button
                          onClick={() => handleDelete(ex.id)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                {expenses.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      لا توجد مصروفات مسجلة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Expenses;
