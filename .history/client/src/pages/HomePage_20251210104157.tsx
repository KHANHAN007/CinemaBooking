import { Button, Carousel, message, Spin, Typography } from 'antd'
import { useEffect, useState } from 'react'
import { moviesApi, newsApi, promotionsApi, bannersApi } from '@routes/services';
import { Banner, HeroBanner, Movie, News, Promotion } from '@/types'
import { Link } from 'react-router-dom';
import { ROUTES } from '@config';
import '../styles/pages/HomePage.css';
const { Title } = Typography;
function HomePage() {
    const [nowShowingMovies, setNowShowingMovies] = useState<Movie[]>([]);
    const [comingSoonMovies, setComingSoonMovies] = useState<Movie[]>([]);
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [news, setNews] = useState<News[]>([]);
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);

    const heroBanners: HeroBanner[] = banners.map((banner): HeroBanner => {
        if (banner.type === 'event') {
            return {
                type: 'event',
                image: banner.image || '',
                title: banner.title,
                link: banner.link,
            }
        } else {
            const movie = nowShowingMovies.find(m => m.id === banner.movieId);
            if (movie) {
                return {
                    type: 'movie',
                    movie: movie,
                };
            }
            return {
                type: 'event',
                image: '',
            }
        }
    }).filter(b => b.type === 'movie' || b.image);
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [nowShowing, comingSoon, promotionsData, newsData, bannersData] = await Promise.all([
                moviesApi.getNowShowing(),
                moviesApi.getComingSoon(),
                promotionsApi.getActive(),
                newsApi.getLatest(6),
                bannersApi.getActive(),
            ]);
            setNowShowingMovies(nowShowing.data || []);
            setComingSoonMovies(comingSoon.data || []);
            setPromotions(promotionsData.data || []);
            setNews(newsData.data || []);
            setBanners(bannersData.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            message.error('Không thể tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };
    if (loading) {
        return (
            <div className='loading-container'>
                <Spin size="large" />
            </div>
        );
    }
    return (
        <div className="home-page">
            <section className="hero-section">
                <Carousel autoplay autoplaySpeed={5000} effect="fade" className="hero-carousel">
                    {heroBanners.map((banner, index) => {
                        if (banner.type === 'event') {
                            // Event banner - just image, no overlay
                            return (
                                <div key={index} className="hero-slide">
                                    <div
                                        className="hero-background hero-event"
                                        style={{ backgroundImage: `url(${banner.image})` }}
                                    />
                                </div>
                            );
                        } else {
                            // Movie banner - with text overlay
                            const movie = banner.movie;
                            return (
                                <div key={index} className="hero-slide">
                                    <div
                                        className="hero-background"
                                        style={{ backgroundImage: `url(${movie.banner || movie.poster})` }}
                                    >
                                        <div className="hero-overlay">
                                            <div className="hero-content">
                                                <Title level={1} className="hero-title">
                                                    {movie.title}
                                                </Title>
                                                <p className="hero-description">{movie.description}</p>
                                                <div className="hero-actions">
                                                    <Link to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>
                                                        <Button type="primary" size="large">
                                                            Đặt vé ngay
                                                        </Button>
                                                    </Link>
                                                    <Link to={ROUTES.MOVIE_DETAIL.replace(':id', String(movie.id))}>
                                                        <Button size="large" className="btn-outline">
                                                            Chi tiết
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }
                    })}
                </Carousel>
            </section>
        </div>
    );
}

export default HomePage
