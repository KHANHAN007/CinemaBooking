import axiosInstance from './axios';
import type { AxiosResponse } from 'axios';
import { FilterParams, Movie } from 'src/types';

export const moviesApi = {
    getAll: (params?: FilterParams): Promise<AxiosResponse<Movie[]>> => 
        axiosInstance.get('/movies', { params }),
    getById: (id: number): Promise<AxiosResponse<Movie>> =>
        axiosInstance.get(`/movies/${id}`),
    c
}