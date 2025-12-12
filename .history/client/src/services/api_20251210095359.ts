import axiosInstance from './axios';
import type { AxiosResponse } from 'axios';
import { FilterParams, Movie } from 'src/types';

export const moviesApi = {
    getAll: (params?: FilterParams): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params }),
    getById: (id: number): Promise<AxiosResponse<Movie>> =>
        axiosInstance.get(`/movies/${id}`),
    create: (data: Partial<Movie>): Promise<AxiosResponse<Movie>> =>
        axiosInstance.post('/movies', data),
    update: (id: number, data: Partial<Movie>): Promise<AxiosResponse<Movie>> =>
        axiosInstance.patch(`/movies/${id}`, data),
    delete: (id: number): Promise<AxiosResponse<void>> =>
        axiosInstance.delete(`/movies/${id}`),
    getByTheater: (theaterId: number, params?: FilterParams): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get(`/theaters/${theaterId}/movies`, { params }),
    getNowShowing: (): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params: { status: 'now-showing' } }),
    getComingSoon: (): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params: { status: 'coming-soon' } }),
};