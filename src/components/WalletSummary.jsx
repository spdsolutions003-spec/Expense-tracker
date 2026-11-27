import React, { useState } from 'react';
import {
  CreditCard,
  TrendingUp,
  PlusCircle,
  Building2,
  HandHeart,
  Split,
  Pencil,
  ArrowRightLeft,
  ChevronDown,
} from 'lucide-react';

export const WalletSummary = ({
  summary = {},
  accounts = [],
  loanSummary = {},
  splitSummary = {},
  selectedAccountFilter,
  onSelectAccountFilter,
  onOpenTransfer,
  onOpenAddAccount,
  onEditAccount,
}) => {
  const currency = '₹';
  const totalNetWorth = summary.totalNetWorth || 0;
  const accountCount = accounts.length || 0;
  const [selectedBankId, setSelectedBankId] = useState('all');

  // Accounts to display based on dropdown selection
  const displayedAccounts =
    selectedBankId === 'all'
      ? accounts
      : accounts.filter((a) => a.id.toString() === selectedBankId.toString());

  return (
    <div className="space-y-4">
      {/* If 0 accounts, show action banner */}
      {accountCount === 0 && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-emerald-900/30 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">No Bank Accounts Linked Yet</p>
              <p className="text-xs text-slate-300">Set up your Bank Account to start crediting income and debits!</p>
            </div>
          </div>
          <button
            onClick={onOpenAddAccount}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition-all self-start sm:self-auto active:scale-95 flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Add Your Bank Account</span>
          </button>
        </div>
      )}

      {/* Top Hero Cards: Total Net Worth + Pending to Get Back */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. TOTAL COMBINED NET WORTH */}
        <div
          onClick={() => onSelectAccountFilter('all')}
          className={`relative overflow-hidden rounded-3xl p-5 sm:p-6 cursor-pointer transition-all duration-300 border md:col-span-2 ${selectedAccountFilter === 'all'
            ? 'border-indigo-500/80 bg-gradient-to-br from-[#1e1b4b] via-[#17133b] to-[#0f1123] shadow-2xl shadow-indigo-500/20 scale-[1.005]'
            : 'border-white/10 bg-[#12162b]/80 hover:border-white/20'
            }`}
        >
          <div className="absolute -top-12 -right-12 w-44 h-44 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Total Net Worth</p>
                <p className="text-[11px] text-slate-400">Combined balance across your bank accounts</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTransfer();
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition-all active:scale-95"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Transfer</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenAddAccount();
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition-all active:scale-95"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Bank</span>
              </button>
            </div>
          </div>

          <div className="mt-4 sm:mt-5 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-indigo-400">{currency}</span>
            <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono-numbers">
              {totalNetWorth.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
            <span>Total Accounts: <strong className="text-indigo-300">{accountCount} Linked</strong></span>
            <span>Available Balance: <strong className="text-emerald-400">{currency}{totalNetWorth.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></span>
          </div>
        </div>

        {/* 2. PENDING MONEY TO GET BACK */}
        <div className="relative overflow-hidden rounded-3xl p-5 border border-white/10 bg-[#12162b]/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-400">
                  <HandHeart className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-purple-300 uppercase tracking-wider">Pending Money</p>
              </div>
              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md">
                To Collect
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <HandHeart className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Lent to Friends:</span>
                </span>
                <span className="font-bold text-indigo-300 font-mono-numbers">
                  {currency}{(loanSummary.totalPending || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Split className="w-3.5 h-3.5 text-amber-400" />
                  <span>Party Outing Splits:</span>
                </span>
                <span className="font-bold text-amber-300 font-mono-numbers">
                  {currency}{(splitSummary.totalOwedToMe || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 mt-2">Tracked in Helping Hand & Split Manager</p>
        </div>
      </div>

      {/* Your Bank Accounts Section with Dropdown */}
      <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider">
                Your Bank Accounts
              </h3>
              <p className="text-[10px] text-slate-400">Select an account from the dropdown</p>
            </div>
          </div>

          {/* Bank Dropdown Selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <select
                value={selectedBankId}
                onChange={(e) => setSelectedBankId(e.target.value)}
                className="w-full appearance-none px-3.5 py-2 pr-8 rounded-xl bg-white/5 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="all" className="bg-[#141829]">
                  Show All Bank Accounts ({accountCount})
                </option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id} className="bg-[#141829]">
                    {acc.account_name} — {currency}{parseFloat(acc.balance).toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              onClick={onOpenAddAccount}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center flex-shrink-0"
              title="Add a new bank account"
            >
              <PlusCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selected Bank Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3.5">
          {displayedAccounts.map((acc) => {
            const isMain = acc.account_type === 'main';
            const bal = parseFloat(acc.balance || 0);

            return (
              <div
                key={acc.id}
                className="group relative p-4 rounded-2xl border border-white/10 bg-[#141829] hover:border-indigo-500/40 transition-all shadow-md"
              >
                {/* Top Row: Name + Edit Pencil */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 flex-shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>

                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate" title={acc.account_name}>
                        {acc.account_name}
                      </p>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {isMain ? 'Primary / Salary' : 'Savings / Bank'}
                      </span>
                    </div>
                  </div>

                  {/* Edit Pencil Button */}
                  <button
                    onClick={() => onEditAccount(acc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                    title="Rename or Edit Bank"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Balance */}
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-[11px] text-slate-400">Available:</span>
                  <span className="text-base font-extrabold font-mono-numbers text-white">
                    {currency}{bal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {acc.notes && (
                  <p className="text-[10px] text-slate-400 italic mt-1 truncate">"{acc.notes}"</p>
                )}

                {/* Transfer shortcut */}
                <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between">
                  <button
                    onClick={() => onOpenTransfer()}
                    className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
                  >
                    <ArrowRightLeft className="w-3 h-3" />
                    <span>Transfer to/from</span>
                  </button>
                  <button
                    onClick={() => onEditAccount(acc)}
                    className="text-[10px] text-slate-400 hover:text-white"
                  >
                    Edit / Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};