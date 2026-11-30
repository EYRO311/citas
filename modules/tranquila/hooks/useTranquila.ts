'use client';

import { useCallback, useEffect, useState } from 'react';
import type { TranquilaItem } from '@/types/tranquila';
import { loadTranquilaItems } from '../data/tranquilaService';

export function useTranquila() {
  const [items, setItems] = useState<TranquilaItem[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const result = await loadTranquilaItems();
    setItems(result.items);
    setConnected(result.connected);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener('tranquila_updated', refresh);
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('tranquila_updated', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  return { items, connected, loading, refresh };
}
