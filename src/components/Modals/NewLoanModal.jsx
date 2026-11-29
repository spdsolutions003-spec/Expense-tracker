import React, { useState, useEffect } from 'react';
import { X, HandHeart, BellRing, Phone, Calendar, Loader2, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export const NewLoanModal = ({ isOpen, onClose, onAdd, accounts = [], initialDirection = 'lent' }) => {
  const [direction, setDirection] = useState(initialDirection); // 'lent' | 'borrowed'
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [personName, setPersonName] = useState('');
  const [personPhone, setPersonPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [reasonNotes, setReasonNotes] = useState('');
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDirection(initialDirection || 'lent');
      setPersonName('');
      setPersonPhone('');
      setAmount('');
      setDueDate('');
      setReasonNotes('');
      setNotifyEnabled(true);
      if (accounts && accounts.length > 0) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts, initialDirection]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !personName.trim()) return;

    setLoading(true);
    try {
      await onAdd({
        account_id: accountId || accounts[0]?.id,
        person_name: personName.trim(),
        person_phone: personPhone.trim() || undefined,
        direction,
        amount: parseFloat(amount),
        due_date: dueDate || null,
        reason_notes: reasonNotes.trim(),
        notify_enabled: notifyEnabled,
      });
      onClose();
    } catch (err) {
      console.error('Failed to record loan:', err);
    } finally {
      setLoading(false);
    }
  };

  const isLent = direction === 'lent';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-indigo-500/30 p-6 shadow-2xl animate-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${
              isLent
                ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }`}>
              {isLent ? <HandHeart className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">
                {isLent ? 'Lend Money (Helping Hand)' : 'Borrow Money (From Friend)'}
              </h3>
              <p className="text-xs text-slate-400">
                {isLent ? 'Track money you gave to someone' : 'Track money you received and owe back'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Direction Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 mt-4 p-1 rounded-2xl bg-black/40 border border-white/10">
          <button
            type="button"
            onClick={() => setDirection('lent')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              isLent
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>I Lent (They Owe Me)</span>
          </button>

          <button
            type="button"
            onClick={() => setDirection('borrowed')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              !isLent
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>I Borrowed (I Owe Them)</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Person Name */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              {isLent ? "Friend / Person's Name" : "Lender / Friend's Name"}
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          {/* Amount & Phone */}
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
                className={`w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 font-mono-numbers text-base font-bold focus:outline-none ${
                  isLent ? 'text-indigo-300 focus:border-indigo-500' : 'text-emerald-300 focus:border-emerald-500'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Phone Number
              </label>
              <input
                type="text"
                autoComplete="off"
                value={personPhone}
                onChange={(e) => setPersonPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Account & Due Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                {isLent ? 'Deduct From Bank' : 'Deposit Into Bank'}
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

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                {isLent ? 'Get-Back Due Date' : 'Return Due Date'}
              </label>
              <input
                type="date"
                autoComplete="off"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Reason Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Purpose / Reason Notes (Optional)
            </label>
            <textarea
              rows={2}
              autoComplete="off"
              value={reasonNotes}
              onChange={(e) => setReasonNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Notification Alert Toggle */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-xs font-bold text-white">Enable Due Date Notifications</p>
                <p className="text-[10px] text-slate-400">
                  {isLent ? 'Alerts you to collect money back' : 'Alerts you before payment is due'}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notifyEnabled}
              onChange={(e) => setNotifyEnabled(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded bg-white/10 border-white/20 cursor-pointer"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-2 py-3 rounded-xl text-white font-extrabold text-sm shadow-lg transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 ${
              isLent
                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
            }`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            <span>
              {loading
                ? 'Recording...'
                : isLent
                ? 'Record Money Lent & Debit Bank'
                : 'Record Money Borrowed & Credit Bank'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
