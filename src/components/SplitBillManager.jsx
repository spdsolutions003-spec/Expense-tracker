import React, { useState } from 'react';
import {
  Split,
  PlusCircle,
  Users,
  CheckCircle,
  PartyPopper,
  Calendar,
  Loader2,
  HandCoins,
  UserCheck,
  Scale,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Trash2,
  Edit3,
  RefreshCw,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';
import { PayMyShareModal } from './Modals/PayMyShareModal';
import { SettleFriendModal } from './Modals/SettleFriendModal';
import { EditSplitModal } from './Modals/EditSplitModal';

export const SplitBillManager = ({
  splitBills = [],
  summary = {},
  accounts = [],
  onOpenNewSplit,
  onTogglePayment,
  onPayMyShare,
  onSettleFriend,
  onSyncWithBank,
  onUpdateSplitBill,
  onDeleteSplitBill,
}) => {
  const currency = '₹';
  const [filter, setFilter] = useState('all'); // 'all' | 'i_paid' | 'friend_paid' | 'active' | 'settled'
  const [settlingId, setSettlingId] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [unpaidTarget, setUnpaidTarget] = useState(null);
  const [deleteBillTarget, setDeleteBillTarget] = useState(null);
  const [editBillTarget, setEditBillTarget] = useState(null);
  const [deletingBillId, setDeletingBillId] = useState(null);

  // Modals for GPay settlement and paying my share
  const [payShareTargetBill, setPayShareTargetBill] = useState(null);
  const [settleFriendTarget, setSettleFriendTarget] = useState(null);

  // Toggle friend's payment when I paid the bill
  const handleParticipantClick = async (p, bill) => {
    if (settlingId) return;

    if (!p.is_paid) {
      setSettlingId(p.id);
      try {
        await onTogglePayment(p.id, true, bill.account_id);
      } finally {
        setSettlingId(null);
      }
    } else {
      setUnpaidTarget({ p, bill });
    }
  };

  // Toggle my share when a friend paid the bill
  const handleMyShareToggle = async (bill) => {
    if (settlingId) return;

    if (!bill.is_my_share_paid) {
      setPayShareTargetBill(bill);
    } else {
      setUnpaidTarget({
        isMyShare: true,
        bill,
      });
    }
  };

  const handleSync = async () => {
    if (!onSyncWithBank || isSyncing) return;
    setIsSyncing(true);
    try {
      await onSyncWithBank();
    } finally {
      setIsSyncing(false);
    }
  };

  const filteredBills = splitBills.filter((b) => {
    const isUserPayer = (b.payer_type || 'user') === 'user';
    const isSettled = b.status === 'settled';

    if (filter === 'i_paid') return isUserPayer;
    if (filter === 'friend_paid') return !isUserPayer;
    if (filter === 'active') return !isSettled;
    if (filter === 'settled') return isSettled;
    return true;
  });

  const netBalance = summary.netGroupBalance || 0;
  const isNetOwedToMe = netBalance > 0;
  const isNetIOwe = netBalance < 0;

  const friendBalances = summary.friendBalances || [];

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-5 sm:p-6 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
            <PartyPopper className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Group Outing & Split Engine</span>
              <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                {splitBills.filter((b) => b.status !== 'settled').length} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Track who paid (You or Friend), split 2 or 3+ ways, and settle net balances like GPay!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onSyncWithBank && (
            <button
              type="button"
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-bold transition-all disabled:opacity-50"
              title="Audit and synchronize all split bills and settlements with your bank accounts"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync with Bank'}</span>
            </button>
          )}

          <button
            onClick={onOpenNewSplit}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Split a New Bill</span>
          </button>
        </div>
      </div>

      {/* Google Pay Style Hero KPI Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Paid by You */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
          <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase font-semibold">Total Paid By You</p>
          <p className="text-base sm:text-lg font-black text-white font-mono-numbers mt-1">
            {currency}{(summary.totalPaidByMe || summary.totalBilled || 0).toLocaleString('en-IN')}
          </p>
        </div>

        {/* Friends Owe You */}
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-[10px] sm:text-[11px] text-emerald-400 uppercase font-semibold">Friends Owe You</p>
          <p className="text-base sm:text-lg font-black text-emerald-300 font-mono-numbers mt-1">
            {currency}{(summary.totalOwedToMe || 0).toLocaleString('en-IN')}
          </p>
        </div>

        {/* You Owe Friends */}
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20">
          <p className="text-[10px] sm:text-[11px] text-rose-400 uppercase font-semibold">You Owe Friends</p>
          <p className="text-base sm:text-lg font-black text-rose-300 font-mono-numbers mt-1">
            {currency}{(summary.totalIOwe || 0).toLocaleString('en-IN')}
          </p>
        </div>

        {/* Net Group Balance (GPay Net) */}
        <div className={`p-3.5 rounded-2xl border ${
          isNetOwedToMe
            ? 'bg-emerald-500/15 border-emerald-500/30'
            : isNetIOwe
            ? 'bg-rose-500/15 border-rose-500/30'
            : 'bg-indigo-500/10 border-indigo-500/20'
        }`}>
          <p className="text-[10px] sm:text-[11px] uppercase font-semibold flex items-center justify-between">
            <span className={isNetOwedToMe ? 'text-emerald-300' : isNetIOwe ? 'text-rose-300' : 'text-slate-300'}>
              Net Balance
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white/10 text-white">GPay Style</span>
          </p>
          <p className={`text-base sm:text-lg font-black font-mono-numbers mt-1 ${
            isNetOwedToMe ? 'text-emerald-400' : isNetIOwe ? 'text-rose-400' : 'text-slate-200'
          }`}>
            {isNetOwedToMe && '+ '}{isNetIOwe && '- '}{currency}{Math.abs(netBalance).toLocaleString('en-IN')}
            <span className="text-[10px] font-bold text-slate-300 ml-1 block sm:inline">
              {isNetOwedToMe ? '(You get back)' : isNetIOwe ? '(You need to pay)' : '(All Settled)'}
            </span>
          </p>
        </div>
      </div>

      {/* Google Pay Style "Friends Balance Board" (Who Owes Who) */}
      {friendBalances.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-amber-950/20 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                Friends Balance Board (GPay Net Splits)
              </h3>
            </div>
            <span className="text-[10px] text-slate-400">
              Calculates who owes who across all outings
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {friendBalances.map((f, idx) => {
              const isFriendOwes = f.status === 'owes_you';
              const isUserOwes = f.status === 'you_owe';
              const netAmt = Math.abs(f.netBalance);

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isFriendOwes
                      ? 'bg-emerald-950/30 border-emerald-500/30'
                      : isUserOwes
                      ? 'bg-rose-950/30 border-rose-500/30'
                      : 'bg-white/[0.03] border-white/10 opacity-75'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-xl bg-white/10 text-white font-black text-xs flex items-center justify-center border border-white/10">
                        {f.friendName.charAt(0).toUpperCase()}
                      </span>
                      <p className="text-xs font-black text-white truncate">{f.friendName}</p>
                    </div>

                    <div className="mt-1.5 space-y-0.5">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full inline-block ${
                        isFriendOwes
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : isUserOwes
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-slate-500/20 text-slate-300'
                      }`}>
                        {isFriendOwes
                          ? `Owes you ₹${netAmt.toLocaleString('en-IN')}`
                          : isUserOwes
                          ? `You owe ₹${netAmt.toLocaleString('en-IN')}`
                          : 'Settled Up (₹0)'}
                      </span>

                      <p className="text-[9px] text-slate-400 truncate">
                        Owes: ₹{f.theyOweYou} • You owe: ₹{f.youOweThem}
                      </p>
                    </div>
                  </div>

                  {/* Settle Up Action Button */}
                  {f.status !== 'settled' && onSettleFriend && (
                    <button
                      type="button"
                      onClick={() => setSettleFriendTarget(f)}
                      className={`px-3 py-1.5 rounded-xl font-extrabold text-[11px] shadow-md transition-all active:scale-95 flex items-center gap-1 whitespace-nowrap flex-shrink-0 ${
                        isFriendOwes
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20'
                          : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
                      }`}
                    >
                      {isFriendOwes ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                      <span>Settle Up</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Bills' },
          { id: 'i_paid', label: '💳 I Paid' },
          { id: 'friend_paid', label: '🤝 Friend Paid' },
          { id: 'active', label: 'Active Only' },
          { id: 'settled', label: 'Settled' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${
              filter === t.id
                ? 'border-amber-500 bg-amber-500/20 text-amber-300 shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Split Bills List */}
      {filteredBills.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/10">
          <Split className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-300">No matching split bills</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Paid for petrol, dinner, or tickets? Tap the button above to record a split!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBills.map((bill) => {
            const isUserPayer = (bill.payer_type || 'user') === 'user';
            const isSettled = bill.status === 'settled';
            const total = parseFloat(bill.total_amount || 0);
            const myShare = parseFloat(bill.my_share || 0);
            const remaining = parseFloat(bill.remainingToCollect || 0);

            return (
              <div
                key={bill.id}
                className={`rounded-2xl p-4 sm:p-5 border transition-all ${
                  isSettled
                    ? 'border-emerald-500/20 bg-emerald-950/10'
                    : isUserPayer
                    ? 'border-white/10 bg-white/5 hover:border-amber-500/30'
                    : 'border-amber-500/20 bg-amber-950/10 hover:border-amber-500/40'
                }`}
              >
                {/* Bill Top Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm sm:text-base text-white">{bill.title}</h3>

                      {/* Settlement Status */}
                      {isSettled ? (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Fully Settled
                        </span>
                      ) : (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          Collecting
                        </span>
                      )}

                      {/* Who Paid Badge */}
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                        isUserPayer
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                          : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      }`}>
                        {isUserPayer ? (
                          <>
                            <UserCheck className="w-2.5 h-2.5" />
                            <span>Paid By You</span>
                          </>
                        ) : (
                          <>
                            <HandCoins className="w-2.5 h-2.5" />
                            <span>Paid By {bill.paid_by_name || 'Friend'}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(bill.bill_date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        {isUserPayer ? (
                          <>
                            <span>Debited from: {bill.account_name || 'Bank'}</span>
                            <span className="text-[10px] text-emerald-400 font-bold ml-1">✓ Synced</span>
                          </>
                        ) : (
                          <>
                            <span>Paid by: {bill.paid_by_name || 'Friend'}</span>
                            {bill.is_my_share_paid && (
                              <span className="text-[10px] text-emerald-400 font-bold ml-1">✓ Synced</span>
                            )}
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start sm:items-center justify-between sm:justify-end gap-3 mt-1 sm:mt-0">
                    <div className="sm:text-right">
                      <p className="text-[11px] text-slate-400">Total Bill:</p>
                      <p className="text-base sm:text-lg font-black text-white font-mono-numbers">
                        {currency}{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Your Share:{' '}
                        <span className="text-indigo-300 font-bold">{currency}{myShare.toLocaleString('en-IN')}</span>
                        {isUserPayer && (
                          <>
                            {' '}
                            | Still Due from Friends:{' '}
                            <span className="text-amber-400 font-bold">
                              {currency}{remaining.toLocaleString('en-IN')}
                            </span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {onUpdateSplitBill && (
                        <button
                          type="button"
                          onClick={() => setEditBillTarget(bill)}
                          className="p-2 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 transition-all cursor-pointer"
                          title="Edit split bill title or date"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}

                      {onDeleteSplitBill && (
                        <button
                          type="button"
                          onClick={() => setDeleteBillTarget(bill)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-white/5 hover:border-rose-500/30 transition-all flex-shrink-0 cursor-pointer"
                          title="Delete split bill & transactions"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {bill.notes && (
                  <p className="text-xs text-slate-400 italic mt-2">"{bill.notes}"</p>
                )}

                {/* If Friend Paid -> Highlighted My Share Repayment Section */}
                {!isUserPayer && (
                  <div className={`mt-3.5 p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    bill.is_my_share_paid
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-rose-500/10 border-rose-500/30'
                  }`}>
                    <div>
                      <p className={`text-xs font-black ${bill.is_my_share_paid ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {bill.is_my_share_paid
                          ? `✓ Your Share of ₹${myShare.toLocaleString('en-IN')} is Paid to ${bill.paid_by_name}`
                          : `⚠️ You owe ₹${myShare.toLocaleString('en-IN')} to ${bill.paid_by_name}`}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {bill.is_my_share_paid
                          ? `Paid from ${bill.my_share_account_name || 'Bank account'}`
                          : `Tap the button to debit your bank account and mark settled`}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={settlingId === bill.id}
                      onClick={() => handleMyShareToggle(bill)}
                      className={`px-3.5 py-2 rounded-xl font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 flex-shrink-0 ${
                        bill.is_my_share_paid
                          ? 'border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20'
                          : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/25'
                      }`}
                    >
                      {settlingId === bill.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : bill.is_my_share_paid ? (
                        <CheckCircle className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      )}
                      <span>{bill.is_my_share_paid ? 'Paid (Undo)' : `Pay My Share (₹${myShare})`}</span>
                    </button>
                  </div>
                )}

                {/* Participants Grid (If I Paid OR if there are other friends in a 3+ split) */}
                {bill.participants && bill.participants.length > 0 && (
                  <div className="mt-3.5">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      <span>
                        {isUserPayer
                          ? 'Friends Shares (Tick to mark money received):'
                          : 'Other Friends in this Split:'}
                      </span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {bill.participants.map((p) => {
                        const share = parseFloat(p.share_amount || 0);

                        return (
                          <button
                            key={p.id}
                            type="button"
                            disabled={!isUserPayer || settlingId === p.id}
                            onClick={() => isUserPayer && handleParticipantClick(p, bill)}
                            className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                              p.is_paid
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                                : 'border-white/10 bg-white/5 text-slate-300 hover:border-amber-500/50 hover:bg-white/10'
                            } ${settlingId === p.id ? 'opacity-60 cursor-wait' : ''} ${
                              !isUserPayer ? 'cursor-default' : ''
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <div className="flex-shrink-0">
                                {settlingId === p.id ? (
                                  <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
                                ) : p.is_paid ? (
                                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                                ) : (
                                  <div className="w-5 h-5 rounded-md border-2 border-amber-400/80 flex items-center justify-center hover:bg-amber-400/20 transition-colors" />
                                )}
                              </div>
                              <div className="truncate">
                                <p className="text-xs font-bold text-white truncate">{p.participant_name}</p>
                                <p className="text-[10px] text-slate-400">
                                  {isUserPayer
                                    ? p.is_paid
                                      ? `✓ Paid to ${bill.account_name || 'Bank'}`
                                      : `Tap to mark received`
                                    : p.is_paid
                                    ? `✓ Paid to ${bill.paid_by_name}`
                                    : `Owes ${bill.paid_by_name}`}
                                </p>
                              </div>
                            </div>

                            <div className="text-right flex-shrink-0 ml-2">
                              <span className="text-xs sm:text-sm font-black font-mono-numbers text-amber-300">
                                {currency}{share.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pay My Share Modal */}
      <PayMyShareModal
        isOpen={Boolean(payShareTargetBill)}
        onClose={() => setPayShareTargetBill(null)}
        onConfirm={onPayMyShare}
        bill={payShareTargetBill}
        accounts={accounts}
      />

      {/* GPay 1-Click Net Settle Friend Modal */}
      <SettleFriendModal
        isOpen={Boolean(settleFriendTarget)}
        onClose={() => setSettleFriendTarget(null)}
        onSettle={onSettleFriend}
        friendBalance={settleFriendTarget}
        accounts={accounts}
      />

      {/* Mark Unpaid Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(unpaidTarget)}
        onClose={() => {
          if (!settlingId) setUnpaidTarget(null);
        }}
        onConfirm={async () => {
          if (!unpaidTarget || settlingId) return;
          try {
            if (unpaidTarget.isMyShare) {
              setSettlingId(unpaidTarget.bill.id);
              await onPayMyShare({
                bill_id: unpaidTarget.bill.id,
                paying_account_id: unpaidTarget.bill.my_share_account_id || accounts[0]?.id,
                is_paid: false,
              });
            } else {
              setSettlingId(unpaidTarget.p.id);
              await onTogglePayment(unpaidTarget.p.id, false, unpaidTarget.bill.account_id);
            }
            setUnpaidTarget(null);
          } finally {
            setSettlingId(null);
          }
        }}
        title="Mark as Unpaid"
        message={
          unpaidTarget?.isMyShare
            ? `Mark your share of ₹${parseFloat(unpaidTarget.bill?.my_share || 0).toLocaleString('en-IN')} to ${unpaidTarget.bill?.paid_by_name} as unpaid? This will reverse the debit.`
            : `Mark ${unpaidTarget?.p?.participant_name}'s payment as unpaid? This will reverse the credit to ${unpaidTarget?.bill?.account_name || 'your bank account'}.`
        }
        itemTitle={unpaidTarget?.isMyShare ? `Share for ${unpaidTarget.bill?.title}` : unpaidTarget?.p?.participant_name}
        itemAmount={
          unpaidTarget?.isMyShare
            ? parseFloat(unpaidTarget.bill?.my_share || 0)
            : unpaidTarget ? parseFloat(unpaidTarget.p.share_amount) : undefined
        }
        confirmText="Mark Unpaid"
        variant="warning"
        loading={Boolean(settlingId)}
      />

      {/* Delete Split Bill Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteBillTarget)}
        onClose={() => {
          if (!deletingBillId) setDeleteBillTarget(null);
        }}
        onConfirm={async () => {
          if (!deleteBillTarget || deletingBillId) return;
          setDeletingBillId(deleteBillTarget.id);
          try {
            await onDeleteSplitBill(deleteBillTarget.id);
            setDeleteBillTarget(null);
          } finally {
            setDeletingBillId(null);
          }
        }}
        title="Delete Split Bill"
        message={
          (deleteBillTarget?.payer_type || 'user') === 'user'
            ? `Permanently delete "${deleteBillTarget?.title}"? This will delete this outing, remove its transaction from your financial ledger, and refund ₹${parseFloat(deleteBillTarget?.total_amount || 0).toLocaleString('en-IN')} back to your bank account.`
            : `Permanently delete "${deleteBillTarget?.title}"? This will remove this outing and any linked transactions.`
        }
        itemTitle={deleteBillTarget?.title}
        itemAmount={deleteBillTarget ? parseFloat(deleteBillTarget.total_amount || 0) : undefined}
        confirmText="Delete Split Bill"
        variant="danger"
        loading={Boolean(deletingBillId)}
      />

      {/* Edit Split Bill Modal */}
      <EditSplitModal
        isOpen={Boolean(editBillTarget)}
        onClose={() => setEditBillTarget(null)}
        onUpdate={onUpdateSplitBill}
        splitBill={editBillTarget}
      />
    </div>
  );
};
