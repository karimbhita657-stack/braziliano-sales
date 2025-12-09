import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Employee, Attendance, Payroll } from '../types';
import { Users, Clock, CreditCard, Calendar, CheckCircle, Save } from 'lucide-react';

const HR: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'payroll'>('attendance');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceList, setAttendanceList] = useState<Attendance[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);

  // Payroll Form
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setEmployees(db.getEmployees());
    setAttendanceList(db.getAttendance());
    setPayrolls(db.getPayrolls());
  };

  const handleCheckIn = (empId: string) => {
    if (db.checkInEmployee(empId)) {
      refreshData();
    } else {
      notify('info', 'الموظف مسجل حضور بالفعل اليوم');
    }
  };

  const handleCheckOut = (empId: string) => {
    if (db.checkOutEmployee(empId)) {
      refreshData();
    } else {
      notify('info', 'لم يتم تسجيل حضور للموظف اليوم أو تم الانصراف بالفعل');
    }
  };

  const handleGeneratePayroll = () => {
    if (confirm(`هل أنت متأكد من إنشاء مسيرات الرواتب لشهر ${selectedMonth}؟`)) {
      employees.forEach((emp) => {
        db.generatePayroll(emp.id, selectedMonth);
      });
      refreshData();
      notify('success', 'تم إنشاء المسيرات بنجاح');
    }
  };

  const handlePay = (id: string) => {
    if (confirm('هل تريد تأكيد صرف الراتب؟ سيتم تسجيله كمصروف.')) {
      db.paySalary(id);
      refreshData();
    }
  };

  // Helper to get today's status
  const getTodayStatus = (empId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const record = attendanceList.find((a) => a.employeeId === empId && a.date === today);
    if (!record) return { label: 'غائب / لم يحضر', color: 'bg-gray-100 text-gray-500' };
    if (record.checkOut) return { label: 'انصرف', color: 'bg-green-100 text-green-700' };
    return { label: 'حاضر الآن', color: 'bg-blue-100 text-blue-700 animate-pulse' };
  };

  return (
    <div className="space-y-6">
      <div className="flex bg-white p-1 rounded-xl shadow-sm border w-fit">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'attendance'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <Clock size={18} /> الحضور والانصراف
          </div>
        </button>
        <button
          onClick={() => setActiveTab('payroll')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'payroll'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <CreditCard size={18} /> الرواتب والمسيرات
          </div>
        </button>
      </div>

      {activeTab === 'attendance' && (
        <div className="bg-white rounded-xl shadow border overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h3 className="font-bold text-gray-700">
              سجل الحضور اليومي ({new Date().toLocaleDateString('ar-EG')})
            </h3>
          </div>
          <table className="w-full text-right">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">الموظف</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">وقت الحضور</th>
                <th className="p-4">وقت الانصراف</th>
                <th className="p-4">تسجيل حركة</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {employees.map((emp) => {
                const status = getTodayStatus(emp.id);
                const record = attendanceList.find(
                  (a) =>
                    a.employeeId === emp.id && a.date === new Date().toISOString().split('T')[0],
                );
                return (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold">{emp.name}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded text-xs font-bold ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600 font-mono">
                      {record?.checkIn ? new Date(record.checkIn).toLocaleTimeString('ar-EG') : '-'}
                    </td>
                    <td className="p-4 text-gray-600 font-mono">
                      {record?.checkOut
                        ? new Date(record.checkOut).toLocaleTimeString('ar-EG')
                        : '-'}
                    </td>
                    <td className="p-4 flex gap-2">
                      {!record && (
                        <button
                          onClick={() => handleCheckIn(emp.id)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          تسجيل دخول
                        </button>
                      )}
                      {record && !record.checkOut && (
                        <button
                          onClick={() => handleCheckOut(emp.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                        >
                          تسجيل خروج
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'payroll' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow border flex justify-between items-center">
            <div className="flex items-center gap-4">
              <label className="font-bold text-gray-700">شهر الراتب:</label>
              <input
                type="month"
                className="border p-2 rounded font-mono"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>
            <button
              onClick={handleGeneratePayroll}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2"
            >
              <Save size={18} /> إنشاء مسيرات الرواتب
            </button>
          </div>

          <div className="bg-white rounded-xl shadow border overflow-hidden">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-3">الشهر</th>
                  <th className="p-3">الموظف</th>
                  <th className="p-3">الراتب الأساسي</th>
                  <th className="p-3">العمولات</th>
                  <th className="p-3">الصافي المستحق</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payrolls
                  .filter((p) => p.month === selectedMonth)
                  .map((pay) => {
                    const emp = employees.find((e) => e.id === pay.employeeId);
                    return (
                      <tr key={pay.id} className="hover:bg-gray-50">
                        <td className="p-3 font-mono">{pay.month}</td>
                        <td className="p-3 font-bold">{emp?.name}</td>
                        <td className="p-3">{pay.baseSalary.toLocaleString()}</td>
                        <td className="p-3 text-green-600">+{pay.totalCommissions.toFixed(2)}</td>
                        <td className="p-3 font-bold text-lg text-indigo-700">
                          {pay.netSalary.toLocaleString()} ج.م
                        </td>
                        <td className="p-3">
                          {pay.status === 'paid' ? (
                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs flex items-center gap-1 w-fit">
                              <CheckCircle size={12} /> مدفوع
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">
                              معلق
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          {pay.status !== 'paid' && (
                            <button
                              onClick={() => handlePay(pay.id)}
                              className="bg-emerald-600 text-white px-3 py-1 rounded hover:bg-emerald-700"
                            >
                              صرف الراتب
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                {payrolls.filter((p) => p.month === selectedMonth).length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      لم يتم إنشاء مسيرات لهذا الشهر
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

export default HR;
