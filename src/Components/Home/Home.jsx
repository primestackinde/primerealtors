import './Home.css'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listArticleCards } from '../../data/blogService.js'
import { formatDate } from '../../config/blogRules.js'
import homeHero from '../../assets/Home1.webp'
import layoutMap from '../../assets/layout.webp'
import natureImage from '../../assets/nature.webp'
import futureplanning from '../../assets/planfuture.webp'

// plot possibilities

import farmhouseImage from '../../assets/formhouse.webp'
import weekendImage from '../../assets/Weekendtrips.webp'
import farmlandImage from '../../assets/farmland.webp'
import organicImage from '../../assets/organic.webp'
import plantationImage from '../../assets/plantation.webp'
import futureHomeImage from '../../assets/futurehome.webp'


// near by attractions
import RamjoiImage from '../../assets/NearBy/Ramoji.webp'
import Cbse from '../../assets/NearBy/CBSE.webp'
import Park from '../../assets/NearBy/Park.webp'
import Sangitemple from '../../assets/NearBy/sangitemple.webp'
import sivalayyam from '../../assets/NearBy/sivalayyam.webp'
import wonderla from '../../assets/NearBy/wonderla.webp'
import LBNagar from '../../assets/NearBy/Lbnagar.webp'
import Koheda from '../../assets/NearBy/Koheda.webp'
import octopus from '../../assets/NearBy/octopus.webp'
import gandhrava from '../../assets/NearBy/gandhrvaresort.webp'
import mountopera from '../../assets/NearBy/mountopera.webp'
import park1 from '../../assets/NearBy/Park1.webp'


const plotUses = [
    ['Farmhouse', 'Create a peaceful farmhouse based on your family lifestyle and future plans.'],
    ['Weekend retreat', 'A private space outside the city for family time and slower weekends.'],
    ['Farm land', 'Use larger plots for plantation, gardening and suitable farming activities.'], 
    ['Organic garden', 'Grow vegetables, herbs, fruit trees and seasonal produce for family use.'],
    ['Plantation', 'Retain existing trees and add new plantation around your own landscape vision.'],
    ['Future home', 'Secure land today and consider residential development when the timing is right.'],
    // ['Investment', 'A smart land investment for long-term growth and future plans.'],
    // ['Nature getaway','A peaceful green space for relaxation and family time.']
    ]
const remoteStepRows = [
    [['Share your requirement', '✉'], ['Prime Realtors shortlists options', '⌕'], ['Layout plans and details shared', '▤']],
    [['Site photos / video walkthrough', '◉'], ['Family or representative site visit', '⌂'], ['Final shortlisting', '✓']],
    [['Documentation coordination', '▣'], ['Registration and handover support', '↗']],
]
const localities = [
    ['Janaharsha', 'Multiple blocks', '2,000+ acres with teak plantations and established roads.', '120 - 2400+ Sq. Yds'], 
    ['Ibrahimpatnam', 'Multiple blocks', 'Strong road connectivity with access to ORR and Vijayawada Highway.', '150 - 1000 Sq. Yds'],
    ['Polkampally', 'Select blocks', 'An emerging area with affordable plots and future potential.', '120 - 600 Sq. Yds'],
    ['Manneguda', 'Select blocks', 'Strategic access to major highways and growing infrastructure.', '200 - 800 Sq. Yds'], 
    ['Raipole', 'Select blocks', 'A quieter locality suited to farmhouse and plantation buyers.', '360 - 1200 Sq. Yds'],
    ['Naganpally', 'Select blocks', 'A well-connected mix of residential and agricultural land.', '120 - 600 Sq. Yds'],
    ['Manorabad', 'Select blocks', 'Growing connectivity with access to nearby regional roads and developing surroundings.', '360 - 1200 Sq. Yds'],
    ['Lingampally', 'Select blocks', 'Developing locality with convenient connectivity and opportunities for residential and farmland investments.', '120 - 600 Sq. Yds'],
    ['Mallikarjuna guda', 'Select blocks', 'Peaceful surroundings with open landscapes, ideal for farmhouse and plantation investments.', '360 - 1200 Sq. Yds'],
    ]
