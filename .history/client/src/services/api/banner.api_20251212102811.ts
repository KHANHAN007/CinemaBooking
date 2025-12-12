import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Banner, FilterParams } from '../../types';

/**
 * Banners API
 * Manage banner images and promotional content
 */
export const bannersApi = {
    /**
     * Get all banners
     * @param params - filter parameters (position, status, etc.)
     */
    getAll: (params?: FilterParams): Promise<AxiosResponse<Banner[]>> =>
        axiosInstance.get('/banners', { params }),

    /**
     * Get banner by ID
     * @param id - banner ID
     */
    getById: (id: number): Promise<AxiosResponse<Banner>> =>
        axiosInstance.get(`/banners/${id}`),

    /**
     * Get active banners
     * @param position - optional banner position filter
     */
    getActive: (position?: string): Promise<AxiosResponse<Banner[]>> =>
        axiosInstance.get('/banners', { params: { status: 'active', position } }),

    /**
     * Create new banner (Admin only)
     * @param data - banner data
     */
    create: (data: Partial<Banner>): Promise<AxiosResponse<Banner>> =>
        axiosInstance.post('/banners', data),

    /**
     * Update banner (Admin only)
     * @param id - banner ID
     * @param data - updated banner data
     */
    update: (id: number, data: Partial<Banner>): Promise<AxiosResponse<Banner>> =>
        axiosInstance.patch(`/banners/${id}`, data),

    /**
     * Delete banner (Admin only)
     * @param id - banner ID
     */
    delete: (id: number): Promise<AxiosResponse<void>> =>
        axiosInstance.delete(`/banners/${id}`),
};
