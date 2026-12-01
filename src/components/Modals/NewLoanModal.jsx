import React, { useState, useEffect } from 'react';
import { X, HandHeart, BellRing, Phone, Calendar, Loader2, ArrowUpRight, ArrowDownLeft, ShieldCheck, Tag } from 'lucide-react';
import { getDefaultLoanCategoryId } from '../../utils/categoryDefaults';

export const NewLoanModal = ({ isOpen, onClose, onAdd, accounts = [], categories = [], initialDirection = 'lent' }) => {
  const [direction, setDirection] = useState(initialDirection); // 'lent' | 'safekeeping' | 'borrowed'
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [categoryId, setCategoryId] = useState('');
  const [personName, setPersonName] = useState('');
  const [personPhone, setPersonPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [reasonNotes, setReasonNotes] = useState('');
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const startDir = initialDirection || 'lent';
      setDirection(startDir);
      setCategoryId(getDefaultLoanCategoryId(categories, startDir, 'create'));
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
  }, [isOpen, accounts, categories, initialDirection]);

  if (!isOpen) return null;

  const handleDirectionChange = (nextDir) => {
    setDirection(nextDir);
    setCategoryId(getDefaultLoanCategoryId(categories, nextDir, 'create'));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !personName.trim()) return;

    setLoading(true);
    try {
      await onAdd({
        account_id: accountId || accounts[0]?.id,
        category_id: categoryId ? parseInt(categoryId, 10) : null,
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
      console.error('Failed to record loan/safekeeping:', err);
    } finally {
      setLoading(false);
    }
  };

  const isLent = direction === 'lent';
  const isSafekeeping = direction === 'safekeeping';
  const isBorrowed = direction === 'borrowed';
  const relevantCategories = categories.filter((c) => c.type === (isLent ? 'expense' : 'income'));

  const selectedAcc = accounts.find((a) => a.id.toString() === accountId?.toString()) || accounts[0];
  const numAmount = parseFloat(amount) || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-3xl bg-[#141829] border border-indigo-500/30 p-6 shadow-2xl animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className={`p-2.5 rounded-2xl border ${
              isSafekeeping
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : isLent
                ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }`}>
              {isSafekeeping ? (
                <ShieldCheck className="w-5 h-5" />
              ) : isLent ? (
                <HandHeart className="w-5 h-5" />
              ) : (
                <ArrowDownLeft className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">
                {isSafekeeping
                  ? 'Safekeeping Vault (Hold for Friend)'
                  : isLent
                  ? 'Lend Money (Helping Hand)'
                  : 'Borrow Money (From Friend)'}
              </h3>
              <p className="text-xs text-slate-400">
                {isSafekeeping
                  ? 'Friend sent you money to hold securely & return later'
                  : isLent
                  ? 'Give help: money debits from bank, tracks to collect back'
                  : 'Take help: money credits to bank, tracks repayment'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Way Direction Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 mt-4 p-1 rounded-2xl bg-black/40 border border-white/10">
          <button
            type="button"
            onClick={() => handleDirectionChange('lent')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
              isLent
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>I Lent</span>
            </div>
            <span className="text-[10px] opacity-75 font-normal">Debits Bank</span>
          </button>

          <button
            type="button"
            onClick={() => handleDirectionChange('safekeeping')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
              isSafekeeping
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-amber-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Safekeeping</span>
            </div>
            <span className="text-[10px] opacity-75 font-normal">Vault Credit</span>
          </button>

          <button
            type="button"
            onClick={() => handleDirectionChange('borrowed')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
              isBorrowed
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-1">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>I Borrowed</span>
            </div>
            <span className="text-[10px] opacity-75 font-normal">Credits Bank</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Friend Name */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              {isSafekeeping
                ? "Friend's Name (Who Sent Money to Hold)"
                : isLent
                ? "Friend's Name (Who You Lent To)"
                : "Lender / Friend's Name (Who Lent You)"}
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              placeholder={isSafekeeping ? 'e.g. Ramesh (Sent to keep in vault)' : 'e.g. Rahul Sharma'}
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
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 font-mono-numbers text-base font-bold focus:outline-none ${
                  isSafekeeping
                    ? 'text-amber-300 focus:border-amber-500'
                    : isLent
                    ? 'text-indigo-300 focus:border-indigo-500'
                    : 'text-emerald-300 focus:border-emerald-500'
                }`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Phone Number (Optional)
              </label>
              <input
                type="text"
                autoComplete="off"
                placeholder="10-digit mobile"
                value={personPhone}
                onChange={(e) => setPersonPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Account & Expected Return/Due Date */}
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
                {isSafekeeping ? 'Return By Date' : isLent ? 'Get-Back Due Date' : 'Repayment Due Date'}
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

          {/* Transaction Category */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ledger Category</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="" className="bg-[#141829]">Auto-Categorize</option>
              {relevantCategories.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#141829]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Live Bank Impact Banner */}
          <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between ${
            isSafekeeping
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-300'
              : isLent
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-300'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            <span className="font-semibold">
              {isSafekeeping
                ? `🛡️ Safe Vault Deposit: +₹${numAmount.toLocaleString('en-IN')} will be credited to ${selectedAcc?.account_name || 'Bank'}`
                : isLent
                ? `💸 Debit: -₹${numAmount.toLocaleString('en-IN')} will be deducted from ${selectedAcc?.account_name || 'Bank'}`
                : `💰 Credit: +₹${numAmount.toLocaleString('en-IN')} will be credited to ${selectedAcc?.account_name || 'Bank'}`}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/10">
              Synced with Ledger ✓
            </span>
          </div>

          {/* Reason Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Purpose / Reason Notes (Optional)
            </label>
            <textarea
              rows={2}
              autoComplete="off"
              placeholder={isSafekeeping ? 'e.g. Keeping in my vault while friend is traveling' : 'e.g. Urgent college fee assistance'}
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
                  {isSafekeeping
                    ? 'Alerts you when the scheduled date to return money arrives'
                    : isLent
                    ? 'Alerts you to collect money back'
                    : 'Alerts you before payment is due'}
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
              isSafekeeping
                ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
                : isLent
                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
            }`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            <span>
              {loading
                ? 'Recording...'
                : isSafekeeping
                ? 'Accept Safekeeping & Credit Bank'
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
