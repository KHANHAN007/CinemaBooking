import { Carousel } from 'antd'
import React, { useEffect } from 'react'
import { Banner, HeroBanner, Movie } from 'src/types'


function HomePage() {
    const [nowShowingMovies, setNowShowingMovies] = React.useState<Movie[]>([]);
    const [banners, setBanners] = React.useState<Banner[]>([]);


    const heroBanners: HeroBanner[] = banners.map((banner): HeroBanner => {
        if (banner.type === 'event') {
            return {
                type: 'event',
                image: banner.image||'',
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
                image:'',
            }
        }
    }).filter(b => b.type === 'movie' || b.image);
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => { }
    return (
        <div className="home-page">
            <section className="hero-section">
                <Carousel autoplay autoplaySpeed={5000} effect='fade' className='hero-carousel'>
                    { }
                </Carousel>
            </section>
        </div>
    );
}

export default HomePage
