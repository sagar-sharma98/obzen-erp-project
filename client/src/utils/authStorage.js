const SAVED_ACCOUNTS_KEY = "obzen_erp_saved_accounts";
const ACTIVE_ACCOUNT_ID_KEY = "obzen_erp_active_account_id";

const readJson = (key, fallbackValue) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallbackValue;
  } catch (error) {
    return fallbackValue;
  }
};

export const getSavedAccounts = () => {
  const accounts = readJson(SAVED_ACCOUNTS_KEY, []);
  return Array.isArray(accounts) ? accounts : [];
};

export const setSavedAccounts = (accounts) => {
  localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const getActiveAccountId = () => {
  return localStorage.getItem(ACTIVE_ACCOUNT_ID_KEY) || "";
};

export const setActiveAccountId = (accountId) => {
  if (!accountId) {
    localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
    return;
  }

  localStorage.setItem(ACTIVE_ACCOUNT_ID_KEY, accountId);
};

export const clearSavedAccounts = () => {
  localStorage.removeItem(SAVED_ACCOUNTS_KEY);
  localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
};

export const sortAccountsByRecent = (accounts = []) => {
  return [...accounts].sort((firstAccount, secondAccount) => {
    return new Date(secondAccount.lastUsedAt).getTime() - new Date(firstAccount.lastUsedAt).getTime();
  });
};

export const buildSavedAccount = ({ token, user }) => {
  return {
    accountId: user.id,
    token,
    user,
    lastUsedAt: new Date().toISOString(),
  };
};
