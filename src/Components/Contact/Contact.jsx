import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import plotsImage from '../../assets/nature.webp'
import aerialImage from '../../assets/Home1.webp'
import CaptchaChallenge from '../Recaptcha/CaptchaChallenge.jsx'
import './Contact.css'

const teamMembers = [
    { name: 'Mr. Kalyan', phone: '80736 48872', tel: '+918073648872', initials: 'KR' },
    { name: 'Mr. Srinivas', phone: '84639 37607', tel: '+918463937607', initials: 'SR' },
    { name: 'Mr. Shiva', phone: '81064 38696', tel: '+918106438696', initials: 'SH' },
]

function Contact() {
    const navigate = useNavigate()
    const location = useLocation()
    const captchaRef = useRef(null)
    const [captchaValid, setCaptchaValid] = useState(false)
    const [captchaStatus, setCaptchaStatus] = useState('')

    useEffect(() => {
        if (location.hash === '#contact-details') {
            document.getElementById('contact-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }, [location.hash])

    const submitContactForm = (event) => {
        event.preventDefault()
        const form = event.currentTarget
        setCaptchaStatus('')

        if (!captchaRef.current?.validate()) return

        const whatsappTab = window.open('about:blank', '_blank')
        if (!whatsappTab) {
            captchaRef.current?.reset()
            setCaptchaStatus('Allow pop-ups to continue to WhatsApp.')
            return
        }

        const formData = new FormData(form)
        const message = [
            'New Prime Realtors enquiry',
            `Name: ${formData.get('name')}`,
            `Phone: ${formData.get('phone')}`,
            `Email: ${formData.get('email')}`,
            `Address: ${formData.get('address')}`,
        ].join('\n')

        whatsappTab.opener = null
        whatsappTab.location.replace(`https://wa.me/918073648872?text=${encodeURIComponent(message)}`)
        form.reset()
        captchaRef.current?.reset()
        navigate('/thank-you')
    }

    return (
        <main className="contact-page">
            {/* <section className="contact-intro" aria-labelledby="contact-title">
                <p className="contact-kicker"><span aria-hidden="true" /> Prime Realtors · Janaharsha</p>
                <h1 id="contact-title">Let’s find the right <em>ground</em> for you.</h1>
                <p className="contact-intro-copy">
                    Whether you’re looking to buy, sell, or simply explore, our team is here to make your next step clear.
                </p>
            </section> */}

            <section className="contact-request" aria-labelledby="contact-form-title">
                <div className="contact-request-copy">
                    <p className="contact-eyebrow">Enquiry form</p>
                    <h2 id="contact-form-title">Let’s plan your <em>next step.</em></h2>
                    <p>Share your contact details and what you’re looking for. Our team will be in touch to help you explore your options.</p>
                    <figure className="contact-visual">
                        <img className="contact-visual-main" src={plotsImage} alt="Landscaped plots and palm-lined roads at Janaharsha" loading="lazy" />
                        <figcaption>
                            <span>Visit Janaharsha</span>
                            <strong>See the land for yourself.</strong>
                        </figcaption>
                        <img className="contact-visual-inset" src={aerialImage} alt="Aerial view of roads and plots at the development" loading="lazy" />
                    </figure>
                </div>
                <form className="contact-form" onSubmit={submitContactForm} aria-labelledby="contact-form-title">
                    <div className="contact-form-fields">
                        <label htmlFor="contact-name">Your name
                            <input id="contact-name" name="name" type="text" placeholder="e.g. Ananya Rao" autoComplete="name" required />
                        </label>
                        <label htmlFor="contact-phone">Phone number
                            <input id="contact-phone" name="phone" type="tel" inputMode="tel" placeholder="+91 00000 00000" autoComplete="tel" required />
                        </label>
                        <label className="contact-field-full" htmlFor="contact-email">Email address
                            <input id="contact-email" name="email" type="email" inputMode="email" placeholder="you@example.com" autoComplete="email" required />
                        </label>
                        <label className="contact-field-full" htmlFor="contact-address">What are you looking for?
                            <textarea id="contact-address" name="address" rows="3" placeholder="Tell us your preferred location or any details that might help..." autoComplete="street-address" required />
                        </label>
                    </div>

                    <CaptchaChallenge ref={captchaRef} onValidityChange={setCaptchaValid} className="contact-captcha" />
                    {captchaStatus && <p className="contact-captcha-status" role="alert">{captchaStatus}</p>}
                    <button className="contact-form-submit" type="submit" disabled={!captchaValid}>Send your enquiry <span aria-hidden="true">↗</span></button>
                    <p className="contact-form-note"><span aria-hidden="true">✓</span> Your details are only used to respond to your enquiry.</p>
                </form>
            </section>

            <section className="contact-content-tab" id="contact-details" aria-label="Contact Prime Realtors">
                <div className="contact-details">
                    <div className="contact-detail-info">
                        <div className="contact-list-heading">
                            <p className="contact-eyebrow">We’re easy to reach</p>
                            <h2>Meet your local <em>team.</em></h2>
                            <p>Speak with the people who know the area. We can help with your property enquiry, a site visit, or your next step.</p>
                        </div>

                        <div className="contact-team-list">
                            {teamMembers.map((member) => (
                                <article className="contact-team-card" key={member.name}>
                                    <div className="contact-team-photo">
                                        <div className="contact-team-placeholder" role="img" aria-label={`${member.initials}, ${member.name}`}><span>{member.initials}</span></div>
                                    </div>
                                    <div className="contact-team-content">
                                        <small>Prime Realtors team</small>
                                        <h3>{member.name}</h3>
                                        <a className="contact-team-call" href={`tel:${member.tel}`}>
                                            <span className="contact-team-call-icon" aria-hidden="true">
                                                <svg viewBox="0 0 24 24" focusable="false">
                                                    <path d="M7.1 3.5H4.4c-.5 0-.9.4-.9.9C3.5 13.2 10.8 20.5 19.6 20.5c.5 0 .9-.4.9-.9v-2.7c0-.5-.4-.9-.9-.9-1.6 0-3.1-.3-4.5-.8-.4-.1-.8 0-1.1.3l-1.7 1.7a14.5 14.5 0 0 1-5.4-5.4l1.7-1.7c.3-.3.4-.7.3-1.1-.5-1.4-.8-2.9-.8-4.5 0-.5-.4-.9-.9-.9Z" />
                                                </svg>
                                            </span>
                                            <span className="contact-team-call-copy">
                                                <small>Call {member.name}</small>
                                                <strong>{member.phone}</strong>
                                            </span>
                                            <span className="contact-detail-arrow" aria-hidden="true">↗</span>
                                        </a>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="contact-secondary-links">
                            <a className="contact-email-link" href="https://wa.me/918073648872" target="_blank" rel="noreferrer">
                                <span className="contact-email-mark contact-whatsapp-icon" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" focusable="false">
                                        <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.5 4.1 1.6 5.9L.2 24l6.4-1.7a11.8 11.8 0 0 0 5.5 1.4h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.3-6.2-3.5-8.4ZM12.2 21.7c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.9 9.9 0 0 1-1.5-5.2c0-5.5 4.5-10 10-10 2.7 0 5.2 1 7.1 2.9 1.9 1.9 2.9 4.4 2.9 7.1 0 5.4-4.5 9.9-10.1 9.9Zm5.5-7.4c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.7.9-.8 1.1-.2.2-.3.2-.6.1-1.6-.8-2.7-1.4-3.8-3.2-.3-.5.3-.5.8-1.6.1-.2.1-.4 0-.6-.1-.2-.7-1.8-1-2.5-.3-.7-.5-.6-.7-.6h-.6c-.2 0-.6 0-.9.4-.3.3-1.1 1-1.1 2.6 0 1.5 1.1 3 1.2 3.2.2.2 2.1 3.3 5.1 4.5 1.9.8 2.7.9 3.7.8.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.1-1.3-.1-.3-.3-.4-.6-.5Z" />
                                    </svg>
                                </span>
                                <span><small>WhatsApp us</small><strong>+91 80736 48872</strong></span>
                                <span className="contact-detail-arrow" aria-hidden="true">↗</span>
                            </a>
                            <a className="contact-email-link" href="mailto:primerealtors.janaharsha@gmail.com">
                                <span className="contact-email-mark" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" focusable="false">
                                        <path d="M3.5 5.5h17v13h-17z" />
                                        <path d="m4 6.5 8 6 8-6" />
                                    </svg>
                                </span>
                                <span><small>Email us</small><strong>primerealtors.janaharsha@gmail.com</strong></span>
                                <span className="contact-detail-arrow" aria-hidden="true">↗</span>
                            </a>
                        </div>

                        <div className="contact-office">
                            <span className="contact-office-mark" aria-hidden="true">
                                <svg viewBox="0 0 24 24" focusable="false">
                                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                                    <circle cx="12" cy="10" r="2.5" />
                                </svg>
                            </span>
                            <div className="contact-office-copy">
                                <small>Visit our office</small>
                                <p>Prime Realtors, QP-11, Dream City II (Sagar Block), Ibrahimpatnam, Telangana, 501506.</p>
                            </div>
                            <a className="contact-office-directions" href="https://maps.google.com/?q=Prime+Realtors+QP-11+Dream+City+II+Ibrahimpatnam+Telangana+501506" target="_blank" rel="noreferrer">
                                Get directions <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default Contact
