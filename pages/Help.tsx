import React, { useState } from 'react';
import {
  HelpCircle,
  FileText,
  Video,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Keyboard,
} from 'lucide-react';

const Help: React.FC = () => {
  const [openItem, setOpenItem] = useState<string | null>(null);

  const faqs = [
    {
      id: '1',
      question: 'كيف يمكنني فتح وردية جديدة؟',
      answer:
        'لفتح وردية، انتقل إلى صفحة "إدارة الورديات" من القائمة الجانبية. أدخل المبلغ المتوفر في الدرج (رصيد الافتتاح) ثم اضغط على "فتح وردية جديدة". لا يمكنك إجراء عمليات بيع بدون وردية مفتوحة.',
    },
    {
      id: '2',
      question: 'كيف أضيف منتج جديد للمخزون؟',
      answer:
        'اذهب إلى صفحة "المخزون والمنتجات"، اضغط على زر "إضافة منتج جديد". قم بملء البيانات (الاسم، السعر، الباركود) ثم اضغط حفظ. يمكنك أيضاً استيراد المنتجات من ملف Excel/CSV.',
    },
    {
      id: '3',
      question: 'كيف تعمل نقاط الولاء؟',
      answer:
        'يتم احتساب نقطة واحدة لكل 10 جنيهات ينفقها العميل المسجل. يمكنك رؤية رصيد نقاط العميل عند اختياره في شاشة الكاشير.',
    },
    {
      id: '4',
      question: 'كيف يمكنني عمل مرتجع لفاتورة؟',
      answer:
        'من صفحة "التقارير"، ابحث عن الفاتورة في الجدول واضغط على أيقونة الاسترجاع (السهم الدائري الأحمر). سيتم إعادة البضاعة للمخزون وخصم المبلغ من المبيعات.',
    },
    {
      id: '5',
      question: 'هل يمكنني البيع بالآجل (الدين)؟',
      answer:
        'نعم، في شاشة الكاشير، اختر العميل أولاً، ثم اختر طريقة الدفع "آجل". سيتم تسجيل المبلغ كمديونية على العميل ويمكن سداده لاحقاً من صفحة "الأقساط والديون".',
    },
  ];

  const toggleItem = (id: string) => {
    if (openItem === id) setOpenItem(null);
    else setOpenItem(id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center py-8">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center justify-center gap-3">
          <HelpCircle className="text-emerald-600" size={32} /> مركز المساعدة والدعم
        </h2>
        <p className="text-gray-500 mt-2">دليلك الشامل لاستخدام نظام المتكامل للمبيعات</p>
      </div>

      {/* Quick Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow border border-gray-100 text-center hover:shadow-lg transition-shadow">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
            <FileText size={32} />
          </div>
          <h3 className="font-bold text-lg mb-2">دليل المستخدم</h3>
          <p className="text-sm text-gray-500">شرح مكتوب لكافة خصائص النظام خطوة بخطوة.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-100 text-center hover:shadow-lg transition-shadow">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
            <Video size={32} />
          </div>
          <h3 className="font-bold text-lg mb-2">شروحات فيديو</h3>
          <p className="text-sm text-gray-500">دروس مرئية قصيرة لتعلم النظام بسرعة.</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow border border-gray-100 text-center hover:shadow-lg transition-shadow">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
            <MessageCircle size={32} />
          </div>
          <h3 className="font-bold text-lg mb-2">الدعم الفني</h3>
          <p className="text-sm text-gray-500">تواصل معنا لحل المشكلات التقنية.</p>
        </div>
      </div>

      {/* Shortcuts Section */}
      <div className="bg-white rounded-xl shadow border overflow-hidden p-6">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Keyboard className="text-gray-600" /> اختصارات لوحة المفاتيح
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg border text-center">
            <div className="font-bold text-gray-800 text-lg mb-1">F1</div>
            <div className="text-xs text-gray-500">نقطة البيع (الكاشير)</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border text-center">
            <div className="font-bold text-gray-800 text-lg mb-1">F2</div>
            <div className="text-xs text-gray-500">المخزون والمنتجات</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border text-center">
            <div className="font-bold text-gray-800 text-lg mb-1">F3</div>
            <div className="text-xs text-gray-500">لوحة التحكم</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border text-center">
            <div className="font-bold text-gray-800 text-lg mb-1">F4</div>
            <div className="text-xs text-gray-500">إنشاء فاتورة B2B</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border text-center col-span-2 md:col-span-1">
            <div className="font-bold text-gray-800 text-lg mb-1">Ctrl + K</div>
            <div className="text-xs text-gray-500">البحث الشامل</div>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h3 className="font-bold text-gray-700">الأسئلة الشائعة (FAQ)</h3>
        </div>
        <div className="divide-y">
          {faqs.map((faq) => (
            <div key={faq.id} className="bg-white">
              <button
                onClick={() => toggleItem(faq.id)}
                className="w-full text-right p-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
              >
                <span className="font-bold text-gray-800">{faq.question}</span>
                {openItem === faq.id ? (
                  <ChevronUp size={20} className="text-gray-400" />
                ) : (
                  <ChevronDown size={20} className="text-gray-400" />
                )}
              </button>
              {openItem === faq.id && (
                <div className="p-4 bg-gray-50 text-gray-600 text-sm border-t animate-in slide-in-from-top-2">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Help;
