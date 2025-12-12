import axiosInstance from '../axios';
import type { News, Promotion } from '@/types';

export const promotionsApi = {
    getActive: () => {
        return axiosInstance.get<Promotion[]>('/promotions?status=active');
    },

    getAll: () => {
        return axiosInstance.get<Promotion[]>('/promotions');
    }
};

export const newsApi = {
    getLatest: (limit: number = 6) => {
        return axiosInstance.get<News[]>(`/news?limit=${limit}`);
    },

    getAll: () => {
        return axiosInstance.get<News[]>('/news');
    }
};
