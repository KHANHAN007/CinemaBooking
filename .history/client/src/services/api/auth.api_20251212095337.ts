import axiosInstance from '../axios';

interface LoginCredentials {
    email: string;
    password: string;
}

interface RegisterData {
    name: string;
    email: string;
    password: string;
}

interface AuthResponse {
    token: string;
    user: {
        id: number;
        name: string;
        email: string;
    };
}

export const authApi = {
    /**
     * Login user
     * @param credentials - User login credentials
     * @returns Auth response with token and user data
     */
    login: (credentials: LoginCredentials) => {
        return axiosInstance.post<AuthResponse>('/auth/login', credentials);
    },

    /**
     * Register new user
     * @param data - User registration data
     * @returns Auth response with token and user data
     */
    register: (data: RegisterData) => {
        return axiosInstance.post<AuthResponse>('/auth/register', data);
    },

    /**
     * Logout current user
     */
    logout: () => {
        return axiosInstance.post('/auth/logout');
    },

    /**
     * Get current user profile
     */
    getCurrentUser: () => {
        return axiosInstance.get('/auth/me');
    }
};
