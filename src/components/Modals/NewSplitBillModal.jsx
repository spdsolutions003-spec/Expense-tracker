import React, { useState, useEffect } from 'react';
import {
  X,
  Split,
  Plus,
  Minus,
  Users,
  Trash2,
  Calculator,
  CheckCircle2,
  Loader2,
  UserCheck,
  HandCoins,
} from 'lucide-react';
import { getTodayDate } from '../../utils/date';

export const NewSplitBillModal = ({ isOpen, onClose, onAdd, accounts = [], existingFriends = [] }) => {
  const [payerType, setPayerType] = useState('user'); // 'user' (I paid) | 'friend' (Friend paid)
  const [paidByName, setPaidByName] = useState('');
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

  // Reset inputs every time modal opens
  useEffect(() => {
    if (isOpen) {
      setPayerType('user');
      setPaidByName('');
      setTitle('');
      setTotalAmount('');
      setTotalPersons(2);
      setMyShare('');
      setNotes('');
      setErrorMsg('');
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
  const recalculateEqualShares = (totalStr, personsCount, currentPayerType = payerType, currentPaidBy = paidByName) => {
    const total = parseFloat(totalStr);
    const count = parseInt(personsCount, 10);

    if (!total || isNaN(total) || total <= 0 || !count || count < 2) {
      return;
    }

    const equalPerPerson = (total / count).toFixed(2);
    setMyShare(equalPerPerson);

    const isUser = currentPayerType === 'user';
    const otherFriendsCount = isUser ? count - 1 : Math.max(0, count - 2);

    setParticipants((prev) => {
      const nextParticipants = [];
      for (let i = 0; i < otherFriendsCount; i++) {
        nextParticipants.push({
          name: prev[i]?.name || '',
          share: equalPerPerson,
          contact: prev[i]?.contact || '',
          is_paid: false,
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

  const handlePayerTypeChange = (type) => {
    setPayerType(type);
    if (type === 'user') {
      setPaidByName('');
    }
    recalculateEqualShares(totalAmount, totalPersons, type, paidByName);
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
    if (!totalAmount || !title) {
      setErrorMsg('Please enter a title and total bill amount.');
      return;
    }

    const isUserPayer = payerType === 'user';
    const targetAccount = accountId || accounts[0]?.id;

    if (isUserPayer && !targetAccount) {
      setErrorMsg('Please select a bank account to debit your payment from.');
      return;
    }

    if (!isUserPayer && !paidByName.trim()) {
      setErrorMsg("Please specify the friend's name who paid the bill.");
      return;
    }

    // Build final participants list
    let finalParticipants = [];
    if (isUserPayer) {
      finalParticipants = participants.map((p, idx) => ({
        name: p.name.trim() || `Friend #${idx + 1}`,
        share: parseFloat(p.share) || 0,
        contact: p.contact || null,
        is_paid: false,
      }));
    } else {
      // Friend paid: if more than 2 people, include the other friends
      if (totalPersons > 2) {
        finalParticipants = participants.map((p, idx) => ({
          name: p.name.trim() || `Friend #${idx + 2}`,
          share: parseFloat(p.share) || 0,
          contact: p.contact || null,
          is_paid: false,
        }));
      } else {
        finalParticipants = [];
      }
    }

    setLoading(true);
    try {
      await onAdd({
        // Always pass account_id to satisfy backend constraints
        account_id: targetAccount || accounts[0]?.id,
        payer_type: payerType,
        paid_by_name: isUserPayer ? 'You' : paidByName.trim(),
        title: title.trim(),
        total_amount: parseFloat(totalAmount),
        my_share: parseFloat(myShare) || 0,
        split_method: 'equal',
        bill_date: date,
        notes: notes.trim(),
        participants: finalParticipants,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || err.message || 'Failed to create split bill');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const equalPerPerson =
    parseFloat(totalAmount) > 0 && totalPersons > 0
      ? (parseFloat(totalAmount) / totalPersons).toFixed(2)
      : '0.00';

  const isUserPayer = payerType === 'user';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-[#141829] border border-amber-500/30 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 my-4 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Split className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Group Outing & Split Engine</h3>
              <p className="text-xs text-slate-400">Track who paid & calculate net GPay-style splits</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <form id="split-form" onSubmit={handleSubmit} className="space-y-4 mt-4 overflow-y-auto pr-1 flex-1" autoComplete="off">
          
          {/* Who Paid The Bill? Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
              Who Paid The Full Bill?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handlePayerTypeChange('user')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isUserPayer
                    ? 'border-indigo-500 bg-indigo-500/20 shadow-md shadow-indigo-500/20'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <UserCheck className={`w-4 h-4 ${isUserPayer ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span className={`text-xs font-black ${isUserPayer ? 'text-white' : 'text-slate-300'}`}>
                    I Paid Full Bill
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Debited from your bank now; friends owe you
                </p>
              </button>

              <button
                type="button"
                onClick={() => handlePayerTypeChange('friend')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  !isUserPayer
                    ? 'border-amber-500 bg-amber-500/20 shadow-md shadow-amber-500/20'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <HandCoins className={`w-4 h-4 ${!isUserPayer ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span className={`text-xs font-black ${!isUserPayer ? 'text-amber-300' : 'text-slate-300'}`}>
                    A Friend Paid
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Friend paid; you owe your share to friend
                </p>
              </button>
            </div>
          </div>

          {/* Datalist for instant browser autocomplete of previous friends */}
          <datalist id="split-friends-suggestions">
            {existingFriends.map((fname) => (
              <option key={fname} value={fname} />
            ))}
          </datalist>

          {/* If Friend Paid -> Friend's Name Input */}
          {!isUserPayer && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2 animate-in fade-in">
              <label className="block text-xs font-bold text-amber-300 uppercase">
                Friend's Name Who Paid Full Bill
              </label>
              <input
                type="text"
                list="split-friends-suggestions"
                required
                autoComplete="off"
                value={paidByName}
                onChange={(e) => {
                  setPaidByName(e.target.value);
                  recalculateEqualShares(totalAmount, totalPersons, 'friend', e.target.value);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-amber-500/40 text-sm text-white font-bold focus:outline-none focus:border-amber-400"
              />

              {/* Quick Select Buttons for Existing Friends */}
              {existingFriends.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-400 font-semibold">Select Friend:</span>
                  {existingFriends.map((fname) => (
                    <button
                      key={fname}
                      type="button"
                      onClick={() => {
                        setPaidByName(fname);
                        recalculateEqualShares(totalAmount, totalPersons, 'friend', fname);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-all ${
                        paidByName.trim().toLowerCase() === fname.toLowerCase()
                          ? 'bg-amber-500 text-black border-amber-400 font-black shadow-sm'
                          : 'bg-white/5 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                      }`}
                    >
                      {fname}
                    </button>
                  ))}
                </div>
              )}

              <p className="text-[10px] text-slate-400">
                Your bank balance won't be deducted now. If {paidByName || 'this friend'} owes you money, our GPay engine will auto-settle your share!
              </p>
            </div>
          )}

          {/* Outing Title */}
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
                <span>Total People in Split</span>
                <span className="text-[10px] text-amber-400 font-semibold">
                  {totalPersons === 2
                    ? isUserPayer
                      ? 'You + 1 Friend'
                      : `${paidByName || 'Friend'} + You`
                    : `${totalPersons} People Total`}
                </span>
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
            <span className="text-[11px] text-slate-400 font-semibold">Quick Split:</span>
            {[2, 3, 4, 5].map((count) => (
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
                {count === 2 ? '2 (Me & Friend)' : `${count} People`}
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
                    {isUserPayer ? (
                      <>
                        Your share: <strong className="text-indigo-300">₹{equalPerPerson}</strong> • Friends owe:{' '}
                        <strong className="text-amber-400">
                          ₹{(parseFloat(totalAmount) - parseFloat(equalPerPerson)).toFixed(2)}
                        </strong>
                      </>
                    ) : (
                      <>
                        <strong className="text-amber-400">{paidByName || 'Friend'}</strong> paid ₹{totalAmount} • You
                        owe: <strong className="text-rose-400">₹{equalPerPerson}</strong>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <span className="text-sm font-black text-amber-300 font-mono-numbers bg-amber-500/20 px-2 py-1 rounded-lg">
                ₹{equalPerPerson}/ea
              </span>
            </div>
          )}

          {/* Paid From Bank Account (If I Paid) OR Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {isUserPayer && (
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Deduct From Wallet / Bank
                </label>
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
            )}

            <div className={!isUserPayer ? 'sm:col-span-2' : ''}>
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

          {/* Friends List or 2-Person Notice */}
          {!isUserPayer && totalPersons === 2 ? (
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-1.5 animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-white">2-Way Split: You & {paidByName || 'Friend'}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {paidByName || 'Your friend'} paid ₹{totalAmount || '0'}. Your share is ₹{equalPerPerson}. If {paidByName || 'they'} owe you money from previous outings, our GPay engine will automatically settle it without debiting your bank!
              </p>
            </div>
          ) : (
            <div className="pt-1">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {isUserPayer
                      ? `Friends Who Owe You (${participants.length} Person${participants.length > 1 ? 's' : ''})`
                      : `Other Friends in Split (${participants.length} Person${participants.length > 1 ? 's' : ''})`}
                  </span>
                </label>

                {isUserPayer && (
                  <button
                    type="button"
                    onClick={addManualFriend}
                    className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Another Person</span>
                  </button>
                )}
              </div>

              {/* Quick Select Friends Bar if available */}
              {existingFriends.length > 0 && (
                <div className="mb-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-400 font-semibold">Suggested Friends:</span>
                  {existingFriends.map((fname) => (
                    <button
                      key={fname}
                      type="button"
                      onClick={() => {
                        // find first empty participant or set on first
                        const emptyIdx = participants.findIndex((p) => !p.name.trim());
                        if (emptyIdx !== -1) {
                          updateParticipant(emptyIdx, 'name', fname);
                        } else {
                          // if all filled, update the last one or add new if user payer
                          if (isUserPayer) {
                            const newCount = totalPersons + 1;
                            setTotalPersons(newCount);
                            recalculateEqualShares(totalAmount, newCount);
                            setParticipants((prev) => {
                              const updated = [...prev];
                              if (updated[updated.length - 1]) {
                                updated[updated.length - 1].name = fname;
                              }
                              return updated;
                            });
                          } else {
                            updateParticipant(participants.length - 1, 'name', fname);
                          }
                        }
                      }}
                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white/5 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 transition-all"
                    >
                      + {fname}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {participants.map((p, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                        {isUserPayer ? `Friend #${idx + 1} Name` : `Other Friend #${idx + 1} Name`}
                      </label>
                      <input
                        type="text"
                        list="split-friends-suggestions"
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

                    {participants.length > 1 && isUserPayer && (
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
          )}

          {/* Notes */}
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
        </form>

        {/* Fixed Sticky Footer */}
        <div className="flex-shrink-0 pt-4 border-t border-white/10 mt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 font-bold text-xs transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="split-form"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
            <span>
              {loading
                ? 'Creating...'
                : isUserPayer
                ? `Create Split & Debit ₹${totalAmount || 0}`
                : `Create Split (I Owe ₹${myShare || 0})`}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
};
