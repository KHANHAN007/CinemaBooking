import { TIMEOUT } from "dns";

export const THEME_CONFIG = {
  PRIMARY_COLOR: '#e50914',
  SECONDARY_COLOR: '#221f1f',
  SUCCESS_COLOR: '#52c41a',
  WARNING_COLOR: '#faad14',
  ERROR_COLOR: '#f5222d',
  INFO_COLOR: '#1890ff',
};
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_INFO: 'user_info',
  CART: 'cart',
  LANGUAGE: 'language',
  THEME: 'theme',
  FAVORITES: 'favorites',
};