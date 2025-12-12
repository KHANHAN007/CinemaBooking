import { STORAGE_KEYS } from "@/config";
import { User } from "@/types";
import { create } from 'zustand';
import { persist } from "zustand/middleware";

interface AuthState {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    updateUser: (user: Partial<User>) => void;
    logout: () => void;
    getUser: () => User | null;
    getToken: () => string | null;
    isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,

            setAuth: (user: User, token: string) => {
                set({ user, token });
            },

            updateUser: (userData: Partial<User>) => set((state) => ({
                user: state.user ? { ...state.user, ...userData } : null
            })),

            logout: () => {
                localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
                localStorage.removeItem(STORAGE_KEYS.USER_INFO);
                set({ user: null, token: null });
            },

            getUser: () => get().user,
            getToken: () => get().token,
            isAuthenticated: () => !!get().token && !!get().user,
        }),
        {
            name: STORAGE_KEYS.USER_INFO,
            partialize: (state) => ({
                user: state.user,
                token: state.token,
            }),
        }
    )
);