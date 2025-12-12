import { Card, Tag, Button } from 'antd';
import { PlayCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { ROUTES } from '@config';
import { formatCurrency } from '@/utils';
import { useGenres } from '@/hooks/useGenres';
import type { Movie } from '@/types';
import '../../styles/MovieCard.css';

const { Meta } = Card;

interface MovieCardProps {
    movie: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
    const movieDetailPath = ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id));
    const { getGenreNames } = useGenres();
    const genreText = getGenreNames(movie.genreIds);

    return (
        <Card
            hoverable
            className="movie-card"
            style={{ background: 'transparent', border: 'none', height:'auto'}}
            cover={
                <div className="movie-card-cover">
                    <img alt={movie.title} src={movie.poster} style={{ objectFit: 'contain' }} />
                    <div className="movie-card-overlay">
                        <Button
                            type="primary"
                            shape="circle"
                            size="large"
                            icon={<PlayCircleOutlined />}
                            className="play-button"
                        />
                    </div>
                </div>
            }
        >
            <Link to={movieDetailPath} className='movie-card-body-link'>
                <Meta
                    description={
                        <div className="movie-info">
                                <span className='movie-info-text'>{genreText}</span>
                                <span className='movie-info-text'>{movie.releaseDate}</span>
                        </div>
                    }
                    />
                    <div className="movie-title">{movie.title}</div>
            </Link>
        </Card>
    );
};

export default MovieCard;
