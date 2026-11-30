import './App.css'
import { lazy, Suspense, useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'

import Header from './Components/Header/Header.jsx'
import Footer from './Components/Footer/Footer.jsx'
import SEO from './Components/SEO/SEO.jsx'

// Route-based code splitting for Core Web Vitals (TBT/INP & faster initial bundle)
const Home = lazy(() => import('./Components/Home/Home.jsx'))
const Presence = lazy(() => import('./Components/Presence/Presence.jsx'))
const Explore = lazy(() => import('./Components/Explore/Expolre.jsx'))
const Contact = lazy(() => import('./Components/Contact/Contact.jsx'))
const BuySell = lazy(() => import('./Components/Buysell/buysell.jsx'))
const ThankYou = lazy(() => import('./Components/ThankYou/ThankYou.jsx'))
const Gallery = lazy(() => import('./Components/Gallery/Gallery.jsx'))
const Blog = lazy(() => import('./Components/Blog/Blog.jsx'))
const BlogView = lazy(() => import('./Components/Blog/BlogView.jsx'))
const AdminPortal = lazy(() => import('./Components/Admin/AdminPortal.jsx'))
const FAQs = lazy(() => import('./Components/FAQs/FAQs.jsx'))
const PrivacyPolicy = lazy(() => import('./Components/PrivacyPolicy/PrivacyPolicy.jsx'))
const TermsAndConditions = lazy(() => import('./Components/TermsAndConditions/TermsAndConditions.jsx'))

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function RouteLoading() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '32px', height: '32px', borderRadius: '50%', border: '3px solid #dce5d7', borderTopColor: '#275b3b', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

/** Legacy news-update URLs are served by a 301 at the edge; this covers local dev. */
function NewsUpdateAlias() {
  const { slug } = useParams()
  const suffix = slug ? `/${encodeURIComponent(slug)}` : ''
  return <Navigate to={`/blog${suffix}`} replace />
}

/** Real not-found state (the edge function returns 404 for these paths too). */
function NotFound() {
  return (
    <main className="not-found-page">
      <p className="not-found-code">404</p>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist, has been hidden, or has moved.</p>
      <div className="not-found-actions">
        <Link to="/">Back to Home</Link>
        <Link to="/blog">Blogs</Link>
        <Link to="/contact">Contact Us</Link>
      </div>
    </main>
  )
}

function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <div className="app-shell">
      {/* Also renders on /admin: it applies the noindex + private title there,
          the edge function injects the same values into the first HTML. */}
      <SEO />
      {!isAdmin && <Header />}
      <ScrollToTop />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route path="*" element={<NotFound />} />
          <Route path="/" element={<Home />} />
          <Route path="/our-presence" element={<Presence />} />
          <Route path="/explore-janaharsha" element={<Explore />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/buy-sell" element={<BuySell />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogView />} />
          <Route path="/news-update" element={<NewsUpdateAlias />} />
          <Route path="/news-update/:slug" element={<NewsUpdateAlias />} />
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />

        </Routes>
      </Suspense>
      {!isAdmin && <Footer />}
    </div>
  )
}

export default App
