import axiosInstance from '../axios';
import type { Banner } from '@/types';

export const bannersApi = {
    getActive: () => {
        return axiosInstance.get<Banner[]>('/banners?status=active');
    },

    getAll: () => {
        return axiosInstance.get<Banner[]>('/banners');
    }
};
