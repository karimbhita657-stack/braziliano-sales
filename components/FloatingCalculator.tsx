import React, { useState } from 'react';
import { Calculator, X, Delete } from 'lucide-react';

const FloatingCalculator: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');

  const handleInput = (val: string) => {
    // Prevent multiple operators in a row
    if (
      ['+', '-', '*', '/', '.'].includes(val) &&
      ['+', '-', '*', '/', '.'].includes(input.slice(-1))
    ) {
      return;
    }
    setInput((prev) => prev + val);
  };

  const calculate = () => {
    try {
      // Using Function constructor for safe math evaluation
      // eslint-disable-next-line no-new-func
      const res = new Function('return ' + input)();
      setResult(res.toString());
    } catch (e) {
      setResult('Error');
    }
  };

  const clear = () => {
    setInput('');
    setResult('');
  };

  const backspace = () => {
    setInput((prev) => prev.slice(0, -1));
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-50 bg-slate-800 text-white p-4 rounded-full shadow-xl hover:bg-slate-700 transition-transform hover:scale-110 border border-slate-600 print:hidden"
        title="الآلة الحاسبة"
      >
        <Calculator size={24} />
      </button>
    );
  }

  const buttons = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'];

  return (
    <div className="fixed bottom-6 left-6 z-50 bg-slate-900 rounded-2xl shadow-2xl w-72 border border-slate-700 overflow-hidden print:hidden animate-in slide-in-from-bottom-4 fade-in duration-300">
      {/* Header */}
      <div className="bg-slate-950 p-3 flex justify-between items-center text-white border-b border-slate-800">
        <div className="flex items-center gap-2 font-bold text-sm">
          <Calculator size={16} className="text-emerald-500" /> الحاسبة السريعة
        </div>
        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
          <X size={18} />
        </button>
      </div>

      {/* Screen */}
      <div className="p-4 bg-slate-900">
        <div className="bg-slate-800 p-3 rounded-lg text-right border border-slate-700 mb-3">
          <div className="text-slate-400 text-xs h-5 overflow-hidden">{input || '0'}</div>
          <div className="text-emerald-400 text-2xl font-bold font-mono overflow-x-auto whitespace-nowrap scrollbar-hide py-1">
            {result || (input ? '' : '0')}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={clear}
            className="col-span-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 p-3 rounded-lg font-bold text-sm transition-colors"
          >
            C
          </button>
          <button
            onClick={backspace}
            className="col-span-2 bg-slate-800 text-slate-200 hover:bg-slate-700 p-3 rounded-lg flex items-center justify-center transition-colors"
          >
            <Delete size={18} />
          </button>

          {buttons.map((btn) => (
            <button
              key={btn}
              onClick={() => (btn === '=' ? calculate() : handleInput(btn))}
              className={`p-3 rounded-lg font-bold text-lg shadow-sm transition-colors ${
                btn === '='
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500 col-span-2'
                  : ['/', '*', '-', '+'].includes(btn)
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {btn === '*' ? '×' : btn === '/' ? '÷' : btn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FloatingCalculator;
