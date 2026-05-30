import { useCallback, useEffect, useState } from 'react';
import { getOverview } from '../api/dashboard.api';

export function useDashboard(initialParams = {}) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [noAccess, setNoAccess] = useState(false);

  const fetchDashboard = useCallback(async (params = initialParams) => {
    setLoading(true);
    setError(null);
    setNoAccess(false);

    try {
      const response = await getOverview(params);

      if (response.success) {
        setOverview(response.data);
        return { success: true, data: response.data };
      }

      throw response;
    } catch (err) {
      const message =
        err?.error?.message || err?.message || 'Unable to load dashboard.';

      if (err?.error?.code === 403) {
        setNoAccess(true);
      } else {
        setError(message);
      }

      return { success: false, message, statusCode: err?.error?.code };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(initialParams);
    // Initial dashboard hydration should run once; further refreshes are explicit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    overview,
    loading,
    error,
    noAccess,
    fetchDashboard,
  };
}
