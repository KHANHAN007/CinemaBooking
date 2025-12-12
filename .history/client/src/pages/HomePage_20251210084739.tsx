import { Carousel } from 'antd'
import React from 'react'


function HomePage() {
    return (
        <div className="home-page">
            <section className="hero-section">
                <Carousel autoplay autoplaySpeed={5000} effect='fade' className='hero-carousel'>
                    {}
                </Carousel>
            </section>
        </div>
    )
}

export default HomePage
