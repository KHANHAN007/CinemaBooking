import axiosInstance from '../axios';
import type { AxiosResponse } from 'axios';
import type { Movie, FilterParams } from '../../types';

export const moviesApi = {
    getAll: (params?: FilterParams): Promise<AxiosResponse<Movie[]>> =>
        axiosInstance.get('/movies', { params }),
    getById: (id: number): Promise<AxiosResponse<Movie>> =>
        axiosInstance.get(`/movies/${id}`),
    
}