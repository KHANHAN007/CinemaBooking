import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Banner, FilterParams } from '../../types';

export const bannersApi = {
    getAll: (params?: FilterParams): Promise<AxiosResponse<Banner[]>> =>
        axiosInstance.get('/banners', { params }),

    
}