import { genresApi } from "@/services/api";
import { Genre } from "@/types";
import { c } from "node_modules/vite/dist/node/types.d-aGj9QkWt";
import { useEffect, useState } from "react";

export const useGenres = () => {
    const [genres, setGenres] = useState<Genre[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<Error | null>(null);
 
    useEffect(() => {
        fetchGenres();
    }, []);

    const fetchGenres = async () => {
        try {
            setLoading(true);
            const response = await genresApi.getAll();
            setGenres(response.data);
        } catch (err) {
            setError(err as Error);
            console.error('Error fetching genres:', err);
        } finally {
            setLoading(false);
        }
    };

    const getGenreById = (id: number): Genre | undefined => {
        return genres.find(genre => genre.id === id);
    }
}