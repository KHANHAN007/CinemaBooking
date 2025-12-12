import { User } from "@/types";
import axios, { AxiosResponse } from "axios";
import axiosInstance from "../axios";
import { verify } from "crypto";

export const authApi = {
    /**
        * User login
        * @param credentials - email and password
        * @returns User object and JWT token
        */
    login: (credentials: { email: string, password: string }): Promise<AxiosResponse<{ user: User; token: string; message: string }>> =>
        axiosInstance.post('/auth/login', credentials),

    register: (data: Partial<User>): Promise<AxiosResponse<{ user: User; token: string; message: string }>> =>
        axiosInstance.post('/auth/register', data),

    logout: (): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/logout'),

    refreshToken: (): Promise<AxiosResponse<{ token: string }>> =>
        axiosInstance.post('/auth/refresh-token'),

    verifyEmail: (data: { email: string, otp: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/verify-email', data),

    resendOTP: (data: { email: string }): Promise<AxiosResponse<{ message: string }>> =>
        axiosInstance.post('/auth/resend-otp', data),

    
}