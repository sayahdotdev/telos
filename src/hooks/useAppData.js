import { useState, useCallback } from 'react';
import { loadData, saveData } from '../data/store';

export function useAppData() {
  const [data, setData] = useState(() => loadData());

  const update = useCallback((fn) => {
    setData(prev => {
      const next = fn(prev);
      saveData(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setData(prev => {
      const fresh = loadData();
      fresh.theme = prev.theme;
      saveData(fresh);
      return fresh;
    });
  }, []);

  return { data, update, reset };
}
