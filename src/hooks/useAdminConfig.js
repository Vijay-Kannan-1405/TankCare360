import { useState, useCallback } from 'react';
import { getAdminConfig, setAdminConfig } from '../utils/storage';

export function useAdminConfig() {
  const [config, setConfig] = useState(getAdminConfig);

  const updateConfig = useCallback((updates) => {
    setConfig((prev) => {
      const next = { ...prev, ...updates };
      setAdminConfig(next);
      return next;
    });
  }, []);

  return { config, updateConfig };
}
