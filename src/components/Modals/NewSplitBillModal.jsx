import React, { useState, useEffect } from 'react';
import { X, Split, Plus, Minus, Users, Trash2, Calculator, CheckCircle2, Loader2 } from 'lucide-react';
import { getTodayDate } from '../../utils/date';

export const NewSplitBillModal = ({ isOpen, onClose, onAdd, accounts = [] }) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [totalPersons, setTotalPersons] = useState(2);
  const [myShare, setMyShare] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [errorMsg, setErrorMsg] = useState('');
  const [participants, setParticipants] = useState([
    { name: '', share: '', contact: '', is_paid: false },
  ]);
  const [loading, setLoading] = useState(false);

  // Reset inputs every time the modal is opened so previous data is NEVER shown
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setTotalAmount('');
      setTotalPersons(2);
      setMyShare('');
      setNotes('');
      setDate(getTodayDate());
      setParticipants([
        { name: '', share: '', contact: '', is_paid: false },
      ]);
      if (accounts && accounts.length > 0) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts]);

  // Recalculate equal shares whenever totalAmount or totalPersons changes
  const recalculateEqualShares = (totalStr, personsCount) => {
    const total = parseFloat(totalStr);
    const count = parseInt(personsCount, 10);

    if (!total || isNaN(total) || total <= 0 || !count || count < 2) {
      return;
    }

    const equalPerPerson = (total / count).toFixed(2);
    setMyShare(equalPerPerson);

    const friendsCount = count - 1;

    setParticipants((prev) => {
      const nextParticipants = [];
      for (let i = 0; i < friendsCount; i++) {
        const existingName = prev[i]?.name || '';
        const existingContact = prev[i]?.contact || '';
        const existingIsPaid = prev[i]?.is_paid || false;
        nextParticipants.push({
          name: existingName,
          share: equalPerPerson,
          contact: existingContact,
          is_paid: existingIsPaid,
        });
      }
      return nextParticipants;
    });
  };

  const handleTotalAmountChange = (val) => {
    setTotalAmount(val);
    recalculateEqualShares(val, totalPersons);
  };

  const handlePersonsChange = (newCount) => {
    const count = Math.max(2, parseInt(newCount, 10) || 2);
    setTotalPersons(count);
    recalculateEqualShares(totalAmount, count);
  };

  const updateParticipant = (index, field, value) => {
    const updated = [...participants];
    updated[index][field] = value;
    setParticipants(updated);
  };

  const removeParticipant = (index) => {
    if (participants.length <= 1) return;
    const newParticipants = participants.filter((_, i) => i !== index);
    setParticipants(newParticipants);
    const newCount = newParticipants.length + 1;
    setTotalPersons(newCount);
    recalculateEqualShares(totalAmount, newCount);
  };

  const addManualFriend = () => {
    const newCount = totalPersons + 1;
    setTotalPersons(newCount);
    recalculateEqualShares(totalAmount, newCount);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!totalAmount || !title || participants.length === 0) return;

    const targetAccount = accountId || accounts[0]?.id;
    if (!targetAccount) {
      setErrorMsg('Please select or add a bank account first!');
      return;
    }

    setLoading(true);
    try {
      await onAdd({
        account_id: targetAccount,
        title: title.trim(),
        total_amount: parseFloat(totalAmount),
        my_share: parseFloat(myShare) || 0,
        split_method: 'equal',
        bill_date: date,
        notes: notes.trim(),
        participants: participants.map((p, idx) => ({
          name: p.name.trim() || `Friend #${idx + 1}`,
          share: parseFloat(p.share) || 0,
          contact: p.contact || null,
          is_paid: p.is_paid || false,
        })),
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const equalPerPerson =
    parseFloat(totalAmount) > 0 && totalPersons > 0
      ? (parseFloat(totalAmount) / totalPersons).toFixed(2)
      : '0.00';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-[#141829] border border-amber-500/30 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 my-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Split className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Split Bill (Equal Share)</h3>
              <p className="text-xs text-slate-400">Select total people to split equally</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Outing Title - No Placeholder */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Party / Outing Title</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Total Bill Amount + Total Persons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                Total Bill Amount (₹)
              </label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                required
                autoComplete="off"
                value={totalAmount}
                onChange={(e) => handleTotalAmountChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-amber-300 font-mono-numbers text-lg font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Total Persons Stepper */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center justify-between">
                <span>Total People (With You)</span>
                <span className="text-[10px] text-amber-400 font-semibold">{totalPersons - 1} friend(s) + You</span>
              </label>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePersonsChange(totalPersons - 1)}
                  disabled={totalPersons <= 2}
                  className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-white flex items-center justify-center font-bold text-base transition-all active:scale-90"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <input
                  type="number"
                  min="2"
                  max="50"
                  autoComplete="off"
                  value={totalPersons}
                  onChange={(e) => handlePersonsChange(e.target.value)}
                  className="flex-1 text-center py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono-numbers font-black text-lg focus:outline-none focus:border-amber-500"
                />

                <button
                  type="button"
                  onClick={() => handlePersonsChange(totalPersons + 1)}
                  className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center font-bold text-base transition-all active:scale-90"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Preset Person Pills */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-semibold">Quick People:</span>
            {[2, 3, 4, 5, 6].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => handlePersonsChange(count)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                  totalPersons === count
                    ? 'border-amber-500 bg-amber-500/25 text-amber-300 shadow-sm'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {count} People
              </button>
            ))}
          </div>

          {/* Equal Split Live Calculator Banner */}
          {parseFloat(totalAmount) > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-white">
                    ₹{totalAmount} split among {totalPersons} people
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Your share: <strong className="text-indigo-300">₹{equalPerPerson}</strong> • Each friend owes: <strong className="text-amber-400">₹{equalPerPerson}</strong>
                  </p>
                </div>
              </div>
              <span className="text-sm font-black text-amber-300 font-mono-numbers bg-amber-500/20 px-2 py-1 rounded-lg">
                ₹{equalPerPerson}/ea
              </span>
            </div>
          )}

          {/* Paid From Bank Account & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Paid From Wallet / Bank</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#141829]">
                    {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Date</label>
              <input
                type="date"
                autoComplete="off"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Friends List - No Placeholders */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Friends Names ({participants.length} Person{participants.length > 1 ? 's' : ''})</span>
              </label>
              <button
                type="button"
                onClick={addManualFriend}
                className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Another Person</span>
              </button>
            </div>

            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {participants.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                      Friend #{idx + 1} Name
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={p.name}
                      onChange={(e) => updateParticipant(idx, 'name', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="w-28">
                    <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                      Share (₹)
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      autoComplete="off"
                      value={p.share}
                      onChange={(e) => updateParticipant(idx, 'share', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-numbers text-amber-300 font-bold focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {participants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeParticipant(idx)}
                      className="p-2 text-slate-500 hover:text-rose-400 transition-colors mt-4"
                      title="Remove person"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Notes - No Placeholders */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Notes (Optional)</label>
            <input
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-sm shadow-lg shadow-amber-500/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
            <span>{loading ? 'Creating Split...' : 'Create Split & Debit My Wallet'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
