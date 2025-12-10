import { Carousel } from 'antd'
import React from 'react'
import { HeroBanner } from 'src/types'


function HomePage() {
    const [banners, setBanners] = React.useState<HeroBanner[]>([]);
    const heroBanners: HeroBanner[] = banners.map((banner):HeroBanner => banner);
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
