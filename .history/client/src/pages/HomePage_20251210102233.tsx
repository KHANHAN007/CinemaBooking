import { Carousel, message, Spin } from 'antd'
import { useEffect, useState } from 'react'
import { moviesApi, newsApi, promotionsApi, bannersApi } from '@routes/services';
import { Banner, HeroBanner, Movie, News, Promotion } from '@/types'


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
                <Carousel autoplay autoplaySpeed={5000} effect='fade' className='hero-carousel'>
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
                                <div key={index} className='hero-slide'>
                                    <div
                                        className="hero-background"
                                        style={{ backgroundImage: `url(${movie.banner || movie.poster})` }}
                                    >
                                        <div className='hero-orverlay'>
                                            <div className='hero-content'>
                                                
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        }
                    })}
                </Carousel>
            </section>
        </div>
    );
}

export default HomePage
