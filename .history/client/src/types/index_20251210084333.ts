export type HeroBanner = 
    | { type: 'event', image: string, title?: string, description?: string, link?: string }
    | { type: 'movie'; }