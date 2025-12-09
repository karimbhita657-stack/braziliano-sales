import React, { useState } from 'react';
import { db, notify } from '../services/dataService';
import { Lock, User } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (db.login(username, password)) {
      notify('success', 'تم تسجيل الدخول بنجاح');
      onLogin();
    } else {
      notify('error', 'اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
            <Lock size={40} className="text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">تسجيل الدخول</h1>
          <p className="text-gray-500 mt-2">نظام برازليانو سيلز</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">اسم المستخدم</label>
            <div className="relative">
              <User className="absolute right-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                className="w-full pr-10 pl-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all hover:border-emerald-300"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور</label>
            <div className="relative">
              <Lock className="absolute right-3 top-3 text-gray-400" size={20} />
              <input
                type="password"
                className="w-full pr-10 pl-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all hover:border-emerald-300"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 shadow-lg transition-transform active:scale-95"
          >
            دخول للنظام
          </button>

          <div className="text-center text-xs text-gray-400 space-y-1 pt-4 border-t">
            <p>الافتراضي: admin / 123</p>
            <p className="font-bold">حقوق الملكية الفكرية محفوظة للدكتور كريم محمود</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
