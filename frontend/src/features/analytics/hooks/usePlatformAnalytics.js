import { useCallback, useEffect, useState } from "react";
import { extractApiError } from "../../auth/services/authApi";
import {
  activateAccount,
  connectPlatform,
  disconnectPlatform,
  getConnectedAccounts,
  getPlatformAnalytics,
  getPlatformAudience,
  getPlatformGrowthTrends,
  syncPlatform,
} from "../services/analyticsApi";

export function usePlatformAnalytics(platform, initialRangeDays = 30) {
  const [rangeDays, setRangeDays] = useState(initialRangeDays);
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [audience, setAudience] = useState(null);
  const [growth, setGrowth] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(
    async (overrideAccountId = null) => {
      if (!platform) return;
      setIsLoading(true);
      setError("");

      try {
        const allAccounts = await getConnectedAccounts(platform);
        const connectedList = Array.isArray(allAccounts)
          ? allAccounts.filter((acc) => acc.is_connected && acc.id)
          : [];
        setAccounts(connectedList);

        const activeAcc =
          connectedList.find((acc) => acc.is_active) || connectedList[0] || null;
        const targetAccountId =
          overrideAccountId || selectedAccountId || activeAcc?.id || null;
        setSelectedAccountId(targetAccountId);

        const data = await getPlatformAnalytics(
          platform,
          rangeDays,
          targetAccountId
        );
        setAnalytics(data);

        if (data?.account?.is_connected) {
          const [audienceRes, growthRes] = await Promise.all([
            getPlatformAudience(platform, rangeDays, targetAccountId),
            getPlatformGrowthTrends(platform, rangeDays, 14, targetAccountId),
          ]);
          setAudience(audienceRes);
          setGrowth(growthRes);
        } else {
          setAudience(null);
          setGrowth(null);
        }
      } catch (err) {
        setError(
          extractApiError(err, `Failed to load ${platform} analytics data.`)
        );
      } finally {
        setIsLoading(false);
      }
    },
    [platform, rangeDays, selectedAccountId]
  );

  useEffect(() => {
    setSelectedAccountId(null);
  }, [platform]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const switchAccount = useCallback(
    async (accountId) => {
      if (!accountId || accountId === selectedAccountId) return;
      setIsActionLoading(true);
      setError("");
      try {
        await activateAccount(accountId);
        setSelectedAccountId(accountId);
        await fetchAnalytics(accountId);
      } catch (err) {
        setError(
          extractApiError(err, `Failed to switch ${platform} account.`)
        );
      } finally {
        setIsActionLoading(false);
      }
    },
    [platform, selectedAccountId, fetchAnalytics]
  );

  const connect = useCallback(
    async (handle, displayName, platformAccountId = undefined) => {
      setIsActionLoading(true);
      setError("");
      try {
        const created = await connectPlatform(platform, {
          handle,
          display_name: displayName || undefined,
          platform_account_id: platformAccountId || undefined,
        });
        const nextId = created?.id || null;
        setSelectedAccountId(nextId);
        await fetchAnalytics(nextId);
      } catch (err) {
        const msg = extractApiError(
          err,
          `Failed to connect ${platform} account.`
        );
        setError(msg);
        throw new Error(msg);
      } finally {
        setIsActionLoading(false);
      }
    },
    [platform, fetchAnalytics]
  );

  const sync = useCallback(async () => {
    setIsActionLoading(true);
    setError("");
    try {
      await syncPlatform(platform, selectedAccountId);
      await fetchAnalytics(selectedAccountId);
    } catch (err) {
      setError(extractApiError(err, `Failed to sync ${platform} metrics.`));
    } finally {
      setIsActionLoading(false);
    }
  }, [platform, selectedAccountId, fetchAnalytics]);

  const disconnect = useCallback(async () => {
    setIsActionLoading(true);
    setError("");
    try {
      await disconnectPlatform(platform, selectedAccountId);
      setSelectedAccountId(null);
      setAudience(null);
      setGrowth(null);
      await fetchAnalytics(null);
    } catch (err) {
      setError(
        extractApiError(err, `Failed to disconnect ${platform} account.`)
      );
    } finally {
      setIsActionLoading(false);
    }
  }, [platform, selectedAccountId, fetchAnalytics]);

  return {
    analytics,
    audience,
    growth,
    accounts,
    selectedAccountId,
    rangeDays,
    setRangeDays,
    isLoading,
    isActionLoading,
    error,
    refetch: () => fetchAnalytics(selectedAccountId),
    switchAccount,
    connect,
    sync,
    disconnect,
  };
}