const realtorServices = [
    { icon: 'information', title: 'Clear, genuine property information' },
    { icon: 'requirements', title: 'Understanding your needs, budget and plans' },
    { icon: 'location', title: 'Shortlisting the right plot and location' },
    { icon: 'visit', title: 'GPS-guided site visits and road connectivity' },
    { icon: 'venture', title: 'Detailed guidance on the venture and locality' },
    { icon: 'pricing', title: 'Market-aligned pricing and negotiation support' },
    { icon: 'documents', title: 'Document coordination and verification guidance' },
    { icon: 'buyers', title: 'Connecting buyers and sellers directly' },
    { icon: 'agreement', title: 'Support through agreement and transaction steps' },
]
const serviceIconMarkup = {
    information: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    requirements: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6M9 10h6m-6 4h6m-6 4h3" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    visit: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5 13 13l-4.5 2.5L11 11l4.5-2.5Z" /></>,
    venture: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15m6-12v15" /></>,
    pricing: <><circle cx="12" cy="12" r="9" /><path d="M15 8.5c-.7-.7-1.6-1-3-1-1.7 0-3 .8-3 2s1.2 1.8 3 2 3 .8 3 2-1.3 2-3 2c-1.2 0-2.4-.4-3.2-1.2M12 6v12" /></>,
    documents: <><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5m-9 5 2 2 4-4" /></>,
    buyers: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1H3Zm13-9a3 3 0 1 0-1-5.8M18 14a5 5 0 0 1 3 4.6v1h-3" /></>,
    agreement: <><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 13h6m-6 4h6" /></>,
}
const plotSizes = ['120', '200', '240', '360', '480', '600', '800', '900', '1000', '1200', '2400+']
const opportunities = [['600 Sq. Yds', 'Janaharsha - Block XX', 'East Facing', 'Investment / Future Home'], ['1200 Sq. Yds', 'Janaharsha - Block YY', 'North Facing', 'Farmhouse / Larger Land'], ['240 Sq. Yds', 'Ibrahimpatnam - Block A', 'West Facing', 'Investment'], ['2400+ Sq. Yds', 'Janaharsha - Block ZZ', 'South Facing', 'Farm Land / Plantation']]
const nearbyAttractions = [
    { title: 'Ramoji Film City', distance: '3 km', icon: RamjoiImage, tone: 'tone-1' },
    { title: 'Sanghi Temple', distance: '9 km', icon: Sangitemple, tone: 'tone-2' },
    { title: 'Octopus Commando Training Center', distance: '4 km', icon: octopus, tone: 'tone-3' },
    { title: 'Koheda Fruit Market', distance: '6 km', icon: Koheda, tone: 'tone-4' },
    { title: 'Wonderla ', distance: '10 km', icon: wonderla, tone: 'tone-5' },
    { title: 'L.B. Nagar', distance: '25 km', icon: LBNagar, tone: 'tone-6' },
    { title: 'Neelakanta vidhya peet', distance: '9 km', icon: Cbse, tone: 'tone-7' },
    { title: 'Brundhavanam park', distance: '6 km', icon: Park, tone: 'tone-8' },
    { title: 'Polkampally Shivalayam Temple', distance: '6 km', icon: sivalayyam, tone: 'tone-9' },
    { title: 'Mount opera', distance: '9 km', icon: mountopera, tone: 'tone-10' },
    { title: 'Gandhrava Resort', distance: '6 km', icon: gandhrava, tone: 'tone-11' },
    { title: 'Park', distance: '6 km', icon: park1, tone: 'tone-12' },
]
const locationHighlights = [
    { title: 'Vijayawada Highway', icon: '🛣️' },
    { title: 'Koheda', icon: '🍇' },
    { title: 'Outer Ring Road', icon: '🧭' },
    { title: 'Industrial Park', icon: '🏭' },
    { title: 'Ibrahimpatnam', icon: '📍' },
]

