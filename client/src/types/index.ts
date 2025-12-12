export interface Movie {
    id: number;
    title: string;
    englishTitle: string;
    description: string;
    director: string;
    cast: string[];
    genreIds: number[];
    duration: number;
    releaseDate: string;
    rating: string;
    language: string;
    poster: string;
    banner: string;
    logo?: string;
    trailer: string;
    status: 'now-showing' | 'coming-soon' | 'special-screening';
    views: number;
    createdAt: string;
    updatedAt: string;
}

export type HeroBanner =
    | { type: 'event', image: string, title?: string, link?: string }
    | { type: 'movie'; movie: Movie }

export interface Banner {
    id: number;
    type: 'movie' | 'event';
    title?: string;
    image?: string;
    link?: string;
    movieId?: number;
    order: number;
    status: 'active' | 'inactive';
    createdAt: string;
}
export interface Promotion {
    id: number;
    title: string;
    description: string;
    discount: number;
    discountType: 'percentage' | 'fixed';
    validFrom: string;
    validTo: string;
    image: string;
    terms: string;
    status: 'active' | 'inactive' | 'expired';
}
export interface News {
    id: number;
    title: string;
    slug: string;
    summary: string;
    content: string;
    image: string;
    category: string;
    publishDate: string;
    author: string;
    views: number;
}
export interface FilterParams {
    search?: string;
    status?: string;
    category?: string;
    city?: string;
    date?: string;
    [key: string]: any;
}

export interface Genre {
    id: number;
    name: string;
    slug: string;
    description: string;
}
export interface User {
    id: number;
    email: string;
    password?: string;
    fullName: string;
    phone: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    role: 'admin' | 'user' | 'staff';
    membershipLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
    points: number;
    avatar?: string;
    status: 'active' | 'inactive' | 'blocked';
    createdAt: string;
    updatedAt: string;
}

export interface LoginFormValues {
    email: string;
    password: string;
    remember?: boolean;
}

export interface TicketPrice {
    id: number;
    seatType: 'standard' | 'vip' | 'couple';
    dayType: 'weekday' | 'weekend' | 'holiday';
    screenType: 'IMAX' | '4DX' | '2D' | '3D';
    price: number;
}

export interface Rating {
    id: number;
    movieId: number;
    userId?: number;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

export interface Festival {
    id: number;
    title: string;
    slug: string;
    description: string;
    startDate: string;
    endDate: string;
    venue: string;
    image: string;
    banner: string;
    movies: {
        title: string;
        country: string;
        duration: number;
        date: string;
    }[];
    status: 'upcoming' | 'ongoing' | 'ended';
}

export interface Payment {
    id: number;
    bookingId: number;
    userId: number;
    method: string;
    amount: number;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId: string;
    paymentDate: string;
    createdAt: string;
}

export interface RegisterFormValues {
    email: string;
    password: string;
    confirmPassword: string;
    fullName: string;
    phone: string;
    dateOfBirth: any;
    gender: 'male' | 'female' | 'other';
}