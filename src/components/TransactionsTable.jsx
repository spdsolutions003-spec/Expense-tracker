import React, { useState } from 'react';
import {
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRightLeft,
  Calendar,
  Tag,
  CreditCard,
  FileText,
  Trash2,
  Edit3,
  Loader2,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';
import { EditTransactionModal } from './Modals/EditTransactionModal';

export const TransactionsTable = ({
  transactions = [],
  accounts = [],
  categories = [],
  selectedFilter,
  onSelectFilter,
  onUpdateTransaction,
  onDeleteTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const currency = '₹';

  // Reliable clean calendar date extractor: always returns YYYY-MM-DD
  // Handles plain "YYYY-MM-DD" without timezone shift, and converts ISO/UTC timestamps
  // to the user's local calendar date (e.g. 2026-11-27T18:30:00Z -> 2026-11-28 in IST).
  const getCleanDateStr = (val) => {
    if (!val) return '';
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return val;
    }
    const d = new Date(val);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatCalendarDate = (val, options) => {
    if (!val) return '';
    const dateStr = getCleanDateStr(val);
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    return d.toLocaleDateString(undefined, options);
  };

  const getTodayStr = () => getCleanDateStr(new Date());
  const getYesterdayStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getCleanDateStr(d);
  };

  const matchesDateFilter = (txDate, filterDate) => {
    if (!filterDate) return true;
    if (!txDate) return false;
    return getCleanDateStr(txDate) === filterDate;
  };

  const filtered = transactions.filter((t) => {
    const matchesFilter =
      selectedFilter === 'all' ||
      (selectedFilter === 'income' && t.type === 'income') ||
      (selectedFilter === 'expense' && t.type === 'expense') ||
      (selectedFilter === 'transfer' && t.type === 'transfer');

    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      t.title?.toLowerCase().includes(searchLower) ||
      t.notes?.toLowerCase().includes(searchLower) ||
      t.tags?.toLowerCase().includes(searchLower) ||
      t.category_name?.toLowerCase().includes(searchLower);

    const matchesDate = matchesDateFilter(t.transaction_date, selectedDateFilter);

    return matchesFilter && matchesSearch && matchesDate;
  });

  const dayIncome = filtered
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + parseFloat(t.amount || 0), 0);
  const dayExpense = filtered
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + parseFloat(t.amount || 0), 0);
  const dayNet = dayIncome - dayExpense;

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-5 sm:p-6 shadow-xl">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-lg font-black text-white tracking-tight">Financial Ledger & Notes</h2>
          <p className="text-xs text-slate-400">Detailed record of credits, debits with reasons, and vault deposits.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoComplete="off"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 w-36 sm:w-52"
            />
          </div>

          {/* Type Filters */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold">
            <button
              onClick={() => onSelectFilter('all')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                selectedFilter === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onSelectFilter('income')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                selectedFilter === 'income' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Credits (+)
            </button>
            <button
              onClick={() => onSelectFilter('expense')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                selectedFilter === 'expense' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Debits (-)
            </button>
            <button
              onClick={() => onSelectFilter('transfer')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                selectedFilter === 'transfer' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Vault (⇄)
            </button>
          </div>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 pb-3 border-b border-white/5 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1 mr-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>Filter by Day:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedDateFilter('')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              !selectedDateFilter
                ? 'border-indigo-500 bg-indigo-500/25 text-white shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            All Dates
          </button>
          <button
            type="button"
            onClick={() => setSelectedDateFilter(getTodayStr())}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              selectedDateFilter === getTodayStr()
                ? 'border-emerald-500 bg-emerald-500/25 text-emerald-300 shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setSelectedDateFilter(getYesterdayStr())}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              selectedDateFilter === getYesterdayStr()
                ? 'border-cyan-500 bg-cyan-500/25 text-cyan-300 shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            Yesterday
          </button>
        </div>

        {/* Custom Specific Date Picker */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            autoComplete="off"
            value={selectedDateFilter}
            onChange={(e) => setSelectedDateFilter(e.target.value)}
            className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
          />
          {selectedDateFilter && (
            <button
              type="button"
              onClick={() => setSelectedDateFilter('')}
              className="text-[11px] text-slate-400 hover:text-rose-400 font-bold cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Date Filter Summary Badge if a date is selected */}
      {selectedDateFilter && (
        <div className="mt-3 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex flex-wrap items-center justify-between gap-2 text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">
              Transactions for {formatCalendarDate(selectedDateFilter, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}:
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-bold">
              {filtered.length} Items
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono-numbers">
            <span className="text-emerald-400 font-bold">+₹{dayIncome.toLocaleString('en-IN')}</span>
            <span className="text-rose-400 font-bold">-₹{dayExpense.toLocaleString('en-IN')}</span>
            <span className={`font-black ${dayNet >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
              Net: {dayNet >= 0 ? '+₹' : '-₹'}{Math.abs(dayNet).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      )}

      {/* Transactions 2-in-a-Row Responsive Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 px-4">
          <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-300">No transactions match your search</p>
          <p className="text-xs text-slate-500 mt-1">Try switching filters or add a new transaction using the top buttons.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {filtered.map((t) => {
            const isIncome = t.type === 'income';
            const isExpense = t.type === 'expense';
            const isTransfer = t.type === 'transfer';
            const amount = parseFloat(t.amount);

            return (
              <div
                key={t.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-2.5 shadow-sm"
              >
                {/* Top: Icon + Title + Category + Edit & Delete Actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`p-2 rounded-xl flex-shrink-0 mt-0.5 ${
                        isIncome
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : isExpense
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {isIncome && <ArrowUpRight className="w-3.5 h-3.5" />}
                      {isExpense && <ArrowDownRight className="w-3.5 h-3.5" />}
                      {isTransfer && <ArrowRightLeft className="w-3.5 h-3.5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs sm:text-sm font-bold text-white truncate leading-tight">
                          {t.title}
                        </p>
                        {t.category_name && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.2 rounded-md truncate"
                            style={{
                              backgroundColor: `${t.category_color || '#6366f1'}20`,
                              color: t.category_color || '#818cf8',
                              border: `1px solid ${t.category_color || '#6366f1'}40`,
                            }}
                          >
                            {t.category_name}
                          </span>
                        )}
                      </div>

                      {t.notes && (
                        <p className="text-[11px] text-slate-300 italic mt-0.5 truncate">
                          "{t.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons: Edit & Delete */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {onUpdateTransaction && (
                      <button
                        type="button"
                        onClick={() => setTransactionToEdit(t)}
                        className="p-1 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors cursor-pointer"
                        title="Edit transaction category, title, notes"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {onDeleteTransaction && (
                      <button
                        type="button"
                        disabled={isDeleting && transactionToDelete?.id === t.id}
                        onClick={() => setTransactionToDelete(t)}
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex-shrink-0 cursor-pointer"
                        title="Delete transaction"
                      >
                        {isDeleting && transactionToDelete?.id === t.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Bottom: Metadata & Amount */}
                <div className="flex items-end justify-between gap-2 pt-2 border-t border-white/5 text-[11px]">
                  <div className="space-y-0.5 text-slate-400 truncate">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {formatCalendarDate(t.transaction_date)}
                      </span>
                      <span>•</span>
                      <span className="truncate flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-slate-500" />
                        {isTransfer
                          ? `${t.account_name} ➔ ${t.to_account_name || 'Vault'}`
                          : t.account_name || 'Wallet'}
                      </span>
                    </div>
                    {t.tags && (
                      <span className="text-[10px] text-indigo-300 truncate block">
                        #{t.tags}
                      </span>
                    )}
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span
                      className={`text-sm sm:text-base font-extrabold font-mono-numbers block ${
                        isIncome
                          ? 'text-emerald-400'
                          : isExpense
                          ? 'text-rose-400'
                          : 'text-cyan-400'
                      }`}
                    >
                      {isIncome && '+ '}
                      {isExpense && '- '}
                      {isTransfer && '⇄ '}
                      {currency}
                      {amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase font-semibold">
                      {isIncome ? 'Credit' : isExpense ? 'Debit' : 'Transfer'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        isOpen={Boolean(transactionToEdit)}
        onClose={() => setTransactionToEdit(null)}
        onUpdate={onUpdateTransaction}
        transaction={transactionToEdit}
        categories={categories}
        accounts={accounts}
      />

      {/* Sleek React Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(transactionToDelete)}
        onClose={() => {
          if (!isDeleting) setTransactionToDelete(null);
        }}
        onConfirm={async () => {
          if (!transactionToDelete || isDeleting) return;
          setIsDeleting(true);
          try {
            await onDeleteTransaction(transactionToDelete.id);
            setTransactionToDelete(null);
          } catch (err) {
            console.error('Failed to delete transaction:', err);
          } finally {
            setIsDeleting(false);
          }
        }}
        title="Delete Transaction?"
        message={
          transactionToDelete ? (
            <>
              Are you sure you want to delete{' '}
              <strong className="text-white">"{transactionToDelete.title}"</strong> (
              <span className="font-mono-numbers text-rose-300">
                ₹{parseFloat(transactionToDelete.amount).toLocaleString('en-IN')}
              </span>
              )? This will automatically adjust your bank account balance back.
            </>
          ) : (
            'Are you sure you want to delete this transaction?'
          )
        }
        confirmText="Yes, Delete Transaction"
        confirmVariant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};