function MetricValue({ value, suffix = '' }) {
    const [currentValue, setCurrentValue] = useState(0)
    const metricRef = useRef(null)
    const numericValue = Number(value)

    useEffect(() => {
        let frameId
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) {
                setCurrentValue(0)
                return
            }

            let startTime
            const animate = (time) => {
                if (!startTime) startTime = time
                const progress = Math.min((time - startTime) / 1400, 1)
                const easedProgress = 1 - Math.pow(1 - progress, 3)
                setCurrentValue(Math.floor(numericValue * easedProgress))
                if (progress < 1) frameId = requestAnimationFrame(animate)
            }

            frameId = requestAnimationFrame(animate)
        }, { threshold: 0.6 })

        if (metricRef.current) observer.observe(metricRef.current)
        return () => {
            observer.disconnect()
            cancelAnimationFrame(frameId)
        }
    }, [numericValue])

    return <strong ref={metricRef}>{currentValue.toLocaleString()}{suffix}</strong>
}

function MetricBand() {
    return (
        <section className="metric-band">
            <div className="content-width metrics-row">
                <div className="metric-card metric-card-acres"><span className="metric-card-tag">Our expertise</span><MetricValue value="7000" suffix="+" /><span className="metric-label">Acres</span><span className="metric-hover-copy">A large established plotted landscape.</span></div>
                <div className="metric-card metric-card-plots"><MetricValue value="80000" suffix="+" /><span className="metric-label">Plots</span><span className="metric-hover-copy">Multiple blocks and plot sizes.</span></div>
                <div className="metric-card metric-card-experience"><MetricValue value="10" suffix="+ years" /><span className="metric-label">Local expertise</span><span className="metric-hover-copy">Knowledge that helps you choose clearly.</span></div>
                <div className="metric-card metric-card-teak"><strong>Teak</strong><span className="metric-label">Plantations</span><span className="metric-hover-copy">Nature already growing with the land.</span></div>
            </div>
        </section>
    )
}

function ServiceIcon({ name }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {serviceIconMarkup[name] || serviceIconMarkup.information}
        </svg>
    )
}

