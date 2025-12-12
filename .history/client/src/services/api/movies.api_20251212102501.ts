import axiosInstance from '../axios';
import type { Movie } from '@/types';

export const moviesApi = {
    getNowShowing: () => {
        return axiosInstance.get<Movie[]>('/movies?status=now_showing');
    },

    getComingSoon: () => {
        return axiosInstance.get<Movie[]>('/movies?status=coming_soon');
    },

    getById: (id: number) => {
        return axiosInstance.get<Movie>(`/movies/${id}`);
    },

    getAll: () => {
        return axiosInstance.get<Movie[]>('/movies');
    }
};
