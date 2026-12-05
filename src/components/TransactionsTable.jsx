import React, { useState, useEffect } from 'react';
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
  Sparkles,
  Building2,
  X,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';
import { EditTransactionModal } from './Modals/EditTransactionModal';

export const TransactionsTable = ({
  transactions = [],
  accounts = [],
  categories = [],
  selectedAccountId = 'all',
  onSelectAccountId,
  selectedFilter,
  onSelectFilter,
  onUpdateTransaction,
  onDeleteTransaction,
  onCleanDuplicates,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [datePeriod, setDatePeriod] = useState('week'); // 'week' | 'month' | 'today' | 'yesterday' | 'all' | 'custom'
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const currency = '₹';

  useEffect(() => {
    setCurrentPage(1);
  }, [datePeriod, selectedDateFilter, selectedFilter, searchTerm, selectedAccountId, pageSize]);

  const isBankSpecific = selectedAccountId && selectedAccountId !== 'all';
  const currentSelectedAccount = isBankSpecific
    ? accounts.find((a) => a.id.toString() === selectedAccountId.toString())
    : null;

  // Reliable clean calendar date extractor: always returns YYYY-MM-DD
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
  const getWeekBoundsStr = () => {
    const now = new Date();
    const day = now.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    return { start: getCleanDateStr(mon), end: getCleanDateStr(sun) };
  };
  const getMonthBoundsStr = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start: getCleanDateStr(start), end: getCleanDateStr(end) };
  };

  const weekBounds = getWeekBoundsStr();
  const monthBounds = getMonthBoundsStr();

  const matchesDateFilter = (txDate) => {
    if (datePeriod === 'all') return true;
    if (!txDate) return false;
    const txStr = getCleanDateStr(txDate);
    if (!txStr) return false;

    if (datePeriod === 'custom') {
      return !selectedDateFilter || txStr === selectedDateFilter;
    }
    if (datePeriod === 'today') return txStr === getTodayStr();
    if (datePeriod === 'yesterday') return txStr === getYesterdayStr();
    if (datePeriod === 'week') return txStr >= weekBounds.start && txStr <= weekBounds.end;
    if (datePeriod === 'month') return txStr >= monthBounds.start && txStr <= monthBounds.end;
    return true;
  };

  const filtered = transactions.filter((t) => {
    const matchesType =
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
      t.category_name?.toLowerCase().includes(searchLower) ||
      t.account_name?.toLowerCase().includes(searchLower);

    const matchesDate = matchesDateFilter(t.transaction_date);

    return matchesType && matchesSearch && matchesDate;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedTransactions = filtered.slice(startIndex, startIndex + pageSize);

  // Calculate credits, debits & net for visible items (with transfer direction awareness for selected bank)
  let calculatedCredits = 0;
  let calculatedDebits = 0;

  filtered.forEach((t) => {
    const amt = parseFloat(t.amount) || 0;
    if (t.type === 'income') {
      calculatedCredits += amt;
    } else if (t.type === 'expense') {
      calculatedDebits += amt;
    } else if (t.type === 'transfer') {
      if (isBankSpecific) {
        if (t.account_id && t.account_id.toString() === selectedAccountId.toString()) {
          calculatedDebits += amt; // Money transferred out of this account
        } else if (t.to_account_id && t.to_account_id.toString() === selectedAccountId.toString()) {
          calculatedCredits += amt; // Money transferred into this account
        }
      }
    }
  });

  const calculatedNet = calculatedCredits - calculatedDebits;

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-5 sm:p-6 shadow-xl space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Financial Ledger & Notes</span>
              {isBankSpecific && currentSelectedAccount && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                  {currentSelectedAccount.account_name}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400">Detailed record of credits, debits, and vault transfers.</p>
          </div>
          {onCleanDuplicates && (
            <button
              type="button"
              onClick={onCleanDuplicates}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm"
              title="Remove any duplicate transactions and auto-heal bank account balances"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Clean Duplicates & Sync Ledger</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoComplete="off"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 w-36 sm:w-52"
            />
          </div>

          {/* Type Filters */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold">
            <button
              onClick={() => onSelectFilter('all')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${selectedFilter === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
            >
              All
            </button>
            <button
              onClick={() => onSelectFilter('income')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${selectedFilter === 'income' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
            >
              Credits (+)
            </button>
            <button
              onClick={() => onSelectFilter('expense')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${selectedFilter === 'expense' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
            >
              Debits (-)
            </button>
            <button
              onClick={() => onSelectFilter('transfer')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${selectedFilter === 'transfer' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
            >
              Vault (⇄)
            </button>
          </div>
        </div>
      </div>

      {/* Quick Bank Account Selector Pills */}
      {accounts.length > 0 && onSelectAccountId && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1 mr-1 flex-shrink-0">
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Bank:</span>
          </span>
          <button
            type="button"
            onClick={() => onSelectAccountId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${!isBankSpecific
                ? 'border-indigo-500 bg-indigo-500/25 text-white shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
          >
            All Bank Accounts ({accounts.length})
          </button>
          {accounts.map((acc) => {
            const isThisBank = isBankSpecific && selectedAccountId.toString() === acc.id.toString();
            const bal = parseFloat(acc.balance || 0);
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => onSelectAccountId(isThisBank ? 'all' : acc.id.toString())}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${isThisBank
                    ? 'border-indigo-500 bg-indigo-500/30 text-white shadow-md ring-1 ring-indigo-500'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
              >
                <span>{acc.account_name}</span>
                <span className={`text-[10px] font-mono font-bold ${bal < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {currency}{bal.toLocaleString('en-IN')}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Dedicated Bank Account Ledger Banner & Calculated Totals (Shown when a particular bank is clicked) */}
      {isBankSpecific && currentSelectedAccount && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-[#141829] border border-indigo-500/30 shadow-lg space-y-3 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-black text-white">{currentSelectedAccount.account_name}</h3>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {currentSelectedAccount.account_type === 'main' ? 'Primary / Salary' : 'Savings / Bank'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Showing all transactions & calculated totals for this specific bank account
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectAccountId && onSelectAccountId('all')}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white border border-white/15 text-xs font-bold transition-all self-start sm:self-auto flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Show All Accounts</span>
            </button>
          </div>

          {/* 4 KPI Metric Cards: Credits (+), Debits (-), Net Calculated, Available Balance */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <p className="text-[10px] text-emerald-400 font-bold uppercase">Total Credits (+)</p>
              <p className="text-sm sm:text-base font-black text-emerald-300 font-mono-numbers mt-0.5">
                +{currency}{(currentSelectedAccount.total_credits ?? calculatedCredits).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <p className="text-[10px] text-rose-400 font-bold uppercase">Total Debits (-)</p>
              <p className="text-sm sm:text-base font-black text-rose-300 font-mono-numbers mt-0.5">
                -{currency}{(currentSelectedAccount.total_debits ?? calculatedDebits).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
              <p className="text-[10px] text-cyan-400 font-bold uppercase">Net Calculation</p>
              <p className={`text-sm sm:text-base font-black font-mono-numbers mt-0.5 ${(currentSelectedAccount.net_flow ?? calculatedNet) >= 0 ? 'text-cyan-300' : 'text-rose-300'
                }`}>
                {(currentSelectedAccount.net_flow ?? calculatedNet) >= 0 ? '+ ' : '- '}
                {currency}{Math.abs(currentSelectedAccount.net_flow ?? calculatedNet).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30">
              <p className="text-[10px] text-indigo-300 font-bold uppercase">Available Balance</p>
              <p className={`text-sm sm:text-base font-black font-mono-numbers mt-0.5 ${parseFloat(currentSelectedAccount.balance || 0) < 0 ? 'text-rose-400' : 'text-white'
                }`}>
                {currency}{parseFloat(currentSelectedAccount.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Date Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-2 border-b border-white/5 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1 mr-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>Period:</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedDateFilter('');
              setDatePeriod('week');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${datePeriod === 'week'
                ? 'border-cyan-500 bg-cyan-500/25 text-cyan-200 shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedDateFilter('');
              setDatePeriod('month');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${datePeriod === 'month'
                ? 'border-indigo-500 bg-indigo-500/25 text-white shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
          >
            This Month
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedDateFilter('');
              setDatePeriod('today');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${datePeriod === 'today'
                ? 'border-emerald-500 bg-emerald-500/25 text-emerald-300 shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedDateFilter('');
              setDatePeriod('yesterday');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${datePeriod === 'yesterday'
                ? 'border-amber-500 bg-amber-500/25 text-amber-300 shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
          >
            Yesterday
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedDateFilter('');
              setDatePeriod('all');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${datePeriod === 'all'
                ? 'border-indigo-500 bg-indigo-500/25 text-white shadow-sm'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
          >
            All Dates
          </button>
        </div>

        {/* Custom Date Picker & Page Size */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            autoComplete="off"
            value={selectedDateFilter}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedDateFilter(val);
              setDatePeriod(val ? 'custom' : 'week');
            }}
            className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
          />
          {datePeriod === 'custom' && selectedDateFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedDateFilter('');
                setDatePeriod('week');
              }}
              className="text-[11px] text-slate-400 hover:text-rose-400 font-bold cursor-pointer"
            >
              Reset
            </button>
          )}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            title="Transactions per page"
          >
            <option value={10} className="bg-[#12162b]">10 / page</option>
            <option value={20} className="bg-[#12162b]">20 / page</option>
            <option value={50} className="bg-[#12162b]">50 / page</option>
          </select>
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex flex-wrap items-center justify-between gap-2 text-xs animate-in fade-in">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-white">
            {datePeriod === 'week' && `This Week (${formatCalendarDate(weekBounds.start, { month: 'short', day: 'numeric' })} – ${formatCalendarDate(weekBounds.end, { month: 'short', day: 'numeric' })})`}
            {datePeriod === 'month' && `This Month (${formatCalendarDate(monthBounds.start, { month: 'long', year: 'numeric' })})`}
            {datePeriod === 'today' && `Today (${formatCalendarDate(getTodayStr(), { weekday: 'short', month: 'short', day: 'numeric' })})`}
            {datePeriod === 'yesterday' && `Yesterday (${formatCalendarDate(getYesterdayStr(), { weekday: 'short', month: 'short', day: 'numeric' })})`}
            {datePeriod === 'custom' && `Transactions for ${formatCalendarDate(selectedDateFilter, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}`}
            {datePeriod === 'all' && 'All Recorded Dates'}
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-bold">
            {filtered.length} {filtered.length === 1 ? 'Item' : 'Items'}
          </span>
          {searchTerm && datePeriod !== 'all' && (
            <button
              type="button"
              onClick={() => setDatePeriod('all')}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 cursor-pointer"
            >
              Search All Dates
            </button>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-numbers">
          <span className="text-emerald-400 font-bold">+{currency}{calculatedCredits.toLocaleString('en-IN')}</span>
          <span className="text-rose-400 font-bold">-{currency}{calculatedDebits.toLocaleString('en-IN')}</span>
          <span className={`font-black ${calculatedNet >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            Net: {calculatedNet >= 0 ? '+ ' : '- '}{currency}{Math.abs(calculatedNet).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Transactions 2-in-a-Row Responsive Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 px-4 space-y-3">
          <FileText className="w-10 h-10 text-slate-600 mx-auto" />
          <div>
            <p className="text-sm font-semibold text-slate-300">
              {isBankSpecific && currentSelectedAccount
                ? `No transactions found for ${currentSelectedAccount.account_name}`
                : datePeriod === 'week'
                  ? 'No transactions recorded in This Week yet'
                  : 'No transactions match your search'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {datePeriod === 'week'
                ? 'Switch to This Month or All Dates to view older records.'
                : 'Try switching filters or add a new transaction using the top buttons.'}
            </p>
          </div>
          {datePeriod !== 'all' && (
            <div className="flex items-center justify-center gap-2">
              {datePeriod !== 'month' && (
                <button
                  type="button"
                  onClick={() => setDatePeriod('month')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-200 text-xs font-bold cursor-pointer"
                >
                  Show This Month
                </button>
              )}
              <button
                type="button"
                onClick={() => setDatePeriod('all')}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-slate-200 text-xs font-bold cursor-pointer"
              >
                Show All Dates
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            {paginatedTransactions.map((t) => {
            const isIncome = t.type === 'income';
            const isExpense = t.type === 'expense';
            const isTransfer = t.type === 'transfer';
            const parsedAmt = parseFloat(t.amount);
            const amount = isNaN(parsedAmt) ? 0 : parsedAmt;
            const displayTitle = t.title?.startsWith('enc:v1:')
              ? (t.category_name ? `${t.category_name} Expense` : `Transaction #${t.id}`)
              : (t.title || 'Untitled');
            const displayAccountName = t.account_name?.startsWith('enc:v1:')
              ? 'Bank Account'
              : (t.account_name || 'Wallet');
            const displayNotes = t.notes?.startsWith('enc:v1:') ? '' : t.notes;

            // Transfer direction for selected bank account
            const isTransferOut = isBankSpecific && isTransfer && t.account_id && t.account_id.toString() === selectedAccountId.toString();
            const isTransferIn = isBankSpecific && isTransfer && t.to_account_id && t.to_account_id.toString() === selectedAccountId.toString();

            return (
              <div
                key={t.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between gap-2.5 shadow-sm"
              >
                {/* Top: Icon + Title + Category + Edit & Delete Actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`p-2 rounded-xl flex-shrink-0 mt-0.5 ${isIncome || isTransferIn
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : isExpense || isTransferOut
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        }`}
                    >
                      {(isIncome || isTransferIn) && <ArrowDownRight className="w-3.5 h-3.5" />}
                      {(isExpense || isTransferOut) && <ArrowUpRight className="w-3.5 h-3.5" />}
                      {isTransfer && !isBankSpecific && <ArrowRightLeft className="w-3.5 h-3.5" />}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs sm:text-sm font-bold text-white truncate leading-tight">
                          {displayTitle}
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
                        {isTransferIn && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Transfer In
                          </span>
                        )}
                        {isTransferOut && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Transfer Out
                          </span>
                        )}
                      </div>

                      {displayNotes && (
                        <p className="text-[11px] text-slate-300 italic mt-0.5 truncate">
                          "{displayNotes}"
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
                        title="Edit transaction"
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
                          ? `${displayAccountName} ➔ ${t.to_account_name || 'Vault'}`
                          : displayAccountName}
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
                      className={`text-sm sm:text-base font-extrabold font-mono-numbers block ${isIncome || isTransferIn
                          ? 'text-emerald-400'
                          : isExpense || isTransferOut
                            ? 'text-rose-400'
                            : 'text-cyan-400'
                        }`}
                    >
                      {(isIncome || isTransferIn) && '+ '}
                      {(isExpense || isTransferOut) && '- '}
                      {isTransfer && !isBankSpecific && '⇄ '}
                      {currency}
                      {amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase font-semibold">
                      {isIncome || isTransferIn
                        ? 'Credit'
                        : isExpense || isTransferOut
                          ? 'Debit'
                          : 'Transfer'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          </div>

          {/* Pagination Controls */}
          {filtered.length > pageSize && (
            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400 font-mono">
                Showing <strong className="text-white">{startIndex + 1}</strong>–
                <strong className="text-white">{Math.min(startIndex + pageSize, filtered.length)}</strong> of{' '}
                <strong className="text-white">{filtered.length}</strong>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-bold cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push(`gap-${p}`);
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item) =>
                    typeof item === 'string' ? (
                      <span key={item} className="px-1.5 text-slate-500">
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCurrentPage(item)}
                        className={`min-w-[30px] px-2 py-1.5 rounded-xl border font-bold font-mono cursor-pointer transition-all ${
                          item === safePage
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-bold cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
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

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(transactionToDelete)}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${transactionToDelete?.title || 'this transaction'}"? The bank account balance will be automatically adjusted.`}
        confirmText="Delete"
        isDanger={true}
        isLoading={isDeleting}
        onClose={() => setTransactionToDelete(null)}
        onConfirm={async () => {
          if (!transactionToDelete) return;
          setIsDeleting(true);
          try {
            await onDeleteTransaction(transactionToDelete.id);
            setTransactionToDelete(null);
          } finally {
            setIsDeleting(false);
          }
        }}
      />
    </div>
  );
};
