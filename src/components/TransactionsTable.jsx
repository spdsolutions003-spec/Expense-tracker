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
  Loader2,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';

export const TransactionsTable = ({
  transactions = [],
  accounts = [],
  selectedFilter,
  onSelectFilter,
  onDeleteTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const currency = '₹';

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

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-6 shadow-xl">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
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
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedFilter === 'all' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onSelectFilter('income')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedFilter === 'income' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Credits (+)
            </button>
            <button
              onClick={() => onSelectFilter('expense')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedFilter === 'expense' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Debits (-)
            </button>
            <button
              onClick={() => onSelectFilter('transfer')}
              className={`px-3 py-1 rounded-lg transition-all ${
                selectedFilter === 'transfer' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Vault (⇄)
            </button>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 px-4">
          <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-300">No transactions match your search</p>
          <p className="text-xs text-slate-500 mt-1">Try switching filters or add a new transaction using the top buttons.</p>
        </div>
      ) : (
        <div className="divide-y divide-white/5 mt-2">
          {filtered.map((t) => {
            const isIncome = t.type === 'income';
            const isExpense = t.type === 'expense';
            const isTransfer = t.type === 'transfer';
            const amount = parseFloat(t.amount);

            return (
              <div
                key={t.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] px-2 rounded-xl transition-colors"
              >
                {/* Left: Icon & Details */}
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2.5 rounded-xl flex-shrink-0 mt-0.5 ${
                      isIncome
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isExpense
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    }`}
                  >
                    {isIncome && <ArrowUpRight className="w-4 h-4" />}
                    {isExpense && <ArrowDownRight className="w-4 h-4" />}
                    {isTransfer && <ArrowRightLeft className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white leading-tight">{t.title}</p>
                      {t.category_name && (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md"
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

                    {/* Notes (User explicitly requested notes to know debits) */}
                    {t.notes && (
                      <p className="text-xs text-slate-300 mt-0.5 italic flex items-center gap-1">
                        <span className="text-slate-500 font-normal">Note:</span> "{t.notes}"
                      </p>
                    )}

                    {/* Metadata tags & dates */}
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {new Date(t.transaction_date).toLocaleDateString()}
                      </span>

                      <span>•</span>

                      <span className="flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-slate-500" />
                        {isTransfer
                          ? `${t.account_name} ➔ ${t.to_account_name || 'Safety Vault'}`
                          : t.account_name || 'Primary Wallet'}
                      </span>

                      {t.tags && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1 text-indigo-300">
                            <Tag className="w-3 h-3 text-indigo-400" />
                            {t.tags}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Amount with +/- and Delete Action */}
                <div className="sm:text-right flex items-center justify-between sm:justify-end gap-3 pl-10 sm:pl-0">
                  <div className="text-right">
                    <span
                      className={`text-base font-extrabold font-mono-numbers block ${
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

                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      {isIncome ? 'Credit' : isExpense ? 'Debit' : 'Vault Transfer'}
                    </span>
                  </div>

                  {onDeleteTransaction && (
                    <button
                      type="button"
                      disabled={isDeleting && transactionToDelete?.id === t.id}
                      onClick={() => setTransactionToDelete(t)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                      title="Delete this transaction and adjust balance"
                    >
                      {isDeleting && transactionToDelete?.id === t.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sleek React Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(transactionToDelete)}
        onClose={() => {
          if (!isDeleting) setTransactionToDelete(null);
        }}
        onConfirm={async () => {
          if (!transactionToDelete || isDeleting) return;
          try {
            setIsDeleting(true);
            await onDeleteTransaction(transactionToDelete.id);
            setTransactionToDelete(null);
          } finally {
            setIsDeleting(false);
          }
        }}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? The corresponding account balance will be automatically reversed and adjusted."
        itemTitle={transactionToDelete?.title}
        itemAmount={transactionToDelete ? parseFloat(transactionToDelete.amount) : undefined}
        itemSubtitle={
          transactionToDelete
            ? `${transactionToDelete.account_name || 'Bank'} • ${
                transactionToDelete.type === 'income'
                  ? 'CREDIT'
                  : transactionToDelete.type === 'expense'
                  ? 'DEBIT'
                  : 'VAULT TRANSFER'
              }`
            : ''
        }
        confirmText="Delete Transaction"
        variant="danger"
        loading={isDeleting}
      />
    </div>
  );
};
