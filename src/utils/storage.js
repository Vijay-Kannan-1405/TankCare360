const STORAGE_KEY = 'water_delivery_admin_config';

const DEFAULT_CONFIG = {
  price_per_1000_ltr: 800,
  discount_percent: 0,
};

export function getAdminConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      price_per_1000_ltr: Number(parsed.price_per_1000_ltr) || DEFAULT_CONFIG.price_per_1000_ltr,
      discount_percent: Number(parsed.discount_percent) || DEFAULT_CONFIG.discount_percent,
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function setAdminConfig(config) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
