import React, { useEffect, useState } from 'react';
import { db, notify } from '../services/dataService';
import type { Sale, Customer, AppSettings, Quotation } from '../types';
import {
  Printer,
  ArrowLeft,
  Building2,
  MapPin,
  Share2,
  AlertTriangle,
  RefreshCw,
  X,
} from 'lucide-react';

const InvoiceViewer: React.FC = () => {
  const [data, setData] = useState<Sale | Quotation | null>(null);
  const [type, setType] = useState<'sale' | 'quote'>('sale');
  const [customer, setCustomer] = useState<Customer | undefined>(undefined);
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const [currentHash, setCurrentHash] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => setCurrentHash(window.location.hash);
    const onStorageChange = (e: StorageEvent) => {
      if (e.key === 'pos_sales' || e.key === 'pos_quotations') {
        setCurrentHash(window.location.hash + ' ' + Date.now());
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorageChange);

    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    setData(null);

    let attempts = 0;
    const maxAttempts = 40;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const fetchData = () => {
      const hash = window.location.hash;
      const hashWithoutQuery = hash.split('?')[0].replace(/\/$/, '').trim();
      const parts = hashWithoutQuery.replace(/^#/, '').split('/').filter(Boolean);
      const idSegment = parts[parts.length - 1]?.trim();

      if (idSegment && idSegment !== 'invoice') {
        let foundData: Sale | Quotation | undefined;
        let foundType: 'sale' | 'quote' = 'sale';

        if (idSegment.startsWith('quote_')) {
          const id = idSegment.replace('quote_', '');
          foundData = db.getQuotationById(id);
          foundType = 'quote';
        } else {
          foundData = db.getSaleById(idSegment);
          if (!foundData) {
            try {
              const raw = localStorage.getItem('pos_sales');
              if (raw) {
                const allSales = JSON.parse(raw) as Sale[];
                foundData = allSales.find((s) => s.id === idSegment);
              }
            } catch (e) {
              console.error(e);
            }
          }
          foundType = 'sale';
        }

        if (foundData) {
          setData(foundData);
          setType(foundType);
          if (foundData.customerId) {
            setCustomer(db.getCustomerById(foundData.customerId));
          }
          setLoading(false);
          setError('');
        } else {
          attempts++;
          if (attempts < maxAttempts) {
            timeoutId = setTimeout(fetchData, 500);
          } else {
            console.error('Document not found for ID:', idSegment);
            setError(
              `لم يتم العثور على الفاتورة رقم ${idSegment}. قد يكون هناك تأخير في الحفظ أو أن ذاكرة المتصفح ممتلئة.`,
            );
            setLoading(false);
          }
        }
      } else {
        setError('رقم الفاتورة مفقود في الرابط.');
        setLoading(false);
      }
    };

    fetchData();
    setSettings(db.getSettings());

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [currentHash]);

  const tafqeet = (amount: number): string => {
    const val = Math.floor(amount);
    return `فقط ${val} جنيه مصري لا غير`;
  };

  const handlePrint = () => window.print();
  const handleReload = () => window.location.reload();

  const handleClose = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.close();
    }
  };

  const handleWhatsApp = () => {
    if (!customer?.phone && !settings.storePhone) {
      notify('error', 'لا يوجد رقم هاتف للعميل');
      return;
    }
    const phone = customer?.phone || '';
    if (!data) return;

    const text = encodeURIComponent(
      `مرحباً ${customer?.name || 'عزيزي العميل'}،
إليك تفاصيل ${type === 'quote' ? 'عرض السعر' : 'الفاتورة'} من ${settings.storeName}:
رقم المستند: ${data.id.slice(-6)}
التاريخ: ${new Date(data.date).toLocaleDateString('ar-EG')}
الإجمالي: ${data.netTotal.toLocaleString()} ج.م

شكراً لتعاملك معنا!`,
    );
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 text-center">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-red-100">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">عذراً، حدث خطأ</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-3 flex-col">
            <button
              onClick={handleReload}
              className="w-full bg-emerald-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw size={20} /> إعادة تحميل الصفحة
            </button>
            <button
              onClick={handleClose}
              className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-300 transition-colors"
            >
              إغلاق النافذة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !data)
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-bold">جاري تحميل الوثيقة...</p>
        </div>
      </div>
    );

  const qrData = encodeURIComponent(
    `${type === 'quote' ? 'Quote' : 'Invoice'}:${data.id}|Date:${data.date}|Total:${data.netTotal}`,
  );
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${qrData}`;
  const isThermal = settings.printerType === '80mm';

  return (
    <div
      className={`bg-gray-100 min-h-screen p-8 print:p-0 print:bg-white ${
        isThermal ? 'print:w-[80mm] print:overflow-hidden' : ''
      }`}
    >
      <div className="max-w-[210mm] mx-auto mb-6 flex justify-between items-center print:hidden">
        <div className="flex gap-2">
          <button
            onClick={handleClose}
            className="bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-200 flex items-center gap-2 shadow-sm transition-colors"
          >
            <X size={20} /> إغلاق
          </button>
          <button
            onClick={() => window.history.back()}
            className="bg-white text-gray-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-colors border"
          >
            <ArrowLeft size={20} /> عودة
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleWhatsApp}
            className="bg-green-500 text-white px-4 py-2 rounded-lg shadow hover:bg-green-600 flex items-center gap-2 font-bold transition-colors"
          >
            <Share2 size={20} /> واتساب
          </button>
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 flex items-center gap-2 font-bold transition-colors"
          >
            <Printer size={20} /> طباعة
          </button>
        </div>
      </div>

      <div
        className={`mx-auto bg-white shadow-2xl print:shadow-none min-h-[297mm] p-10 relative text-gray-800 print:w-full ${
          isThermal ? 'max-w-[80mm] p-2 min-h-0' : 'max-w-[210mm]'
        }`}
      >
        <header
          className={`flex ${
            isThermal ? 'flex-col text-center' : 'justify-between items-start'
          } border-b-2 border-emerald-600 pb-6 mb-8`}
        >
          <div className={`flex ${isThermal ? 'flex-col items-center' : 'gap-4'}`}>
            {settings.logoUrl && (
              <img src={settings.logoUrl} alt="Logo" className="h-24 w-24 object-contain mb-2" />
            )}
            <div className="space-y-1">
              <h1 className={`${isThermal ? 'text-xl' : 'text-3xl'} font-bold text-emerald-800`}>
                {settings.storeName}
              </h1>
              <p className="text-sm font-semibold text-gray-600 flex items-center gap-1 justify-center">
                <MapPin size={12} /> {settings.storeAddress}
              </p>
              <div className="text-sm text-gray-500 mt-2 space-y-0.5">
                <p>{settings.storePhone}</p>
                {settings.taxNumber && <p>الرقم الضريبي: {settings.taxNumber}</p>}
              </div>
            </div>
          </div>

          {!isThermal && (
            <div className="text-left w-1/3">
              <h2 className="text-4xl font-black text-gray-200 uppercase tracking-widest absolute top-10 right-10 z-0 select-none">
                {type === 'quote' ? 'QUOTATION' : 'INVOICE'}
              </h2>
              <div className="relative z-10 bg-white/90 p-2 rounded">
                <div className="flex justify-between border-b pb-1 mb-1">
                  <span className="font-bold text-gray-600">
                    {type === 'quote' ? 'رقم العرض:' : 'رقم الفاتورة:'}
                  </span>
                  <span className="font-mono font-bold text-lg">#{data.id.slice(-6)}</span>
                </div>
                <div className="flex justify-between border-b pb-1 mb-1">
                  <span className="font-bold text-gray-600">التاريخ:</span>
                  <span>{new Date(data.date).toLocaleDateString('en-GB')}</span>
                </div>
              </div>
            </div>
          )}
        </header>

        {isThermal && (
          <div className="text-center mb-4 border-b pb-2">
            <h2 className="font-bold text-lg">
              {type === 'quote' ? 'عرض سعر' : 'فاتورة ضريبية مبسطة'}
            </h2>
            <p className="font-mono">#{data.id.slice(-6)}</p>
            <p className="text-xs text-gray-500">{new Date(data.date).toLocaleString('ar-EG')}</p>
          </div>
        )}

        <div
          className={`flex justify-between mb-8 gap-8 ${isThermal ? 'flex-col gap-2 mb-4' : ''}`}
        >
          <div
            className={`flex-1 border p-4 rounded-lg bg-gray-50 ${
              isThermal ? 'p-2 border-dashed' : ''
            }`}
          >
            <h3 className="text-emerald-700 font-bold mb-2 flex items-center gap-2 text-sm">
              <Building2 size={16} /> {type === 'quote' ? 'إلى العميل:' : 'العميل:'}
            </h3>
            {customer ? (
              <div className="text-sm space-y-1">
                <p className="font-bold text-gray-800">{customer.name}</p>
                {customer.phone && <p className="text-gray-600">{customer.phone}</p>}
              </div>
            ) : (
              <p className="text-gray-500 italic text-sm">عميل نقدي</p>
            )}
          </div>

          {!isThermal && (
            <div className="flex-1 border p-4 rounded-lg bg-gray-50">
              <h3 className="text-emerald-700 font-bold mb-2">بيانات الفاتورة:</h3>
              <div className="text-sm space-y-1">
                {type === 'sale' && (
                  <div className="flex justify-between">
                    <span>طريقة الدفع:</span>{' '}
                    <span className="font-bold">{(data as Sale).paymentMethod}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>المحرر:</span> <span>{data.employeeId}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <table className="w-full mb-8 border-collapse text-sm">
          <thead
            className={`${isThermal ? 'border-y border-dashed' : 'bg-emerald-600 text-white'}`}
          >
            <tr>
              {!isThermal && <th className="py-2 px-2 text-right w-10">#</th>}
              <th className="py-2 px-2 text-right">الصنف</th>
              <th className="py-2 px-2 text-center w-12">الكمية</th>
              <th className="py-2 px-2 text-center w-20">السعر</th>
              <th className="py-2 px-2 text-left w-20">الإجمالي</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 border-b border-gray-200">
            {data.items.map((item, idx) => (
              <tr key={idx} className={isThermal ? '' : 'even:bg-gray-50'}>
                {!isThermal && <td className="py-2 px-2 text-gray-500 text-center">{idx + 1}</td>}
                <td className="py-2 px-2">
                  <span className="font-bold text-gray-800 block">{item.name}</span>
                </td>
                <td className="py-2 px-2 text-center font-mono">{item.quantity}</td>
                <td className="py-2 px-2 text-center font-mono text-gray-600">{item.sellPrice}</td>
                <td className="py-2 px-2 text-left font-bold font-mono">
                  {(item.sellPrice * item.quantity).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={`flex ${isThermal ? 'flex-col' : 'justify-between items-start'} mt-8`}>
          {!isThermal && (
            <div className="w-1/2 space-y-4">
              <div className="bg-gray-100 p-3 rounded text-sm text-gray-600 border border-gray-200 inline-block w-full">
                <span className="font-bold block mb-1">المبلغ بالحروف:</span>
                {tafqeet(data.netTotal)}
              </div>
              {data.notes && (
                <div className="border p-3 rounded text-sm bg-yellow-50 border-yellow-100">
                  <span className="font-bold text-yellow-800 block mb-1">ملاحظات:</span>
                  <p className="text-gray-700 whitespace-pre-wrap">{data.notes}</p>
                </div>
              )}
            </div>
          )}

          <div className={`${isThermal ? 'w-full' : 'w-1/3'}`}>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>المجموع:</span>
                <span className="font-mono">{data.total.toLocaleString()}</span>
              </div>
              {data.discount > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>خصم:</span>
                  <span className="font-mono text-red-500">-{data.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>الضريبة ({settings.taxRate}%):</span>
                <span className="font-mono">{data.tax.toLocaleString()}</span>
              </div>
              <div className="border-t-2 border-black pt-2 mt-2">
                <div className="flex justify-between text-xl font-bold text-black">
                  <span>الإجمالي:</span>
                  <span>{data.netTotal.toLocaleString()} ج.م</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-8">
          <img
            src={qrUrl}
            alt="QR Code"
            className={`${isThermal ? 'w-32 h-32' : 'w-24 h-24'} border p-1`}
          />
        </div>

        <div
          className={`mt-8 border-t pt-4 text-center text-xs text-gray-500 ${
            isThermal ? 'mb-8' : ''
          }`}
        >
          <p>{settings.invoiceFooter}</p>
          {isThermal && <p className="mt-2 font-bold">شكراً لزيارتكم!</p>}
          {!isThermal && (
            <div className="grid grid-cols-3 gap-4 mt-2">
              <div>{settings.storePhone}</div>
              <div>contact@system.com</div>
              <div>www.website.com</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoiceViewer;
