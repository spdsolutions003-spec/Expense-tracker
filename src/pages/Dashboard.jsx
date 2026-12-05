import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getAccountsApi,
  createAccountApi,
  updateAccountApi,
  deleteAccountApi,
  setupInitialAccountsApi,
  getTransactionsApi,
  getCategoriesApi,
  addIncomeApi,
  addExpenseApi,
  transferApi,
  getLoansApi,
  createLoanApi,
  repayLoanApi,
  deleteRepaymentApi,
  updateLoanApi,
  syncLoansWithBankApi,
  deleteLoanApi,
  getSplitBillsApi,
  createSplitBillApi,
  updateSplitPaymentApi,
  payMyShareApi,
  settleFriendBalanceApi,
  updateSplitBillApi,
  deleteSplitBillApi,
  syncSplitWithBankApi,
  updateTransactionApi,
  deleteTransactionApi,
  cleanupDuplicateTransactionsApi,
  getCommitmentsApi,
  createCommitmentApi,
  payCommitmentInstallmentApi,
  deleteCommitmentApi,
  getNotificationsApi,
  markNotificationReadApi,
  dismissNotificationApi,
  getAnalyticsApi,
  getDailyTargetApi,
  saveDailyTargetApi,
} from '../services/api';
import { getTodayDate } from '../utils/date';

import { AuthScreen } from '../components/AuthScreen';
import { Navbar } from '../components/Navbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { WalletSummary } from '../components/WalletSummary';
import { TransactionsTable } from '../components/TransactionsTable';
import { HelpingHandManager } from '../components/HelpingHandManager';
import { SplitBillManager } from '../components/SplitBillManager';
import { CommitmentsManager } from '../components/CommitmentsManager';
import { AnalyticsView } from '../components/AnalyticsView';

import { IncomeModal } from '../components/Modals/IncomeModal';
import { ExpenseModal } from '../components/Modals/ExpenseModal';
import { TransferVaultModal } from '../components/Modals/TransferVaultModal';
import { NewLoanModal } from '../components/Modals/NewLoanModal';
import { EditLoanModal } from '../components/Modals/EditLoanModal';
import { NewSplitBillModal } from '../components/Modals/NewSplitBillModal';
import { NewCommitmentModal } from '../components/Modals/NewCommitmentModal';
import { RepayLoanModal } from '../components/Modals/RepayLoanModal';
import { NotificationsDrawer } from '../components/Modals/NotificationsDrawer';
import { AuthModal } from '../components/Modals/AuthModal';
import { AddAccountModal } from '../components/Modals/AddAccountModal';
import { EditAccountModal } from '../components/Modals/EditAccountModal';
import { DailyTargetModal } from '../components/Modals/DailyTargetModal';
import { TargetReactionModal } from '../components/Modals/TargetReactionModal';
import { DailyTargetBanner } from '../components/DailyTargetBanner';

import {
  Wallet,
  HandHeart,
  Split,
  CalendarClock,
  BarChart3,
  Loader2,
  AlertTriangle,
  X,
} from 'lucide-react';

