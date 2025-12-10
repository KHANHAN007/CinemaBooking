import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { API_CONFIG, STORAGE_KEYS } from "@config";
import { config } from "dotenv";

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
    
)
