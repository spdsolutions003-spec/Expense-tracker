const COMMITMENT_KEYWORDS = {
  rd: ['rd & savings', 'rd', 'recurring deposit', 'savings'],
  sip: ['sip & investments', 'sip', 'investment'],
  lic: ['lic & insurance', 'lic', 'insurance'],
  loan_emi: ['loan emi', 'emi', 'loan'],
  bill: ['bills & utilities', 'bills', 'utilities'],
  other: ['bills & utilities', 'other expense'],
};

const LOAN_CREATE_KEYWORDS = {
  lent: ['money sent for help', 'help', 'loan'],
  safekeeping: ['safekeeping vault deposit', 'safekeeping', 'other income'],
  borrowed: ['borrowed money', 'borrowed', 'other income'],
};

const LOAN_REPAY_KEYWORDS = {
  lent: ['loan / help recovered', 'recovered', 'repayment', 'other income'],
  safekeeping: ['safekeeping returned', 'safekeeping', 'money sent for help'],
  borrowed: ['loan / borrowed repaid', 'repaid', 'loan emi', 'money sent for help'],
};

function findCategoryByKeywords(categories = [], txType, keywords = []) {
  const pool = categories.filter((c) => !txType || c.type === txType);
  for (const kw of keywords) {
    const exact = pool.find((c) => c.name?.toLowerCase() === kw);
    if (exact) return String(exact.id);
  }
  for (const kw of keywords) {
    const partial = pool.find((c) => c.name?.toLowerCase().includes(kw));
    if (partial) return String(partial.id);
  }
  return pool[0]?.id ? String(pool[0].id) : '';
}

export function getDefaultCommitmentCategoryId(categories = [], commitmentType = 'rd') {
  return findCategoryByKeywords(
    categories,
    'expense',
    COMMITMENT_KEYWORDS[commitmentType] || COMMITMENT_KEYWORDS.other
  );
}

export function getDefaultLoanCategoryId(categories = [], direction = 'lent', action = 'create') {
  const isExpense =
    (action === 'create' && direction === 'lent') ||
    (action === 'repay' && (direction === 'safekeeping' || direction === 'borrowed'));
  const txType = isExpense ? 'expense' : 'income';
  const map = action === 'repay' ? LOAN_REPAY_KEYWORDS : LOAN_CREATE_KEYWORDS;
  return findCategoryByKeywords(categories, txType, map[direction] || []);
}
