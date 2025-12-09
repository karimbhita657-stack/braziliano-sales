import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { SystemUser } from '../types';
import { User, ShieldCheck, Trash2, Plus, Key } from 'lucide-react';

const Users: React.FC = () => {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [form, setForm] = useState<{
    username: string;
    fullName: string;
    role: SystemUser['role'];
    password: string;
  }>({ username: '', fullName: '', role: 'cashier', password: '' });
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    setUsers(db.getUsers());
  }, []);

  const calculateStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length > 5) strength++;
    if (pwd.length > 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    setPasswordStrength(strength);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setForm({ ...form, password: val });
    calculateStrength(val);
  };

  const handleAdd = () => {
    if (!form.username || !form.fullName || !form.password) {
      notify('error', 'الرجاء تعبئة جميع الحقول');
      return;
    }
    const newUser: SystemUser = {
      id: Date.now().toString(),
      username: form.username,
      fullName: form.fullName,
      role: form.role,
      password: form.password, // In real app, hash this!
    };

    // Optimistic Update
    const updated = [...users, newUser];
    setUsers(updated);
    db.saveUsers(updated);

    setForm({ username: '', fullName: '', role: 'cashier', password: '' });
    setPasswordStrength(0);
    notify('success', 'تم إضافة المستخدم بنجاح');
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع.')) {
      const result = db.deleteUser(id);
      if (result.success) {
        // Force refresh from DB to ensure sync
        setUsers(db.getUsers());
        notify('success', result.message);
      } else {
        notify('error', result.message);
      }
    }
  };

  const getStrengthColor = () => {
    if (passwordStrength < 2) return 'bg-red-500';
    if (passwordStrength < 4) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Form */}
      <div className="bg-white p-6 rounded-xl shadow border h-fit">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-blue-600">
          <Plus size={20} /> إضافة مستخدم جديد
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">اسم المستخدم (للدخول)</label>
            <input
              className="w-full border p-2 rounded"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              autoComplete="off"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">الاسم الكامل</label>
            <input
              className="w-full border p-2 rounded"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">كلمة المرور</label>
            <input
              type="password"
              className="w-full border p-2 rounded"
              value={form.password}
              onChange={handlePasswordChange}
              autoComplete="new-password"
            />
            {form.password && (
              <div className="mt-2 h-1 w-full bg-gray-200 rounded overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                  style={{ width: `${(passwordStrength / 5) * 100}%` }}
                ></div>
              </div>
            )}
            <p className="text-[10px] text-gray-400 mt-1">
              {passwordStrength < 2
                ? 'كلمة مرور ضعيفة'
                : passwordStrength < 4
                ? 'متوسطة'
                : 'قوية جداً'}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">الصلاحية</label>
            <select
              className="w-full border p-2 rounded"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="cashier">كاشير (بيع فقط)</option>
              <option value="manager">مدير (تقارير + تعديل)</option>
              <option value="admin">مسؤول نظام (كامل الصلاحيات)</option>
            </select>
          </div>
          <button
            onClick={handleAdd}
            className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700"
          >
            إضافة المستخدم
          </button>
        </div>
      </div>

      {/* List */}
      <div className="md:col-span-2 bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h3 className="font-bold text-gray-700">المستخدمين المسجلين</h3>
        </div>
        <table className="w-full text-right">
          <thead className="bg-gray-100 text-gray-600 text-sm">
            <tr>
              <th className="p-3">الاسم الكامل</th>
              <th className="p-3">اسم المستخدم</th>
              <th className="p-3">الصلاحية</th>
              <th className="p-3">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-3 font-medium flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                    <User size={16} />
                  </div>
                  {user.fullName}
                </td>
                <td className="p-3 text-gray-600 font-mono">{user.username}</td>
                <td className="p-3">
                  {user.role === 'admin' && (
                    <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-bold">
                      مسؤول نظام
                    </span>
                  )}
                  {user.role === 'manager' && (
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">
                      مدير
                    </span>
                  )}
                  {user.role === 'cashier' && (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">
                      كاشير
                    </span>
                  )}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="text-red-500 hover:bg-red-50 p-1 rounded"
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
    </div>
  );
};

export default Users;