export const Dashboard = () => {
  const { user, isReady } = useAuth();

  // Active Tab: 'overview' | 'loans' | 'split' | 'commitments' | 'analytics'
  const [activeTab, setActiveTab] = useState('overview');
  const tabContentRef = useRef(null);

  const navigateToTab = (tab, scrollToContent = false) => {
    setActiveTab(tab);
    if (scrollToContent) {
      setTimeout(() => {
        if (tab === 'analytics') {
          tabContentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    }
  };

  // Core Data States
  const [accountsSummary, setAccountsSummary] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loanSummary, setLoanSummary] = useState({});
  const [splitBills, setSplitBills] = useState([]);
  const [splitSummary, setSplitSummary] = useState({});
  const [commitments, setCommitments] = useState([]);
  const [commitmentsSummary, setCommitmentsSummary] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Analytics states
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [analyticsData, setAnalyticsData] = useState(null);

  // Filters
  const [selectedAccountId, setSelectedAccountId] = useState('all');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState('all');

  // Modals
  const [isIncomeOpen, setIsIncomeOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isNewLoanOpen, setIsNewLoanOpen] = useState(false);
  const [loanDirection, setLoanDirection] = useState('lent');
  const [isNewSplitOpen, setIsNewSplitOpen] = useState(false);
  const [isNewCommitmentOpen, setIsNewCommitmentOpen] = useState(false);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [editingLoan, setEditingLoan] = useState(null);
  const [repayTargetLoan, setRepayTargetLoan] = useState(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState({ isOpen: false, mode: 'login' });
  const [dailyTarget, setDailyTarget] = useState(null);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [isReactionModalOpen, setIsReactionModalOpen] = useState(false);
  const [targetAlertBanner, setTargetAlertBanner] = useState(null);
  const hasShownLaunchReactionRef = useRef(false);

  // Existing friends list for GPay-style autocomplete and 1-tap select
  const existingFriends = useMemo(() => {
    const set = new Set();
    (splitSummary.friendBalances || []).forEach((f) => {
      if (f.friendName && f.friendName.toLowerCase() !== 'you') {
        set.add(f.friendName.trim());
      }
    });
    (splitBills || []).forEach((b) => {
      if (b.payer_type === 'friend' && b.paid_by_name && b.paid_by_name.toLowerCase() !== 'you') {
        set.add(b.paid_by_name.trim());
      }
      (b.participants || []).forEach((p) => {
        if (p.participant_name && p.participant_name.toLowerCase() !== 'you') {
          set.add(p.participant_name.trim());
        }
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [splitSummary.friendBalances, splitBills]);

  // Master Data Refresh (High-Speed Parallel Fan-Out)
  const loadAllData = useCallback(async (checkLimitAlert = false) => {
    if (!user?.id) return;

    try {
      const params = {};
      if (selectedAccountId && selectedAccountId !== 'all') {
        params.account_id = selectedAccountId;
      }

      const [accRes, catRes, loanRes, splitRes, commitRes, notifRes, analyticsRes, transRes, targetRes] = await Promise.all([
        getAccountsApi(),
        getCategoriesApi(),
        getLoansApi(),
        getSplitBillsApi(),
        getCommitmentsApi(),
        getNotificationsApi(),
        getAnalyticsApi(selectedYear, selectedMonth, selectedDate),
        getTransactionsApi(params),
        getDailyTargetApi(getTodayDate()).catch(() => null),
      ]);

      if (accRes.data.success) {
        setAccountsSummary(accRes.data.summary || {});
        setAccounts(accRes.data.accounts || []);
      }

      if (catRes.data.success) {
        setCategories(catRes.data.categories || []);
      }

      if (loanRes.data.success) {
        setLoans(loanRes.data.loans || []);
        setLoanSummary(loanRes.data.summary || {});
      }

      if (splitRes.data.success) {
        setSplitBills(splitRes.data.splitBills || []);
        setSplitSummary(splitRes.data.summary || {});
      }

      if (commitRes?.data?.success) {
        setCommitments(commitRes.data.commitments || []);
        setCommitmentsSummary(commitRes.data.summary || {});
      }

      if (notifRes.data.success) {
        setNotifications(notifRes.data.notifications || []);
        setUnreadNotifications(notifRes.data.unreadCount || 0);
      }

      if (analyticsRes.data.success) {
        setAnalyticsData(analyticsRes.data);
      }

      if (transRes.data.success) {
        setTransactions(transRes.data.transactions || []);
      }

      if (targetRes?.data?.success) {
        const t = targetRes.data.target;
        setDailyTarget(t);
        if (!hasShownLaunchReactionRef.current && t?.isActive && t?.dailyAmount > 0 && !t?.isExpired) {
          hasShownLaunchReactionRef.current = true;
          setIsReactionModalOpen(true);
        }
        if (checkLimitAlert && t?.isActive && (t.isLimitReached || t.isExceeded)) {
          setTargetAlertBanner(t.statusMessage);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  }, [user?.id]);

  // Initial mount load (reset reaction flag on user switch so app-open reaction shows first)
  useEffect(() => {
    hasShownLaunchReactionRef.current = false;
    if (user?.id) {
      loadAllData();
    }
  }, [user?.id, loadAllData]);

  // Fast Targeted Refresh for Date / Analytics Changes (Sub-150ms)
  useEffect(() => {
    if (!user?.id) return;
    let isCancelled = false;
    getAnalyticsApi(selectedYear, selectedMonth, selectedDate)
      .then((res) => {
        if (!isCancelled && res.data.success) {
          setAnalyticsData(res.data);
        }
      })
      .catch((e) => console.error('Fast analytics refresh error:', e));

    return () => {
      isCancelled = true;
    };
  }, [user?.id, selectedYear, selectedMonth, selectedDate]);

  // Fast Targeted Refresh for Account Filter Changes
  useEffect(() => {
    if (!user?.id) return;
    let isCancelled = false;
    const params = {};
    if (selectedAccountId && selectedAccountId !== 'all') {
      params.account_id = selectedAccountId;
    }

    getTransactionsApi(params)
      .then((res) => {
        if (!isCancelled && res.data.success) {
          setTransactions(res.data.transactions || []);
        }
      })
      .catch((e) => console.error('Fast transactions refresh error:', e));

    return () => {
      isCancelled = true;
    };
  }, [user?.id, selectedAccountId]);

  // Add individual account
  const handleAddAccount = async (data) => {
    try {
      await createAccountApi(data);
      setIsAddAccountOpen(false);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add account');
    }
  };

  // Update / Rename bank account
  const handleUpdateAccount = async (id, data) => {
    try {
      await updateAccountApi(id, data);
      setEditingAccount(null);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update account');
    }
  };

  const handleDeleteAccount = async (id) => {
    try {
      await deleteAccountApi(id);
      setEditingAccount(null);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete account');
    }
  };

  // Lightweight fast sync for accounts, transactions, analytics & daily target
  const refreshTransactionsAndAccounts = useCallback(async (checkLimitAlert = false) => {
    try {
      const params = {};
      if (selectedAccountId && selectedAccountId !== 'all') {
        params.account_id = selectedAccountId;
      }

      const [accRes, transRes, analyticsRes, targetRes] = await Promise.all([
        getAccountsApi(),
        getTransactionsApi(params),
        getAnalyticsApi(selectedYear, selectedMonth),
        getDailyTargetApi(getTodayDate()).catch(() => null),
      ]);

      if (accRes.data.success) {
        setAccounts(accRes.data.accounts || []);
        setAccountsSummary(accRes.data.summary || {});
      }
      if (transRes.data.success) {
        setTransactions(transRes.data.transactions || []);
      }
      if (analyticsRes.data.success) {
        setAnalyticsData(analyticsRes.data);
      }
      if (targetRes?.data?.success) {
        const t = targetRes.data.target;
        setDailyTarget(t);
        if (checkLimitAlert && t?.isActive && (t.isLimitReached || t.isExceeded)) {
          setTargetAlertBanner(t.statusMessage);
        }
      }
    } catch (e) {
      console.error('Fast refresh failed:', e);
    }
  }, [accounts, selectedAccountId, selectedYear, selectedMonth]);

  // Save daily target settings
  const handleSaveDailyTarget = async (data) => {
    const res = await saveDailyTargetApi(data);
    if (res?.data?.success) {
      const t = res.data.target;
      setDailyTarget(t);
      if (t?.isActive && (t.isLimitReached || t.isExceeded)) {
        setTargetAlertBanner(t.statusMessage);
      } else {
        setTargetAlertBanner(null);
      }
    }
  };

  // Transaction handlers with high-speed targeted refreshes
  const handleAddIncome = async (data) => {
    await addIncomeApi(data);
    await refreshTransactionsAndAccounts(false);
  };

  const handleAddExpense = async (data) => {
    await addExpenseApi(data);
    await refreshTransactionsAndAccounts(true);
  };

  const handleTransfer = async (data) => {
    await transferApi(data);
    await refreshTransactionsAndAccounts();
  };

  // Helping Hand Loans & Safekeeping Vault
  const handleCreateLoan = async (data) => {
    await createLoanApi(data);
    await loadAllData();
  };

  const handleRepayLoan = async (data) => {
    await repayLoanApi(data);
    await loadAllData();
  };

  const handleQuickToggleSettleLoan = async (loan) => {
    const remaining = parseFloat(loan.remaining_amount ?? loan.original_amount ?? 0);
    if (!loan?.id || remaining <= 0) return;
    try {
      await repayLoanApi({
        loan_id: loan.id,
        account_id: loan.account_id || accounts[0]?.id,
        amount: remaining,
        notes:
          loan.direction === 'safekeeping'
            ? 'Returned back via checklist'
            : loan.direction === 'lent'
            ? 'Got back via checklist'
            : 'Paid back via checklist',
      });
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to mark checklist item');
    }
  };

  const handleUndoLoanRepayment = async (repaymentId) => {
    try {
      await deleteRepaymentApi(repaymentId);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to uncheck checklist entry');
    }
  };

  const handleUpdateLoan = async (id, data) => {
    try {
      await updateLoanApi(id, data);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update record');
    }
  };

  const handleSyncLoans = async () => {
    try {
      const res = await syncLoansWithBankApi();
      await loadAllData();
      alert(res.data?.message || 'Successfully synchronized all loan & safekeeping records with bank accounts!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to sync loans with bank');
    }
  };

  const handleDeleteLoan = async (id) => {
    try {
      await deleteLoanApi(id);
      await loadAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete loan record');
    }
  };

  // Recurring Commitments (RD, LIC, Loan EMIs, SIPs)
  const handleCreateCommitment = async (data) => {
    await createCommitmentApi(data);
    await loadAllData();
  };

  const handlePayCommitmentInstallment = async (id, data = {}) => {
    await payCommitmentInstallmentApi(id, data);
    await loadAllData(true);
  };

  const handleDeleteCommitment = async (id) => {
    // Optimistic remove from UI
    setCommitments((prev) => prev.filter((c) => c.id !== id));
    await deleteCommitmentApi(id);
    await loadAllData();
  };

  // Split Bills
  const handleCreateSplit = async (data) => {
    await createSplitBillApi(data);
    await loadAllData(true);
  };

  const handleToggleSplitPayment = async (participantId, isPaid, receivingAccountId, notes) => {
    await updateSplitPaymentApi({
      participant_id: participantId,
      is_paid: isPaid,
      receiving_account_id: receivingAccountId,
      notes: notes,
    });
    await loadAllData();
  };

  const handlePayMyShare = async (data) => {
    await payMyShareApi(data);
    await loadAllData();
  };

  const handleSettleFriend = async (data) => {
    await settleFriendBalanceApi(data);
    await loadAllData();
  };

  const handleSyncSplitBills = async () => {
    try {
      const res = await syncSplitWithBankApi();
      await loadAllData();
      alert(res.data?.message || 'Successfully synchronized all split bills with bank accounts!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to sync split bills with bank');
    }
  };

  const handleDeleteSplitBill = async (id) => {
    try {
      await deleteSplitBillApi(id);
      await loadAllData();
    } catch (e) {
      console.error('Failed to delete split bill:', e);
    }
  };

  const handleUpdateSplitBill = async (id, data) => {
    try {
      await updateSplitBillApi(id, data);
      await loadAllData();
    } catch (e) {
      console.error('Failed to update split bill:', e);
    }
  };

  const handleUpdateTransaction = async (id, data) => {
    try {
      await updateTransactionApi(id, data);
      await loadAllData(true);
    } catch (e) {
      console.error('Failed to update transaction:', e);
    }
  };

  // High-Speed Optimistic Transaction Delete
  const handleDeleteTransaction = async (id) => {
    const prevTransactions = [...transactions];
    const prevAccounts = [...accounts];
    const target = transactions.find((t) => t.id === id);

    // 1. Instant Optimistic UI Update (<10ms)
    setTransactions((prev) => prev.filter((t) => t.id !== id));

    if (target) {
      const amt = parseFloat(target.amount || 0);
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === target.account_id) {
            let newBal = parseFloat(acc.balance || 0);
            if (target.type === 'expense') newBal += amt;
            else if (target.type === 'income') newBal -= amt;
            else if (target.type === 'transfer') newBal += amt;
            return { ...acc, balance: newBal };
          }
          if (target.type === 'transfer' && acc.id === target.destination_account_id) {
            return { ...acc, balance: parseFloat(acc.balance || 0) - amt };
          }
          return acc;
        })
      );
    }

    // 2. Perform backend delete
    try {
      await deleteTransactionApi(id);
      // 3. Fast targeted sync in background without blocking UI
      await refreshTransactionsAndAccounts();
    } catch (e) {
      console.error('Failed to delete transaction:', e);
      // Revert optimistic updates on error
      setTransactions(prevTransactions);
      setAccounts(prevAccounts);
    }
  };

  const handleCleanDuplicates = async () => {
    try {
      const res = await cleanupDuplicateTransactionsApi();
      await loadAllData();
      alert(res.data?.message || 'Duplicates cleaned successfully!');
    } catch (e) {
      console.error('Failed to clean duplicates:', e);
      alert('Failed to clean duplicates: ' + (e.response?.data?.error || e.message));
    }
  };

  // Notifications
  const handleMarkNotifRead = async (id) => {
    await markNotificationReadApi(id);
    await loadAllData();
  };

  const handleDismissNotif = async (id) => {
    await dismissNotificationApi(id);
    await loadAllData();
  };

  // If initial auth is still initializing, show a clean spinner
  if (!isReady) {
    return (
      <div className="min-h-screen bg-[#090b14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  // FIRST LOGIN / REGISTER SCREEN (Shown when no user is signed in)
  if (!user) {
    return <AuthScreen />;
  }

  // ONCE LOGGED IN, RENDER DASHBOARD
  return (
    <div className="min-h-screen bg-[#090b14] text-slate-100 flex flex-col antialiased">
      {/* Top Navbar */}
      <Navbar
        onOpenIncome={() => setIsIncomeOpen(true)}
        onOpenExpense={() => setIsExpenseOpen(true)}
        onOpenTransfer={() => setIsTransferOpen(true)}
        onOpenLoan={() => setIsNewLoanOpen(true)}
        onOpenSplit={() => setIsNewSplitOpen(true)}
        onOpenCommitment={() => setIsNewCommitmentOpen(true)}
        onOpenTarget={() => setIsTargetModalOpen(true)}
        dailyTarget={dailyTarget}
        onOpenAddAccount={() => setIsAddAccountOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenAuth={(mode) => setAuthModalState({ isOpen: true, mode })}
        onNavigateTab={(tab) => navigateToTab(tab, true)}
        unreadCount={unreadNotifications}
      />

      {/* Live Daily Max Spend Limit Alert Toast */}
      {targetAlertBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-lg rounded-2xl bg-rose-950/95 border border-rose-500/60 px-4 py-3 shadow-2xl shadow-rose-950/70 flex items-center justify-between gap-3 animate-in slide-in-from-top-4 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 text-xs font-bold text-rose-100">
            <span className="text-xl leading-none flex-shrink-0 animate-bounce" role="img" aria-label="cry">😭</span>
            <span>{targetAlertBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setTargetAlertBanner(null)}
            className="p-1 rounded-lg text-rose-300 hover:text-white hover:bg-rose-500/20 flex-shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content (with pb-28 for mobile bottom navigation clearance) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 pb-28 lg:pb-8">

        {/* Welcome & Responsive Tab Selector (Mobile + Desktop) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>Hi, {user.full_name || user.username}!</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Realtime Workspace for <strong className="text-indigo-400">@{user.username}</strong> • PIN Protected
            </p>
          </div>

          {/* Desktop Navigation Tabs (Mobile uses clean sticky bottom bar) */}
          <div className="hidden lg:flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#141829] border border-white/10">
            <button
              onClick={() => navigateToTab('overview', false)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${activeTab === 'overview'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Overview & Ledger</span>
            </button>

            <button
              onClick={() => navigateToTab('loans', true)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${activeTab === 'loans'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <HandHeart className="w-4 h-4 text-indigo-400" />
              <span>Helping Hand ({loans.filter((l) => l.status !== 'settled').length})</span>
            </button>

            <button
              onClick={() => navigateToTab('split', true)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${activeTab === 'split'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <Split className="w-4 h-4 text-amber-400" />
              <span>Split Parties ({splitBills.filter((b) => b.status !== 'settled').length})</span>
            </button>

            <button
              onClick={() => navigateToTab('commitments', true)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${activeTab === 'commitments'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <CalendarClock className="w-4 h-4 text-orange-400" />
              <span>RD & EMIs {commitmentsSummary.pendingDueCount > 0 ? `(${commitmentsSummary.pendingDueCount} Due)` : `(${commitments.length})`}</span>
            </button>

            <button
              onClick={() => navigateToTab('analytics', true)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${activeTab === 'analytics'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>Monthly & Yearly Analytics</span>
            </button>
          </div>
        </div>

        {/* Hero Wallet Summary with Bank Accounts List (Shown only on Overview & Ledger and Analytics) */}
        {(activeTab === 'overview' || activeTab === 'analytics') && (
          <WalletSummary
            summary={accountsSummary}
            accounts={accounts}
            loanSummary={loanSummary}
            splitSummary={splitSummary}
            selectedAccountId={selectedAccountId}
            onSelectAccountId={(id) => setSelectedAccountId(id)}
            onNavigateTab={(tab) => navigateToTab(tab, true)}
            onOpenTransfer={() => setIsTransferOpen(true)}
            onOpenAddAccount={() => setIsAddAccountOpen(true)}
            onEditAccount={(acc) => setEditingAccount(acc)}
          />
        )}

        <div ref={tabContentRef} className="scroll-mt-24 space-y-6">
        {/* Tab 1: Overview & Ledger */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <DailyTargetBanner
              target={dailyTarget}
              onOpenTargetModal={() => setIsTargetModalOpen(true)}
              onOpenReaction={() => setIsReactionModalOpen(true)}
            />
            <TransactionsTable
              transactions={transactions}
              accounts={accounts}
              categories={categories}
              selectedAccountId={selectedAccountId}
              onSelectAccountId={(id) => setSelectedAccountId(id)}
              selectedFilter={transactionTypeFilter}
              onSelectFilter={setTransactionTypeFilter}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              onCleanDuplicates={handleCleanDuplicates}
            />
          </div>
        )}

        {/* Tab 2: Helping Hand (Loans to friends, safekeeping vault, & alerts) */}
        {activeTab === 'loans' && (
          <HelpingHandManager
            loans={loans}
            summary={loanSummary}
            onOpenNewLoan={(dir) => {
              setLoanDirection(dir || 'lent');
              setIsNewLoanOpen(true);
            }}
            onOpenRepayLoan={(loan) => setRepayTargetLoan(loan)}
            onQuickToggleSettle={handleQuickToggleSettleLoan}
            onUndoRepayment={handleUndoLoanRepayment}
            onSyncWithBank={handleSyncLoans}
            onEditLoan={(loan) => setEditingLoan(loan)}
            onDeleteLoan={handleDeleteLoan}
          />
        )}

        {/* Tab 3: Split Bills (Parties paid for) */}
        {activeTab === 'split' && (
          <SplitBillManager
            splitBills={splitBills}
            summary={splitSummary}
            accounts={accounts}
            onOpenNewSplit={() => setIsNewSplitOpen(true)}
            onTogglePayment={handleToggleSplitPayment}
            onPayMyShare={handlePayMyShare}
            onSettleFriend={handleSettleFriend}
            onSyncWithBank={handleSyncSplitBills}
            onUpdateSplitBill={handleUpdateSplitBill}
            onDeleteSplitBill={handleDeleteSplitBill}
          />
        )}

        {/* Tab 4: Recurring Commitments (RD, LIC, Loan EMIs) */}
        {activeTab === 'commitments' && (
          <CommitmentsManager
            commitments={commitments}
            summary={commitmentsSummary}
            accounts={accounts}
            categories={categories}
            onOpenNewCommitment={() => setIsNewCommitmentOpen(true)}
            onPayInstallment={handlePayCommitmentInstallment}
            onDeleteCommitment={handleDeleteCommitment}
          />
        )}

        {/* Tab 5: Monthly & Yearly Deep-Dive Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <DailyTargetBanner
              target={dailyTarget}
              onOpenTargetModal={() => setIsTargetModalOpen(true)}
              onOpenReaction={() => setIsReactionModalOpen(true)}
            />
            <AnalyticsView
              analyticsData={analyticsData}
              dailyTarget={dailyTarget}
              onOpenTargetModal={() => setIsTargetModalOpen(true)}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              selectedDate={selectedDate}
              onChangeYear={setSelectedYear}
              onChangeMonth={setSelectedMonth}
              onChangeDate={setSelectedDate}
            />
          </div>
        )}
        </div>

      </main>

      {/* Mobile Sticky Bottom Navigation with central floating action button */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => navigateToTab(tab, true)}
        loanCount={loans.filter((l) => l.status !== 'settled').length}
        splitCount={splitBills.filter((b) => b.status !== 'settled').length}
        commitmentsCount={commitmentsSummary?.pendingDueCount || 0}
        onOpenIncome={() => setIsIncomeOpen(true)}
        onOpenExpense={() => setIsExpenseOpen(true)}
        onOpenTransfer={() => setIsTransferOpen(true)}
        onOpenLoan={() => setIsNewLoanOpen(true)}
        onOpenSplit={() => setIsNewSplitOpen(true)}
        onOpenCommitment={() => setIsNewCommitmentOpen(true)}
        onOpenTarget={() => setIsTargetModalOpen(true)}
        onOpenAddAccount={() => setIsAddAccountOpen(true)}
      />

      {/* Modals & Slide-out Panels */}
      <IncomeModal
        isOpen={isIncomeOpen}
        onClose={() => setIsIncomeOpen(false)}
        onAdd={handleAddIncome}
        onOpenAddAccount={() => setIsAddAccountOpen(true)}
        accounts={accounts}
        categories={categories}
      />

      <ExpenseModal
        isOpen={isExpenseOpen}
        onClose={() => setIsExpenseOpen(false)}
        onAdd={handleAddExpense}
        onOpenAddAccount={() => setIsAddAccountOpen(true)}
        accounts={accounts}
        categories={categories}
      />

      {/* Versatile Transfer Modal between any two accounts */}
      <TransferVaultModal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        onTransfer={handleTransfer}
        accounts={accounts}
      />

      <NewLoanModal
        isOpen={isNewLoanOpen}
        onClose={() => setIsNewLoanOpen(false)}
        onAdd={handleCreateLoan}
        accounts={accounts}
        categories={categories}
        initialDirection={loanDirection}
      />

      <EditLoanModal
        isOpen={!!editingLoan}
        onClose={() => setEditingLoan(null)}
        onUpdate={handleUpdateLoan}
        loan={editingLoan}
        accounts={accounts}
      />

      <NewSplitBillModal
        isOpen={isNewSplitOpen}
        onClose={() => setIsNewSplitOpen(false)}
        onAdd={handleCreateSplit}
        accounts={accounts}
        existingFriends={existingFriends}
      />

      <NewCommitmentModal
        isOpen={isNewCommitmentOpen}
        onClose={() => setIsNewCommitmentOpen(false)}
        onAdd={handleCreateCommitment}
        accounts={accounts}
        categories={categories}
      />

      <RepayLoanModal
        isOpen={!!repayTargetLoan}
        onClose={() => setRepayTargetLoan(null)}
        onRepay={handleRepayLoan}
        loan={repayTargetLoan}
        accounts={accounts}
        categories={categories}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkRead={handleMarkNotifRead}
        onDismiss={handleDismissNotif}
      />

      {/* Edit / Rename Bank Account Modal */}
      <EditAccountModal
        isOpen={!!editingAccount}
        onClose={() => setEditingAccount(null)}
        onUpdate={handleUpdateAccount}
        onDelete={handleDeleteAccount}
        account={editingAccount}
      />

      <AddAccountModal
        isOpen={isAddAccountOpen}
        onClose={() => setIsAddAccountOpen(false)}
        onAdd={handleAddAccount}
        defaultCurrency={user?.currency || '₹'}
      />

      <AuthModal
        isOpen={authModalState.isOpen}
        onClose={() => setAuthModalState({ isOpen: false, mode: 'login' })}
        initialMode={authModalState.mode}
      />

      <DailyTargetModal
        isOpen={isTargetModalOpen}
        onClose={() => setIsTargetModalOpen(false)}
        onSave={handleSaveDailyTarget}
        target={dailyTarget}
        categories={categories}
      />

      <TargetReactionModal
        isOpen={isReactionModalOpen}
        onClose={() => setIsReactionModalOpen(false)}
        onEditTarget={() => setIsTargetModalOpen(true)}
        target={dailyTarget}
      />

      {/* Modern Desktop Footer */}
      <footer className="border-t border-white/10 py-5 text-center text-[11px] text-slate-500 bg-[#090b14] hidden lg:block">
        <p>EXPENSE MAX • Multi-User Wealth, Emergency Vault & Party Split Ledger</p>
      </footer>
    </div>
  );
};
