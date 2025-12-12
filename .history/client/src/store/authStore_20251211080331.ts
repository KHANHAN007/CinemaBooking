import { User } from "@/types";

interface AuthState{
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    updateUser: (user: Partial<User>) => void;
    logout: () => void;
    getUser: () => User | null;
    getToken: () => string | null;
    isAuthenticated: () => boolean;
}