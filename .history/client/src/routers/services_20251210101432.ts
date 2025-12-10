/**
 * Services Router
 * Centralized exports for all API services
 */

export { default as axiosInstance } from '@services/axios';
export {
    moviesApi,
    newsApi,
    promotionsApi,
    bannersApi,
} from '@services/api';

export type { Movie } from '@/types';