function ServicesSection() {
    return (
        <section className="services-section">
            <div className="services-inner">
                <div className="services-heading">
                    <p className="home-eyebrow">Our services</p>
                    <h2>Guidance at every step of your <em>land journey.</em></h2>
                    <p>From understanding your plans to coordinating the next steps, our team helps make your property search clear and straightforward.</p>
                </div>
                <div className="services-grid">
                    {realtorServices.map((service) => (
                        <article className="service-card" key={service.title}>
                            <span className="service-icon"><ServiceIcon name={service.icon} /></span>
                            <h3>{service.title}</h3>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    )
}

/**
 * Latest published articles on the home page. Gives new guides an internal
 * link from the highest-authority page and keeps the landing page in step
 * with whatever is currently published.
 */
function InsightsSection() {
    const navigate = useNavigate()
    const [articles, setArticles] = useState([])
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        let cancelled = false
        listArticleCards({ status: 'published' })
            .then((cards) => {
                if (cancelled) return
                setArticles(cards.slice(0, 3))
                setFailed(false)
            })
            .catch(() => {
                if (!cancelled) setFailed(true)
            })
        return () => {
            cancelled = true
        }
    }, [])

    // Nothing to show and no problem to report — do not render an empty block.
    if (!failed && articles.length === 0) return null

    return (
        <section className="insights-section content-width">
            <div className="section-heading insights-heading">
                <div>
                    <p className="home-eyebrow">Insights &amp; guides</p>
                    <h2>Read before you <em>decide.</em></h2>
                </div>
                <button className="insights-all" type="button" onClick={() => navigate('/blog')}>
                    View all articles <span aria-hidden="true">&#8599;</span>
                </button>
            </div>

            {failed ? (
                <p className="insights-error" role="alert">
                    Articles could not be loaded right now.{' '}
                    <button type="button" onClick={() => navigate('/blog')}>
                        Open News &amp; Updates
                    </button>
                </p>
            ) : (
                <div className="insights-grid">
                    {articles.map((article) => (
                        <button
                            className="insights-card"
                            key={article.id}
                            type="button"
                            onClick={() => navigate(`/blog/${article.slug}`)}
                        >
                            <span className="insights-card-media">
                                <img
                                    src={article.heroImage}
                                    alt={article.heroImageAlt || article.title}
                                    loading="lazy"
                                    decoding="async"
                                />
                            </span>
                            <span className="insights-card-body">
                                <span className="insights-card-meta">
                                    {article.category} · {formatDate(article.publishedAt)}
                                </span>
                                <span className="insights-card-title">{article.title}</span>
                                <span className="insights-card-summary">{article.summary}</span>
                                <span className="insights-card-cta">Read article &#8599;</span>
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    )
}

function Home() {
    const navigate = useNavigate()
    const [isLayoutOpen, setIsLayoutOpen] = useState(false)

    return (
        <main className="home-page" id="home">
            {/* plot possibilities */}
            <section className="possibility-section content-width-evry">
                <div className="section-heading">
                    <p className="home-eyebrow">What can your land become?</p>
                    <h2>Every Investment Carries a <em>Possibility.</em></h2>
                </div>
                <div className="possibility-list">
                    {plotUses.map(([title, text], index) => {
                    const possibilityImages = {
                        Farmhouse: farmhouseImage,
                        'Weekend retreat': weekendImage,
                        'Farm land': farmlandImage,
                        'Organic garden': organicImage,
                        Plantation: plantationImage,
                        'Future home': futureHomeImage,
                    }

                    return (
                    <article className="possibility-card" key={title}>
                        {/* <span>0{index + 1}</span> */}
                        <div className='possi-blii-image'>
                            <img src={possibilityImages[title]} alt={`${title} land use`} className='possibl-image' loading="lazy" decoding="async" width="360" height="240" />
                        </div>
                        <div className="posible-card-cont">
                            <h3>{title}</h3>
                            <p>{text}</p>
                            {/* <button type="button" onClick={() => navigate('#find-land')}>Explore suitable plots &#8599;</button> */}
                        </div>
                       
                    </article>)})}
                </div>
            </section>
            <section className="janaharsha-hero">
                <div className="hero-content-wrap">
                    <div className="hero-copy">
                        <p className="home-eyebrow">
                            <span /> Janaharsha, Hyderabad
                        </p>
                        <h1>Own Land Today.<br />
                            <em>Build a Legacy for Generations.</em>
                        </h1>
                        <p className="hero-lead">An established plotted landscape near Ramoji Film City, where your family can begin with land today and shape its future over time.</p>
                        <div className="hero-actions">
                            <button className="home-button home-button-primary" type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Find a plot <span>&#8599;</span></button>
                            {/* <button className="home-button home-button-outline" type="button" onClick={() => navigate('/buy-sell?tab=visit#contact-details')}>Book a site visit</button> */}
                        </div>
                    </div>
                    <div className="janaharsha-art" aria-label="Illustration of a farmhouse plot near Hyderabad">
                       <img src={homeHero} alt="Aerial view of Janaharsha plotted landscape with roads and greenery" fetchPriority="high" decoding="async" width="600" height="340" />
                    </div>
                </div>
            </section>
            {/* metric band */}
            <MetricBand />
            {/* our services */}
            <ServicesSection />
             {/* nearby attractions */}
            <section className="attraction-section">
                <div className="content-width attraction-shell">
                    <div className="attraction-map-card">
                        <div className="attraction-card-header">
                            <h2>Nearby Attractions</h2>
                            <span className="map-north" aria-label="North direction">N</span>
                        </div>
                        <div className="attraction-map-grid">
                            {nearbyAttractions.map((item) => (
                                <div className={`attraction-pill ${item.tone}`} key={item.title}>
                                    <span className="attraction-icon" aria-hidden="true"> 
                                          {typeof item.icon === 'string' && (item.icon.startsWith('/') || item.icon.includes('/')) ? (
                                                <img src={item.icon} alt={item.title} loading="lazy" decoding="async" width="280" height="180" />
                                            ) : (
                                                item.icon
                                            )}
                                    </span>
                                    <div>
                                        <strong>{item.title}</strong>
                                        <small>{item.distance}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* <div className="location-highlight-card">
                        <h2>Location Highlights</h2>
                        <ul className="location-highlight-list">
                            {locationHighlights.map((item) => (
                                <li key={item.title}>
                                    <span className="location-icon" aria-hidden="true">{item.icon}</span>
                                    <span>{item.title}</span>
                                </li>
                            ))}
                        </ul>
                    </div> */}
                </div>
            </section>
            {/* <section className="foundation-section">
                <div className="foundation-inner">
                    <div className="foundation-heading">
                        <p className="foundation-eyebrow">An established venture</p>
                        <h2>A strong foundation for <em>what comes next.</em></h2>
                        <p>Janaharsha was completed in 2006. Its established setting brings together planned roads, electricity infrastructure in applicable areas, and access to Hyderabad’s southern growth corridor.</p>
                        <div className="foundation-year"><strong>2006</strong><span>Project completed</span></div>
                    </div>
                    <div className="foundation-list">
                        <article>
                            <span className="foundation-number">01</span>
                            <span className="foundation-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="1" /><path d="M8 3v4m8-4v4M4 10h16M8 14h3m-3 3h6" /></svg></span>
                            <div><h3>Established since 2006</h3><p>A plotted landscape with years of natural growth.</p></div>
                        </article>
                        <article>
                            <span className="foundation-number">02</span>
                            <span className="foundation-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 21 8 3m8 18L13 3M9 7h6m-7 5h8m-9 5h10" /></svg></span>
                            <div><h3>Roads and connectivity</h3><p>Internal roads with routes toward ORR and major highways.</p></div>
                        </article>
                        <article>
                            <span className="foundation-number">03</span>
                            <span className="foundation-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" /></svg></span>
                            <div><h3>Power infrastructure</h3><p>Electricity is available in applicable parts of the venture.</p></div>
                        </article>
                        <article>
                            <span className="foundation-number">04</span>
                            <span className="foundation-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg></span>
                            <div><h3>Near Ramoji Film City</h3><p>In a recognised destination corridor south of Hyderabad.</p></div>
                        </article>
                    </div>
                </div>
            </section> */}
            {/* Future Planning */}
            <section className="future-section content-width" id="about">
                <div className="section-intro">
                    <p className="home-eyebrow">More than land</p>
                    <h2>A plan for the <em>future.</em></h2>
                    <h3>Own today. Create tomorrow.</h3>
                    <p>Land does not always need to be developed immediately. A plot purchased today can be planned gradually over the next 8-12 years and beyond, based on your family&apos;s requirements.</p><p>Buy a piece of land today and give your family the freedom to decide what it becomes tomorrow.</p>
                </div>
                  <div className="future-copy">
                    <img src={futureplanning} alt="Strategic future planning for Janaharsha land ownership" className='future-paln-img' loading="lazy" decoding="async" width="540" height="360" />
                </div>
            </section>
            {/* Nature Plan */}
            <section className="nature-section">
                <div className="content-width nature-row">
                    <div className="nature-art">
                       <img src={natureImage} alt="Green agricultural landscape with a field and trees" className="nature-image" loading="lazy" decoding="async" width="540" height="360" />
                    </div>
                    <div className="nature-copy">
                        <p className="home-eyebrow">A landscape years in the making</p>
                        <h2>Nature is already part of the <em>plan.</em></h2>
                        <p>Parts of Janaharsha contain teak plantations established during the earlier development period. Instead of starting with completely barren land, buyers may find opportunities where nature has already had years to establish itself.</p>
                        <div className="nature-points">
                            <span>Preserve existing trees</span>
                            <span>Add fruit-bearing trees</span>
                            <span>Create walking paths</span>
                            <span>Plan a farmhouse around the landscape</span>
                        </div>
                    </div>
                </div>
            </section>
            {/* WHAT YOU NEED */}
            <section className="find-section content-width" id="find-land">
                <div className="find-heading">
                    <p className="home-eyebrow">Find land by your requirement</p>
                    <h2>Start with what you <em>Need.</em></h2>
                    <p>Tell us your requirement and Prime Realtors will help you shortlist the right block, plot size and purpose.</p>
                    <div className="finder-note"><span>01</span><span>Choose a size or purpose to begin</span></div>
                    <button className="home-button home-button-primary finder-cta" type="button" onClick={() => navigate('/buy-sell?tab=buy')}><span><small>Ready to explore?</small>Find suitable plots</span><b aria-hidden="true">&#8599;</b></button>
                </div>
                <div className="find-options">
                    <div className="finder-group"><div className="finder-group-heading"><h3>By plot size</h3><span>11 options</span></div><div className="filter-list">{plotSizes.map((size) => <button type="button" onClick={() => navigate('/buy-sell?tab=buy')} key={size}>{size} <small>Sq. Yds</small></button>)}</div></div>
                    <div className="finder-group"><div className="finder-group-heading"><h3>By purpose</h3><span>06 options</span></div><div className="filter-list"><button type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Investment</button><button type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Future home</button><button type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Farmhouse</button><button type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Farm land</button><button type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Plantation</button><button type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Weekend retreat</button></div></div>
                    
                </div>
            </section>
           {/* LOCALITY */}
            <section className="locality-section">
                <div className="content-width-local">
                    <div className="section-heading locality-heading">
                        <p className="home-eyebrow">Our presence</p>
                        <h2 >Local knowledge across the Janaharsha <em>Landscape.</em></h2>
                    </div>
                    <div className="locality-map-board">
                        <button className="locality-map-trigger" type="button" onClick={() => setIsLayoutOpen(true)} aria-label="Open Janaharsha layout map">
                            <img src={layoutMap} alt="Janaharsha layout map preview" loading="lazy" decoding="async" width="600" height="440" />
                            <span className="locality-map-trigger-copy"><strong>View layout map</strong><small>Click to explore connectivity</small></span>
                            <span className="locality-map-trigger-icon" aria-hidden="true">&#8599;</span>
                        </button>
                    </div>
                    {isLayoutOpen && <div className="layout-modal" role="dialog" aria-modal="true" aria-label="Janaharsha layout map">
                        <button className="layout-modal-backdrop" type="button" onClick={() => setIsLayoutOpen(false)} aria-label="Close layout map" />
                        <div className="layout-modal-content">
                            <div className="layout-modal-header"><div><span>Janaharsha layout</span><small>Location guide · Not to scale</small></div><button type="button" onClick={() => setIsLayoutOpen(false)} aria-label="Close layout map">&#10005;</button></div>
                            <img src={layoutMap} alt="Janaharsha layout map showing nearby roads, blocks and landmarks" loading="lazy" decoding="async" width="1200" height="880" />
                        </div>
                    </div>}
                    <div className="locality-list">
                        {localities.map(([name, type, description, sizes]) => 
                        <article className="locality-card" key={name}>
                            <div>
                                <span>{type}</span>
                                <h3>{name}</h3>
                                <p>{description}</p>
                            </div>
                            <footer>
                                <small>Plot sizes</small>
                                <strong>{sizes}</strong>
                                {/* <button type="button" onClick={() => navigate('#contact')}>View available plots &#8599;</button> */}
                            </footer>
                        </article>)}
                    </div>
                </div>
            </section> 
          {/* NRI / remote buyer support */}
            <section className="remote-section">
                <div className="content-width remote-row">
                    <div>
                        <p className="home-eyebrow">NRI / remote buyer support</p>
                        <h2>Property Search Made Easy.</h2>
                        
                    </div>
                    <div className="remote-steps">
                        {remoteStepRows.map((row, rowIndex) =>
                            <div className={`remote-step-row${rowIndex % 2 === 1 ? ' remote-step-row-reverse' : ''}`} key={rowIndex}>
                                {row.map(([step, icon]) =>
                                    <article className="remote-step" key={step}>
                                        <span className="remote-step-icon" aria-hidden="true">{icon}</span>
                                        <p>{step}</p>
                                    </article>)}
                            </div>)}
                    </div>
                    <button className="home-button home-button-light" type="button" onClick={() => navigate('/contact')}>Schedule a  consultation <span>&#8599;</span></button>
                </div>
            </section>

            {/* Latest published articles */}
            {/* <InsightsSection /> */}

              {/* Looking to buy? */}
            <section className="look-support-section " id="selling">
                <div className="support-card">
                    <p className="home-eyebrow">Looking to buy?</p>
                    <h2>Tell us what you are looking for.</h2>
                    <p>Preferred plot size, budget, location, purpose and facing preference.</p>
                    <button className="home-button home-button-primary" type="button" onClick={() => navigate('/buy-sell?tab=buy')}>Create buying requirement</button>
                </div>
                <div className="support-card support-card-light">
                    <p className="home-eyebrow">Already own a plot?</p>
                    <h2>Share it with a serious buyer.</h2>
                    <p>Block, plot number, plot size, expected price and contact details.</p>
                    <button className="home-button home-button-outline" type="button" onClick={() => navigate('/buy-sell?tab=sell')}>Submit plot for sale</button>
                </div>
            </section>
          
        </main>
    )
}

export default Home
