'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AdventDay } from '@/types/advent';
import { fetchAdventDays } from '../data/adventApiClient';

export function useAdvent() {
  const [days, setDays] = useState<AdventDay[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const result = await fetchAdventDays();
    setDays(result.days);
    setConnected(result.connected);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refresh]);

  return { days, connected, loading, refresh };
}
