import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Presence.css'
import InstagramFeed from './InstagramFeed'
import { presenceVideos } from './presenceVideos'
import layoutImage from '../../assets/layout.webp'


const locations = [
    ['Janaharsha', 'Multiple Blocks', 'The core Janaharsha venture — 2,000+ acres of plotted land with teak plantations and established roads.', '120 – 2400+ Sq. Yds', 'Ramoji Film City proximity'],
    ['Ibrahimpatnam', 'Multiple Blocks', 'Growing locality with strong road connectivity and access to ORR and Vijayawada Highway.', '150 – 1000 Sq. Yds', 'Ibrahimpatnam Town Center'],
    ['Polkampally', 'Select Blocks', 'Emerging area with affordable plots and good future appreciation potential.', '120 – 600 Sq. Yds', 'Near Koheda Road'],
    ['Manneguda', 'Select Blocks', 'Strategic location with access to major highways and growing infrastructure.', '200 – 800 Sq. Yds', 'Vijayawada Highway Corridor'],
    ['Raipole', 'Select Blocks', 'Quiet locality suitable for farmhouse and plantation-oriented buyers.', '360 – 1200 Sq. Yds', 'Green Belt Area'],
    ['Naganpally', 'Select Blocks', 'Well-connected area with a mix of residential and agricultural land options.', '120 – 600 Sq. Yds', 'Near ORR Access'],
]

const testimonialSamples = [
    {
        quote: 'The team patiently explained the plot options and layout details, making it easier to plan our site visit.',
        name: 'Mouli',
    },
    {
        quote: 'Our visit helped us understand the location, surroundings and available plot sizes more clearly.',
        name: 'Krishna Manohar Yadav',
    },
    {
        quote: 'The team answered our questions openly and guided us through the next steps without pressure.',
        name: 'Hari Priya',
    },
    {
        quote: 'We appreciated having the layout and location details explained in a clear, practical way.',
        name: 'Dakshith Madhav',
    },
    {
        quote: 'A helpful experience from our first enquiry through to exploring the property in person.',
        name: 'Srinivas',
    },
]

const testimonialSlides = [
    ...testimonialSamples,
    ...testimonialSamples.slice(0, 3).map((testimonial) => ({ ...testimonial, isLoopClone: true })),
]

