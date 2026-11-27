import React, { useState, useEffect } from 'react';
import { X, HandHeart, BellRing, Phone, Calendar, Loader2 } from 'lucide-react';

export const NewLoanModal = ({ isOpen, onClose, onAdd, accounts = [] }) => {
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
  }, [isOpen, accounts]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !personName) return;

    setLoading(true);
    await onAdd({
      account_id: accountId || accounts[0]?.id,
      person_name: personName,
      person_phone: personPhone,
      direction: 'lent',
      amount: parseFloat(amount),
      due_date: dueDate || null,
      reason_notes: reasonNotes,
      notify_enabled: notifyEnabled,
    });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-indigo-500/30 p-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <HandHeart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Send Money for Help</h3>
              <p className="text-xs text-slate-400">Track loan and get notified to collect it back</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Person's Name</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Amount Lent (₹)</label>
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
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Phone Number</label>
              <input
                type="text"
                autoComplete="off"
                value={personPhone}
                onChange={(e) => setPersonPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Deduct From Wallet</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#141829]">
                    {a.account_name} (₹{parseFloat(a.balance).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Repayment Due Date</label>
              <input
                type="date"
                autoComplete="off"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Help Reason / Notes (Optional)</label>
            <textarea
              rows={2}
              autoComplete="off"
              value={reasonNotes}
              onChange={(e) => setReasonNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-xs font-bold text-white">Enable Get-Back Notifications</p>
                <p className="text-[10px] text-slate-400">Alerts you when the return date arrives</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notifyEnabled}
              onChange={(e) => setNotifyEnabled(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded bg-white/10 border-white/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            <span>{loading ? 'Recording Help...' : 'Record & Set Reminder'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
