import { createContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, loginUser, registerUser } from "../api/auth.api";
import {
  buildSavedAccount,
  getActiveAccountId,
  getSavedAccounts,
  setActiveAccountId as persistActiveAccountId,
  setSavedAccounts as persistSavedAccounts,
  sortAccountsByRecent,
} from "../utils/authStorage";
import { getDefaultRouteByRole } from "../utils/formatters";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [savedAccounts, setSavedAccounts] = useState(() => getSavedAccounts());
  const [activeAccountId, setActiveAccountId] = useState(() => getActiveAccountId());
  const [loading, setLoading] = useState(true);

  const activeAccount = savedAccounts.find((account) => account.accountId === activeAccountId) || null;
  const user = activeAccount?.user || null;
  const token = activeAccount?.token || "";

  const syncAccountsState = (accounts, nextActiveAccountId = "") => {
    setSavedAccounts(accounts);
    setActiveAccountId(nextActiveAccountId);
    persistSavedAccounts(accounts);
    persistActiveAccountId(nextActiveAccountId);
  };

  const removeAccountFromState = (accounts, accountId) => {
    return accounts.filter((account) => account.accountId !== accountId);
  };

  const validateAndActivateAccount = async (accountId, accounts, shouldNavigate = true) => {
    const account = accounts.find((currentAccount) => currentAccount.accountId === accountId);

    if (!account) {
      syncAccountsState(accounts, "");
      return null;
    }

    try {
      const response = await getProfile(account.token);
      const refreshedUser = response.data.user;

      const nextAccounts = accounts.map((currentAccount) =>
        currentAccount.accountId === account.accountId
          ? {
              ...currentAccount,
              token: account.token,
              user: refreshedUser,
              lastUsedAt: new Date().toISOString(),
            }
          : currentAccount
      );

      syncAccountsState(nextAccounts, account.accountId);

      if (shouldNavigate) {
        navigate(getDefaultRouteByRole(refreshedUser.role), { replace: true });
      }

      return refreshedUser;
    } catch (error) {
      const remainingAccounts = removeAccountFromState(accounts, account.accountId);

      if (!remainingAccounts.length) {
        syncAccountsState([], "");
        if (shouldNavigate) {
          navigate("/login", { replace: true });
        }
        return null;
      }

      const fallbackAccount = sortAccountsByRecent(remainingAccounts)[0];
      syncAccountsState(remainingAccounts, fallbackAccount.accountId);
      return validateAndActivateAccount(fallbackAccount.accountId, remainingAccounts, shouldNavigate);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      if (!savedAccounts.length) {
        setLoading(false);
        return;
      }

      const fallbackAccount =
        savedAccounts.find((account) => account.accountId === activeAccountId) || sortAccountsByRecent(savedAccounts)[0];

      await validateAndActivateAccount(fallbackAccount.accountId, savedAccounts, false);
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (payload) => {
    const response = await loginUser(payload);
    const savedAccount = buildSavedAccount(response.data);
    const nextAccounts = [
      savedAccount,
      ...savedAccounts.filter((account) => account.accountId !== savedAccount.accountId),
    ];

    syncAccountsState(nextAccounts, savedAccount.accountId);
    return response.data.user;
  };

  const register = async (payload) => {
    const response = await registerUser(payload);
    const savedAccount = buildSavedAccount(response.data);
    const nextAccounts = [
      savedAccount,
      ...savedAccounts.filter((account) => account.accountId !== savedAccount.accountId),
    ];

    syncAccountsState(nextAccounts, savedAccount.accountId);
    return response.data.user;
  };

  const switchAccount = async (accountId) => {
    setLoading(true);
    try {
      return await validateAndActivateAccount(accountId, savedAccounts, true);
    } finally {
      setLoading(false);
    }
  };

  const removeSavedAccount = async (accountId) => {
    const remainingAccounts = removeAccountFromState(savedAccounts, accountId);

    if (accountId !== activeAccountId) {
      syncAccountsState(remainingAccounts, activeAccountId);
      return;
    }

    if (!remainingAccounts.length) {
      syncAccountsState([], "");
      navigate("/login", { replace: true });
      return;
    }

    const fallbackAccount = sortAccountsByRecent(remainingAccounts)[0];
    syncAccountsState(remainingAccounts, fallbackAccount.accountId);
    setLoading(true);
    try {
      await validateAndActivateAccount(fallbackAccount.accountId, remainingAccounts, true);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (!activeAccountId) {
      syncAccountsState([], "");
      navigate("/login", { replace: true });
      return;
    }

    await removeSavedAccount(activeAccountId);
  };

  const value = useMemo(
    () => ({
      activeAccount,
      activeAccountId,
      savedAccounts: sortAccountsByRecent(savedAccounts),
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      login,
      register,
      switchAccount,
      removeSavedAccount,
      logout,
    }),
    [activeAccount, activeAccountId, savedAccounts, user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
