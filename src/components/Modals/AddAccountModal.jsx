import React, { useState, useEffect } from 'react';
import { X, Building2, PlusCircle, Loader2 } from 'lucide-react';

export const AddAccountModal = ({ isOpen, onClose, onAdd, defaultCurrency = '₹' }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('main');
  const [balance, setBalance] = useState('');
  const [last4, setLast4] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setType('main');
      setBalance('');
      setLast4('');
      setNotes('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    setLoading(true);
    await onAdd({
      account_name: name,
      account_type: type,
      balance: parseFloat(balance) || 0.00,
      currency: defaultCurrency,
      account_number_last4: last4 || null,
      notes,
    });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-white/10 p-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Add Bank Account / Wallet</h3>
              <p className="text-xs text-slate-400">Connect additional accounts or cards</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Account / Bank Name</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Account Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="main" className="bg-[#141829]">Primary Salary / Checking</option>
                <option value="savings" className="bg-[#141829]">Safety Savings Vault</option>
                <option value="cash" className="bg-[#141829]">Cash Wallet</option>
                <option value="credit_card" className="bg-[#141829]">Credit Card</option>
                <option value="investment" className="bg-[#141829]">Investment / Stocks</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Initial Balance ({defaultCurrency})</label>
              <input
                type="number"
                step="0.01"
                autoComplete="off"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-numbers text-white font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Last 4 Digits (Optional)</label>
            <input
              type="text"
              maxLength={4}
              autoComplete="off"
              value={last4}
              onChange={(e) => setLast4(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Notes</label>
            <input
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            <span>{loading ? 'Adding...' : 'Add Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
