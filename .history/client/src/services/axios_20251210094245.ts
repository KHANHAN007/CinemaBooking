import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { API_CONFIG, STORAGE_KEYS } from "@config";
import { config } from "dotenv";
import { c } from "node_modules/vite/dist/node/types.d-aGj9QkWt";

const axiosInstance: AxiosInstance = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});

axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (token && config.headers) {
            config.headers.Authorization = 'Bearer ' + token;
        }

        if (import.meta.env.DEV) {
            console.log('Request:', config.method?.toUpperCase(), config.url, config.data);
        }
        return config;
    },
    (error: AxiosError) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
)

axiosInstance.interceptors.response.use(
    (response: AxiosResponse) => {
        if (import.meta.env.DEV) {
            console.log('Response:', response.config.url, response.data);
        }
        return response;
    },
    
)