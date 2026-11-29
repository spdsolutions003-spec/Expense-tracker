import React, { useState, useEffect } from 'react';
import { X, Tag, Edit3, Loader2, Calendar, CreditCard, DollarSign } from 'lucide-react';

export const EditTransactionModal = ({
  isOpen,
  onClose,
  onUpdate,
  transaction,
  categories = [],
  accounts = [],
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [transactionDate, setTransactionDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (transaction && isOpen) {
      setTitle(transaction.title || '');
      setAmount(transaction.amount?.toString() || '');
      setCategoryId(transaction.category_id ? String(transaction.category_id) : '');
      setAccountId(transaction.account_id ? String(transaction.account_id) : (accounts[0]?.id ? String(accounts[0].id) : ''));
      
      // Clean date YYYY-MM-DD (respecting local timezone for ISO timestamps)
      let dStr = '';
      if (transaction.transaction_date) {
        if (typeof transaction.transaction_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(transaction.transaction_date)) {
          dStr = transaction.transaction_date;
        } else {
          const d = new Date(transaction.transaction_date);
          if (!isNaN(d.getTime())) {
            const y = d.getFullYear();
            const mo = String(d.getMonth() + 1).padStart(2, '0');
            const da = String(d.getDate()).padStart(2, '0');
            dStr = `${y}-${mo}-${da}`;
          }
        }
      }
      setTransactionDate(dStr);
      setNotes(transaction.notes || '');
    }
  }, [transaction, isOpen, accounts]);

  if (!isOpen || !transaction) return null;

  const relevantCategories = categories.filter((c) => {
    if (transaction.type === 'income') return c.type === 'income';
    if (transaction.type === 'expense') return c.type === 'expense';
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    setLoading(true);
    try {
      await onUpdate(transaction.id, {
        title: title.trim(),
        amount: parseFloat(amount),
        category_id: categoryId ? parseInt(categoryId, 10) : null,
        account_id: accountId ? parseInt(accountId, 10) : transaction.account_id,
        transaction_date: transactionDate || undefined,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      console.error('Failed to update transaction:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-indigo-500/30 p-6 shadow-2xl animate-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Edit Transaction</h3>
              <p className="text-xs text-slate-400">Update category, title, notes, or bank account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Title / Description
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                required
                autoComplete="off"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono-numbers text-base font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Date
              </label>
              <input
                type="date"
                autoComplete="off"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-indigo-400" />
              <span>Category</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="" className="bg-[#141829]">
                -- Select Category --
              </option>
              {relevantCategories.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#141829]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Account Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
              <span>Bank Account</span>
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#141829]">
                  {a.account_name} (₹{parseFloat(a.balance || 0).toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white font-bold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />}
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
