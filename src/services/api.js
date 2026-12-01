import axios from 'axios';
import { API_BASE_URL } from '../Config';
import { deepDecrypt } from '../utils/crypto';

// Dynamic API Base URL from Config.jsx
const API_BASE = `${(API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api`;

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// Auto-decrypt any encrypted fields transparently
api.interceptors.response.use(
  async (response) => {
    if (response && response.data) {
      try {
        response.data = await deepDecrypt(response.data);
      } catch (e) {
        console.warn('Response decryption notice:', e);
      }
    }
    return response;
  },
  (error) => Promise.reject(error)
);

// Attach user id header automatically
api.interceptors.request.use((config) => {
  const userJson = localStorage.getItem('expense_user');
  if (userJson) {
    try {
      const user = JSON.parse(userJson);
      if (user && user.id) {
        config.headers['x-user-id'] = user.id;
      }
    } catch (e) {
      console.error('Failed to parse user from local storage', e);
    }
  }
  return config;
});

// Auth
export const verifyUserApi = () => api.get('/auth/verify');
export const loginApi = (username, pin) => api.post('/auth/login', { username, pin });
export const registerApi = (username, pin, full_name, currency) =>
  api.post('/auth/register', { username, pin, full_name, currency });
export const listUsersApi = () => api.get('/auth/users');

// Accounts
export const getAccountsApi = () => api.get('/accounts');
export const createAccountApi = (data) => api.post('/accounts', data);
export const updateAccountApi = (id, data) => api.put(`/accounts/${id}`, data);
export const deleteAccountApi = (id) => api.delete(`/accounts/${id}`);
export const setupInitialAccountsApi = (data) => api.post('/accounts/setup', data);

// Transactions
export const getCategoriesApi = () => api.get('/transactions/categories');
export const getTransactionsApi = (params) => api.get('/transactions', { params });
export const addIncomeApi = (data) => api.post('/transactions/income', data);
export const addExpenseApi = (data) => api.post('/transactions/expense', data);
export const transferApi = (data) => api.post('/transactions/transfer', data);
export const updateTransactionApi = (id, data) => api.put(`/transactions/${id}`, data);
export const deleteTransactionApi = (id) => api.delete(`/transactions/${id}`);
export const cleanupDuplicateTransactionsApi = () => api.post('/transactions/cleanup-duplicates');

// Helping Hand (Loans & Safekeeping Vault)
export const getLoansApi = () => api.get('/loans');
export const createLoanApi = (data) => api.post('/loans', data);
export const repayLoanApi = (data) => api.post('/loans/repay', data);
export const deleteRepaymentApi = (repaymentId) => api.delete(`/loans/repayments/${repaymentId}`);
export const updateLoanApi = (id, data) => api.put(`/loans/${id}`, data);
export const syncLoansWithBankApi = () => api.post('/loans/sync');
export const deleteLoanApi = (id) => api.delete(`/loans/${id}`);

// Split Bills
export const getSplitBillsApi = () => api.get('/split');
export const createSplitBillApi = (data) => api.post('/split', data);
export const updateSplitPaymentApi = (data) => api.post('/split/pay', data);
export const payMyShareApi = (data) => api.post('/split/pay-my-share', data);
export const settleFriendBalanceApi = (data) => api.post('/split/settle-friend', data);
export const updateSplitBillApi = (id, data) => api.put(`/split/${id}`, data);
export const deleteSplitBillApi = (id) => api.delete(`/split/${id}`);
export const syncSplitWithBankApi = () => api.post('/split/sync');

// Recurring Commitments & EMIs (RD, LIC, Loans, SIPs)
export const getCommitmentsApi = () => api.get('/commitments');
export const createCommitmentApi = (data) => api.post('/commitments', data);
export const payCommitmentInstallmentApi = (id, data = {}) => api.post(`/commitments/${id}/pay`, data);
export const deleteCommitmentApi = (id) => api.delete(`/commitments/${id}`);

// Notifications
export const getNotificationsApi = () => api.get('/notifications');
export const markNotificationReadApi = (id) => api.put(`/notifications/${id}/read`);
export const dismissNotificationApi = (id) => api.put(`/notifications/${id}/dismiss`);

// Analytics
export const getAnalyticsApi = (year, month, date) =>
  api.get('/analytics', { params: { year, month, date } });

// Daily Spend Target & Carry-Forward
export const getDailyTargetApi = (today) =>
  api.get('/target', { params: { today } });
export const saveDailyTargetApi = (data) =>
  api.put('/target', data);

export default api;
