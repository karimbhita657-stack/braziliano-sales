import React, { useState, useEffect } from 'react';
import { db, notify } from '../services/dataService';
import type { Task, Employee, SystemUser } from '../types';
import { ClipboardList, Plus, Trash2, CheckCircle, Circle, User } from 'lucide-react';

const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentUser, setCurrentUser] = useState<SystemUser | null>(null);

  const [newTask, setNewTask] = useState<{
    title: string;
    assignedTo: string;
    priority: Task['priority'];
    dueDate: string;
  }>({ title: '', assignedTo: '', priority: 'medium', dueDate: '' });

  useEffect(() => {
    refreshData();
    setCurrentUser(db.getCurrentUser());
  }, []);

  const refreshData = () => {
    setTasks(db.getTasks());
    setEmployees(db.getEmployees());
  };

  const handleAddTask = () => {
    if (!newTask.title || !newTask.assignedTo) {
      notify('error', 'الرجاء إدخال العنوان والموظف');
      return;
    }

    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      assignedTo: newTask.assignedTo,
      assignedBy: currentUser?.id || 'system',
      dueDate: newTask.dueDate || new Date().toISOString().split('T')[0],
      isCompleted: false,
      priority: newTask.priority,
    };

    if (db.saveTask(task)) {
      setNewTask({ title: '', assignedTo: '', priority: 'medium', dueDate: '' });
      refreshData();
    }
  };

  const toggleComplete = (task: Task) => {
    db.saveTask({ ...task, isCompleted: !task.isCompleted });
    refreshData();
  };

  const handleDelete = (id: string) => {
    if (confirm('حذف المهمة؟')) {
      db.deleteTask(id);
      refreshData();
    }
  };

  const getPriorityColor = (p: string) => {
    if (p === 'high') return 'bg-red-100 text-red-700 border-red-200';
    if (p === 'medium') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Task Form */}
      <div className="bg-white p-6 rounded-xl shadow border h-fit">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Plus size={20} className="text-blue-600" /> إضافة مهمة جديدة
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">عنوان المهمة</label>
            <input
              className="w-full border p-2 rounded"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="مثال: جرد المخزن..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">إسناد إلى</label>
            <select
              className="w-full border p-2 rounded"
              value={newTask.assignedTo}
              onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
            >
              <option value="">-- اختر موظف --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium mb-1">الأولوية</label>
              <select
                className="w-full border p-2 rounded"
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              >
                <option value="low">منخفضة</option>
                <option value="medium">متوسطة</option>
                <option value="high">عالية</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">تاريخ الاستحقاق</label>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              />
            </div>
          </div>
          <button
            onClick={handleAddTask}
            className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700"
          >
            حفظ المهمة
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="lg:col-span-2 space-y-4">
        <h3 className="font-bold text-xl text-gray-800 flex items-center gap-2">
          <ClipboardList className="text-emerald-600" /> قائمة المهام النشطة
        </h3>

        <div className="bg-white rounded-xl shadow overflow-hidden border">
          {tasks.length === 0 ? (
            <div className="p-8 text-center text-gray-400">لا توجد مهام مسجلة</div>
          ) : (
            <div className="divide-y">
              {tasks
                .sort((a, b) => Number(a.isCompleted) - Number(b.isCompleted))
                .map((task) => {
                  const emp = employees.find((e) => e.id === task.assignedTo);
                  return (
                    <div
                      key={task.id}
                      className={`p-4 flex items-center justify-between hover:bg-gray-50 transition-colors ${
                        task.isCompleted ? 'bg-gray-50 opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleComplete(task)}
                          className={`mt-1 ${
                            task.isCompleted
                              ? 'text-green-600'
                              : 'text-gray-300 hover:text-green-500'
                          }`}
                        >
                          {task.isCompleted ? <CheckCircle size={24} /> : <Circle size={24} />}
                        </button>
                        <div>
                          <div
                            className={`font-bold text-lg ${
                              task.isCompleted ? 'line-through text-gray-500' : 'text-gray-800'
                            }`}
                          >
                            {task.title}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                            <span className="flex items-center gap-1">
                              <User size={14} /> {emp?.name || 'غير معروف'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-xs border ${getPriorityColor(
                                task.priority,
                              )}`}
                            >
                              {task.priority === 'high'
                                ? 'عالية'
                                : task.priority === 'medium'
                                ? 'متوسطة'
                                : 'منخفضة'}
                            </span>
                            <span>مستحق: {task.dueDate || 'غير محدد'}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="text-gray-400 hover:text-red-500 p-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tasks;
