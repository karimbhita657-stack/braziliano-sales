import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { SystemUser } from '../types';
import { User, Lock, Key, Shield } from 'lucide-react';

const Profile: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });

  useEffect(() => {
    setCurrentUser(db.getCurrentUser());
  }, []);

  const handleChangePassword = () => {
    if (!currentUser) return;

    if (!passwords.current || !passwords.new || !passwords.confirm) {
      notify('error', 'الرجاء ملء جميع الحقول');
      return;
    }

    if (passwords.new !== passwords.confirm) {
      notify('error', 'كلمة المرور الجديدة غير متطابقة');
      return;
    }

    // In a real app, you would hash and compare. Here we compare plain text mock.
    if (passwords.current !== currentUser.password) {
      notify('error', 'كلمة المرور الحالية غير صحيحة');
      return;
    }

    db.updateUserPassword(currentUser.id, passwords.new);
    notify('success', 'تم تحديث كلمة المرور بنجاح!');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  if (!currentUser) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <User className="text-emerald-600" /> الملف الشخصي
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Info Card */}
        <div className="bg-white p-8 rounded-xl shadow border border-gray-100 text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-slate-700 to-slate-900 rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto mb-4 shadow-lg">
            {currentUser.fullName.charAt(0)}
          </div>
          <h3 className="text-2xl font-bold text-gray-800">{currentUser.fullName}</h3>
          <p className="text-gray-500 mb-6">{currentUser.username}@</p>

          <div className="flex justify-center gap-4">
            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
              <Shield size={16} />{' '}
              {currentUser.role === 'admin'
                ? 'مسؤول نظام'
                : currentUser.role === 'manager'
                ? 'مدير'
                : 'كاشير'}
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white p-8 rounded-xl shadow border border-gray-100">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-gray-700">
            <Key className="text-orange-500" /> تغيير كلمة المرور
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600">
                كلمة المرور الحالية
              </label>
              <input
                type="password"
                className="w-full border p-2 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                value={passwords.current}
                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600">
                كلمة المرور الجديدة
              </label>
              <input
                type="password"
                className="w-full border p-2 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                value={passwords.new}
                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-600">
                تأكيد كلمة المرور الجديدة
              </label>
              <input
                type="password"
                className="w-full border p-2 rounded focus:ring-2 focus:ring-emerald-500 outline-none"
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              />
            </div>
            <button
              onClick={handleChangePassword}
              className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 shadow mt-2"
            >
              تحديث كلمة المرور
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
