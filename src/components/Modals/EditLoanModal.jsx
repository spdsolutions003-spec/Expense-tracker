import React, { useState, useEffect } from 'react';
import { X, HandHeart, ShieldCheck, ArrowDownLeft, ArrowUpRight, BellRing, Calendar, Phone, Loader2, CreditCard } from 'lucide-react';

export const EditLoanModal = ({ isOpen, onClose, onUpdate, loan, accounts = [] }) => {
  const [personName, setPersonName] = useState('');
  const [personPhone, setPersonPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [reasonNotes, setReasonNotes] = useState('');
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && loan) {
      setPersonName(loan.person_name || '');
      setPersonPhone(loan.person_phone || '');
      setAmount(loan.original_amount?.toString() || '');
      setAccountId(loan.account_id?.toString() || accounts[0]?.id?.toString() || '');
      setDueDate(loan.due_date ? loan.due_date.slice(0, 10) : '');
      setReasonNotes(loan.reason_notes || '');
      setNotifyEnabled(loan.notify_enabled !== false);
    }
  }, [isOpen, loan, accounts]);

  if (!isOpen || !loan) return null;

  const isLent = loan.direction === 'lent';
  const isSafekeeping = loan.direction === 'safekeeping';
  const isBorrowed = loan.direction === 'borrowed';

  const origAmount = parseFloat(loan.original_amount) || 0;
  const currentAmount = parseFloat(amount) || 0;
  const delta = currentAmount - origAmount;
  const selectedAcc = accounts.find((a) => a.id.toString() === accountId?.toString()) || accounts[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !personName.trim()) return;

    setLoading(true);
    try {
      await onUpdate(loan.id, {
        person_name: personName.trim(),
        person_phone: personPhone.trim() || undefined,
        amount: currentAmount,
        account_id: accountId ? parseInt(accountId, 10) : undefined,
        due_date: dueDate || null,
        reason_notes: reasonNotes.trim(),
        notify_enabled: notifyEnabled,
      });
      onClose();
    } catch (err) {
      console.error('Failed to update loan:', err);
    } finally {
      setLoading(false);
    }
  };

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
                Edit {isSafekeeping ? 'Safekeeping Record' : isLent ? 'Lent Record' : 'Borrowed Record'}
              </h3>
              <p className="text-xs text-slate-400">
                Update record details, adjust amounts, or re-link bank accounts
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Person Name */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              {isSafekeeping ? "Friend's Name (Depositor)" : isLent ? "Borrower's Name" : "Lender's Name"}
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
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 font-mono-numbers text-base font-bold text-indigo-300 focus:outline-none focus:border-indigo-500"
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

          {/* Bank Account & Due Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Linked Bank Account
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
                {isSafekeeping ? 'Return By Date' : 'Due Date'}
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

          {/* Delta Balance Warning if Amount Changed */}
          {delta !== 0 && (
            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 flex items-center justify-between">
              <span>
                Amount changed by {delta > 0 ? `+₹${delta.toLocaleString('en-IN')}` : `-₹${Math.abs(delta).toLocaleString('en-IN')}`}.
              </span>
              <span className="font-bold">
                {isLent
                  ? (delta > 0 ? `Debits extra ₹${delta.toLocaleString('en-IN')} from bank` : `Refunds ₹${Math.abs(delta).toLocaleString('en-IN')} to bank`)
                  : (delta > 0 ? `Credits extra ₹${delta.toLocaleString('en-IN')} to bank` : `Deducts ₹${Math.abs(delta).toLocaleString('en-IN')} from bank`)}
              </span>
            </div>
          )}

          {/* Reason Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Reason / Notes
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
                  Alerts you before the scheduled date arrives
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

          {/* Save Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl text-white font-extrabold text-sm shadow-lg transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            <span>{loading ? 'Saving Changes...' : 'Save Changes & Update Bank Balance'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
