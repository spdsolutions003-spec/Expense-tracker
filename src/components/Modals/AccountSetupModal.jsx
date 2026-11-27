import React, { useState, useEffect } from 'react';
import { Building2, ArrowRight } from 'lucide-react';

export const AccountSetupModal = ({ isOpen, onSetup, defaultCurrency = '₹' }) => {
  const [mainName, setMainName] = useState('');
  const [mainBalance, setMainBalance] = useState('');
  const [mainLast4, setMainLast4] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMainName('');
      setMainBalance('');
      setMainLast4('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mainName) return;

    setLoading(true);
    await onSetup({
      mainAccount: {
        name: mainName.trim(),
        balance: parseFloat(mainBalance) || 0.00,
        last4: mainLast4.trim() || null,
        currency: defaultCurrency,
      },
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-indigo-500/40 p-6 shadow-2xl animate-in zoom-in-95 my-6">
        
        {/* Header */}
        <div className="text-center pb-5 border-b border-white/10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/20">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-black text-white tracking-tight">Set Up Your Bank Account</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Connect your primary bank account to start crediting income, recording expenses, and splitting bills!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5" autoComplete="off">
          {/* Bank Account Details */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Bank / Account Name
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={mainName}
              onChange={(e) => setMainName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Starting Balance ({defaultCurrency})
              </label>
              <input
                type="number"
                step="0.01"
                autoComplete="off"
                value={mainBalance}
                onChange={(e) => setMainBalance(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-numbers text-white font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Last 4 Digits (Optional)
              </label>
              <input
                type="text"
                maxLength={4}
                autoComplete="off"
                value={mainLast4}
                onChange={(e) => setMainLast4(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-500 hover:from-indigo-500 hover:to-emerald-400 text-white font-extrabold text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Creating Account...' : 'Launch My Expense Calculator'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};