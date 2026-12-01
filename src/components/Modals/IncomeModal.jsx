import React, { useState, useEffect } from 'react';
import { X, ArrowDownRight, PlusCircle, AlertCircle, Loader2 } from 'lucide-react';
import { getTodayDate } from '../../utils/date';

export const IncomeModal = ({ isOpen, onClose, onAdd, onOpenAddAccount, accounts = [], categories = [] }) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Reset inputs when opened so previous data is never shown
  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setTitle('');
      setNotes('');
      setTags('');
      setDate(getTodayDate());
      setCategoryId('');
      setErrorMsg('');
      if (accounts && accounts.length > 0) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts]);

  if (!isOpen) return null;

  const incomeCategories = categories.filter((c) => c.type === 'income');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!amount || !title) return;

    const targetAccount = accountId || accounts[0]?.id;
    if (!targetAccount) {
      setErrorMsg('Please add a bank account first!');
      return;
    }

    setLoading(true);
    try {
      await onAdd({
        account_id: targetAccount,
        category_id: categoryId || null,
        amount: parseFloat(amount),
        title,
        notes,
        tags,
        date,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-white/10 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 my-4">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ArrowDownRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Add Credit (Income)</h3>
              <p className="text-xs text-slate-400">Monthly salary, freelance, or additional money</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning if no accounts exist */}
        {accounts.length === 0 && (
          <div className="mt-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-300">No Bank Accounts Found</p>
              <p className="text-[11px] text-slate-300 mt-0.5">You need at least one account to deposit into.</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenAddAccount) onOpenAddAccount();
                }}
                className="mt-2 text-xs font-bold text-amber-400 hover:text-amber-300 underline flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Create Your Bank Account Now</span>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Amount (₹)</label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              required
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono-numbers text-lg font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Income Title</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-300 uppercase">Deposit To Wallet</label>
                {onOpenAddAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAddAccount();
                    }}
                    className="text-[10px] text-indigo-400 font-bold hover:underline"
                  >
                    + New
                  </button>
                )}
              </div>
              <select
                required
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {accounts.length === 0 ? (
                  <option value="" className="bg-[#141829]">-- No account found --</option>
                ) : (
                  accounts.map((a) => (
                    <option key={a.id} value={a.id} className="bg-[#141829]">
                      {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="" className="bg-[#141829]">Select Category</option>
                {incomeCategories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#141829]">{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Notes (Optional)</label>
            <textarea
              rows={2}
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Date</label>
              <input
                type="date"
                autoComplete="off"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Tags</label>
              <input
                type="text"
                autoComplete="off"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || accounts.length === 0}
            className="w-full mt-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
            <span>{loading ? 'Crediting...' : 'Credit to Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
