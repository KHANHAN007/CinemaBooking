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
    trailer: string;
    status: 'now-showing' | 'coming-soon' | 'special-screening';
    views: number;
    createdAt: string;
    updatedAt: string;
}

export type HeroBanner =
    | { type: 'event', image: string, title?: string, description?: string, link?: string }
    | { type: 'movie'; movie: Movie }