function Presence() {
    const navigate = useNavigate()
    const [activeVideo, setActiveVideo] = useState(null)
    const [isTestimonialsPaused, setIsTestimonialsPaused] = useState(false)
    const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0)
    const [isTestimonialsTransitioning, setIsTestimonialsTransitioning] = useState(true)
    const modalCloseRef = useRef(null)
    const modalTriggerRef = useRef(null)

    useEffect(() => {
        if (!activeVideo) {
            modalTriggerRef.current?.focus()
            return undefined
        }

        const previousOverflow = document.body.style.overflow
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') setActiveVideo(null)
        }

        document.body.style.overflow = 'hidden'
        document.addEventListener('keydown', closeOnEscape)
        modalCloseRef.current?.focus()

        return () => {
            document.body.style.overflow = previousOverflow
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [activeVideo])

    useEffect(() => {
        if (isTestimonialsPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return undefined
        }

        const timer = window.setInterval(() => {
            setActiveTestimonialIndex((index) => Math.min(testimonialSamples.length, index + 1))
        }, 4000)

        return () => window.clearInterval(timer)
    }, [isTestimonialsPaused])

    const openVideo = (video, platform, trigger) => {
        modalTriggerRef.current = trigger
        setActiveVideo({ ...video, platform })
    }

    const renderPlatformVideos = (platform) => presenceVideos[platform].map((video, index) => {
        const cardContent = (
            <>
                <span className="presence-social-video-poster">
                    <img src={video.image} alt="" loading="lazy" />
                    <span className="presence-social-platform">{video.platformLabel}</span>
                    <span
                        className={`presence-social-play${platform === 'youtube' ? ' presence-youtube-play' : ''}`}
                        aria-hidden="true"
                    >
                        <svg viewBox="0 0 24 24" focusable="false">
                            <path d="m9 6 10 6-10 6z" />
                        </svg>
                    </span>
                </span>
                <span className="presence-social-video-title">
                    <strong>{video.title}</strong>
                    <span aria-hidden="true">↗</span>
                </span>
            </>
        )

        if (video.type === 'channel') {
            return (
                <a
                    className="presence-social-video-card presence-channel-card"
                    key={`${video.id}-${index}`}
                    href={video.url}
                    target="_blank"
                    rel="noreferrer"
                >
                    {cardContent}
                </a>
            )
        }

        return (
            <button
                className="presence-social-video-card"
                key={`${video.id}-${index}`}
                type="button"
                onClick={(event) => openVideo(video, platform, event.currentTarget)}
                aria-label={`Play ${video.platformLabel}: ${video.title}`}
            >
                {cardContent}
            </button>
        )
    })

    const scrollTestimonials = (direction) => {
        setActiveTestimonialIndex((index) => Math.max(
            0,
            Math.min(testimonialSamples.length, index + direction),
        ))
    }

    const handleTestimonialsKeyDown = (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault()
            scrollTestimonials(-1)
        } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            scrollTestimonials(1)
        }
    }

    const handleTestimonialsTransitionEnd = (event) => {
        if (
            event.target !== event.currentTarget
            || event.propertyName !== 'transform'
            || activeTestimonialIndex !== testimonialSamples.length
        ) {
            return
        }

        setIsTestimonialsTransitioning(false)
        setActiveTestimonialIndex(0)
        requestAnimationFrame(() => setIsTestimonialsTransitioning(true))
    }

    return (
        <main className="presence-page">
            {/* Hero Section */}
            <section className="presence-hero">
                <div className="presence-hero-content">
                    <div>
                        {/* <p className="presence-eyebrow">Prime Realtors</p> */}
                        <h1>Across the Janaharsha <em>Landscape.</em></h1>
                        <p>Deep local knowledge across Janaharsha and the surrounding localities, with a growing inventory for different land requirements.</p>
                    </div>
                    <div className="presence-hero-art">
                        <img src={layoutImage} alt="Janaharsha plotted layout map" loading="lazy" decoding="async" width="560" height="420" />
                    </div>
                </div>
            </section>
            {/* Social Section */}
            <section className="presence-social-section" aria-labelledby="presence-social-title">
                <div className="presence-social-inner">
                    <div className="presence-community-heading">
                        <div>
                            <p className="presence-eyebrow">From our social channels</p>
                            <h2 id="presence-social-title">See Janaharsha <em>in motion.</em></h2>
                        </div>
                        {/* <p>Explore recent farm-plot ideas and property updates from Prime Realtors.</p> */}
                    </div>

                    <div className="presence-video-platform" aria-labelledby="presence-instagram-title">
                        <div className="presence-video-platform-heading">
                            <h3 id="presence-instagram-title">Instagram</h3>
                            <span>Posts &amp; Reels</span>
                        </div>
                        <InstagramFeed />
                        <a
                            className="presence-instagram-profile"
                            href="https://www.instagram.com/primerealtorsjanaharsha?knvt=MTB5ZW9wOTlsNnYzbA=="
                            target="_blank"
                            rel="noreferrer"
                        >
                            Follow @primerealtors janaharsha on Instagram <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                    <div className="presence-video-platform is-youtube" aria-labelledby="presence-youtube-title">
                        <div className="presence-video-platform-heading">
                            <h3 id="presence-youtube-title">YouTube</h3>
                            <span>Videos</span>
                        </div>
                        <div className="presence-social-video-grid is-youtube">
                            {renderPlatformVideos('youtube')}
                        </div>
                    </div>
                </div>
            </section>

            {activeVideo && (
                <div
                    className="presence-video-modal"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setActiveVideo(null)
                    }}
                >
                    <section
                        className={`presence-video-dialog${activeVideo.platform === 'youtube' ? ' is-youtube' : ''}`}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="presence-video-dialog-title"
                    >
                        <div className="presence-video-dialog-heading">
                            <h2 id="presence-video-dialog-title">{activeVideo.title}</h2>
                            <button
                                ref={modalCloseRef}
                                type="button"
                                onClick={() => setActiveVideo(null)}
                                aria-label="Close video"
                            >
                                <span aria-hidden="true">×</span>
                            </button>
                        </div>
                        <div className={`presence-video-player${activeVideo.platform === 'youtube' ? ' is-youtube' : ''}${activeVideo.platform === 'instagram' ? ' is-instagram' : ''}`}>
                            <iframe
                                src={activeVideo.embedUrl}
                                title={`${activeVideo.platformLabel}: ${activeVideo.title}`}
                                allow="encrypted-media; picture-in-picture; web-share"
                                scrolling="no"
                                allowFullScreen
                            />
                        </div>
                    </section>
                </div>
            )}
            {/*Testimonials */}
            <section
                className="presence-testimonials"
                aria-labelledby="presence-testimonials-title"
                onFocusCapture={() => setIsTestimonialsPaused(true)}
                onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setIsTestimonialsPaused(false)
                    }
                }}
            >
                <div className="presence-testimonials-inner">
                    <div className="presence-testimonials-heading">
                        <div>
                            <p className="presence-eyebrow">Customer stories</p>
                            <h2 id="presence-testimonials-title">Experiences from our <em>community.</em></h2>
                        </div>
                    </div>
                    <div
                        className="presence-testimonials-viewport"
                        role="region"
                        aria-roledescription="carousel"
                        aria-label="Customer testimonials"
                        tabIndex={0}
                        onKeyDown={handleTestimonialsKeyDown}
                    >
                        <div
                            className={`presence-testimonials-track${isTestimonialsTransitioning ? '' : ' is-resetting'}`}
                            style={{
                                transform: `translateX(calc(0px${Array.from(
                                    { length: activeTestimonialIndex },
                                    () => ' - var(--presence-testimonial-step)',
                                ).join('')}))`,
                            }}
                            onTransitionEnd={handleTestimonialsTransitionEnd}
                        >
                            {testimonialSlides.map((testimonial, index) => (
                                <div
                                    className={`presence-testimonial-card${index === activeTestimonialIndex ? ' is-active' : ''}`}
                                    key={testimonial.isLoopClone ? `${testimonial.name}-loop-clone` : testimonial.name}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${(index % testimonialSamples.length) + 1} of ${testimonialSamples.length}`}
                                    aria-hidden={testimonial.isLoopClone || index < activeTestimonialIndex || index >= activeTestimonialIndex + 3}
                                >
                                    <div className="presence-testimonial-mark" aria-hidden="true">“</div>
                                    <p className="presence-testimonial-quote">{testimonial.quote}</p>
                                    <div className="presence-testimonial-author">
                                        <span className="presence-testimonial-avatar" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" focusable="false">
                                                <circle cx="12" cy="8" r="3.5" />
                                                <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
                                            </svg>
                                        </span>
                                        <span>
                                            <strong>{testimonial.name}</strong>
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="presence-testimonials-navigation" role="group" aria-label="Testimonial navigation">
                        <button
                            type="button"
                            aria-label="Previous testimonial"
                            onClick={() => scrollTestimonials(-1)}
                            disabled={activeTestimonialIndex === 0}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
                        </button>
                        <div className="presence-testimonials-dots" role="group" aria-label="Choose a testimonial">
                            {testimonialSamples.map((testimonial, index) => (
                                <button
                                    key={testimonial.name}
                                    type="button"
                                    className={index === activeTestimonialIndex % testimonialSamples.length ? 'is-active' : ''}
                                    aria-label={`Go to testimonial ${index + 1}`}
                                    aria-pressed={index === activeTestimonialIndex % testimonialSamples.length}
                                    onClick={() => setActiveTestimonialIndex(index)}
                                />
                            ))}
                        </div>
                        <button
                            type="button"
                            aria-label="Next testimonial"
                            onClick={() => scrollTestimonials(1)}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                        </button>
                    </div>
                    <div className="presence-testimonials-footer">
                        <p className="presence-testimonials-hint">
                            <span aria-hidden="true">←</span> Slides advance automatically; use arrows or dots to browse <span aria-hidden="true">→</span>
                        </p>
                        <a
                            className="presence-testimonial-link"
                            href="https://g.page/r/CVoQ3dCiV_kxEAI/review"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Share your experience <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                </div>
            </section>

            {/*CTA*/}
            <section className="presence-contact">
                <div className="presence-hero-content">
                    <div className="presence-contact-content">
                        <p className="presence-eyebrow">Looking for a specific area?</p>
                        <h2>Tell us where you want to <em>begin.</em></h2>
                        <p>Contact us with your preferred locality and we will share available options and layout details.</p>
                        {/* <div className="presence-social-links" aria-label="Follow Prime Realtors on social media">
                            <a href="https://www.instagram.com/primerealtorsjanaharsha/" target="_blank" rel="noreferrer" aria-label="Open Prime Realtors Janaharsha on Instagram">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r=".8" className="presence-social-icon-fill" /></svg>
                                <span>Instagram</span>
                            </a>
                            <a href="https://www.facebook.com/PrimeRealtorsJanaharsha/" target="_blank" rel="noreferrer" aria-label="Open Prime Realtors Janaharsha on Facebook">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5h2V3.8c-.4-.1-1.5-.2-2.8-.2-2.8 0-4.7 1.7-4.7 4.8V10H7v3h3v8h4Z" /></svg>
                                <span>Facebook</span>
                            </a>
                            <a href="https://www.youtube.com/@PrimeRealtorsjanaharsha" target="_blank" rel="noreferrer" aria-label="Open Prime Realtors Janaharsha on YouTube">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8Z" /><path d="m10 15.5 5-3.5-5-3.5v7Z" className="presence-social-play" /></svg>
                                <span>YouTube</span>
                            </a>
                        </div> */}
                        <button type="button" onClick={() => navigate('/contact#contact-details')}>Contact Prime Realtors <span aria-hidden="true">&#8599;</span></button>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default Presence