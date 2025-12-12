import { Button, Carousel, Col, message, Row, Spin, Typography } from 'antd'
import { useEffect, useState } from 'react'
import { moviesApi, newsApi, promotionsApi, bannersApi } from '@routes/services';
import { Banner, HeroBanner, Movie, News, Promotion } from '@/types'
import { Link } from 'react-router-dom';
import { ROUTES } from '@config';
import '../styles/HomePage.css';
import { RightOutlined } from '@ant-design/icons';
import MovieCard from '@/components/Movie/MovieCard';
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
                <Carousel autoplay autoplaySpeed={1000} effect="fade" className="hero-carousel">
                    {heroBanners.map((banner, index) => {
                        if (banner.type === 'event') {
                            return (
                                <div key={index} className="hero-slide">
                                    <div
                                        className="hero-background hero-event"
                                        style={{ backgroundImage: `url(${banner.image})` }}
                                    />
                                </div>
                            );
                        } else {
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
            <section className="section movies-section">
                <Row gutter={[16, 16]}>
                    <Col xs={24} lg={19}>
                        <div className="movies-list">
                            <div className="section-header">
                                <Title level={2}>
                                    <span className="section-icon"></span> Phim đang chiếu
                                </Title>
                                <Link to={ROUTES.MOVIES}>
                                    <Button type="link" className="view-all-btn">
                                        Xem tất cả <RightOutlined />
                                    </Button>
                                </Link>
                            </div>
                            <Row gutter={[16, 24]} >
                                {nowShowingMovies.map((movie) => (
                                    <Col xs={12} sm={8} md={6} key={movie.id}>
                                        <div className='movie-card'>
                                            <MovieCard movie={movie} />
                                        </div>
                                    </Col>
                                ))}
                            </Row>
                        </div>
                    </Col>

                    <Col xs={24} lg={5}>
                        <div className="sidebar">
                            <div className="section-header">
                                <Title level={2}>Khuyến mãi</Title>
                                <Link to={ROUTES.PROMOTIONS}>
                                    <Button type="link" className="view-all-btn">
                                        Xem tất cả <RightOutlined />
                                    </Button>
                                </Link>
                            </div>
                            <div className="promotions-list">
                                {promotions.slice(0, 3).map((promo) => (
                                    <div key={promo.id} className="promotion-card">
                                        <img src={promo.image} alt={promo.title} />
                                        <div className="promotion-info">
                                            <h4>{promo.title}</h4>
                                            <p>{promo.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="section-header" style={{ marginTop: 24 }}>
                                <Title level={2}>Sự kiện</Title>
                                <Link to={ROUTES.NEWS}>
                                    <Button type="link" className="view-all-btn">
                                        Xem tất cả <RightOutlined />
                                    </Button>
                                </Link>
                            </div>
                            <div className="events-list">
                                {news.slice(0, 3).map((item) => (
                                    <div key={item.id} className="event-card">
                                        <img src={item.image} alt={item.title} />
                                        <div className="event-info">
                                            <h4>{item.title}</h4>
                                            <p>{item.summary}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Col>
                </Row>
            </section>
        </div>
    );
}

export default HomePage
