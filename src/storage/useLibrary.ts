import { useCallback, useEffect, useState } from 'react';
import type { TabMeta } from './db';
import { tabStore } from './tabs';

export function useLibrary() {
  const [tabs, setTabs] = useState<TabMeta[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setTabs(await tabStore.list());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    tabStore.seedDemos().then(refresh, (e) => setError(String(e)));
  }, [refresh]);

  return { tabs, error, refresh };
}
