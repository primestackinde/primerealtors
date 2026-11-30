import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate } from '../../config/blogRules.js'
import { listArticleCards } from '../../data/blogService.js'
import './Blog.css'

export default function Blog() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    listArticleCards({ status: 'published' })
      .then((cards) => {
        if (!cancelled) setArticles(cards)
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message || 'Could not load articles.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const retryLoading = async () => {
    setLoading(true)
    setError('')
    try {
      setArticles(await listArticleCards({ status: 'published' }))
    } catch (loadError) {
      setError(loadError.message || 'Could not load articles.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="blog-index">
      <section className="blog-page-hero" aria-labelledby="blog-index-title">
        <p className="blog-page-hero-eyebrow">Prime Realtors Journal</p>
        <h1 id="blog-index-title">Guidance for your land investment journey</h1>
        <p>
          Explore practical insights on open plots, property planning, and life around
          Janaharsha and Ibrahimpatnam.
        </p>
      </section>

      <section className="blog-index-inner" aria-labelledby="blog-latest-title">
        <div className="blog-index-heading" id="latest-guides">
          <div>
            <p className="blog-index-eyebrow">The latest</p>
            <h2 id="blog-latest-title">Explore our latest property insights</h2>
          </div>
          {!loading && !error && (
            <span className="blog-index-count">
              {articles.length} {articles.length === 1 ? 'article' : 'articles'}
            </span>
          )}
        </div>

        {loading && <p className="blog-index-message" role="status">Loading articles…</p>}

        {error && (
          <div className="blog-index-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={retryLoading}>Try again</button>
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="blog-index-empty">
            <h2>New reads are on the way</h2>
            <p>Our latest land and property guides will appear here when published.</p>
          </div>
        )}

        {articles.length > 0 && (
          <div className="blog-card-grid">
            {articles.map((article) => (
                <article className="blog-index-card" key={article.id}>
                  <Link className="blog-index-card-image" to={`/blog/${article.slug}`}>
                    <img
                      src={article.heroImage}
                      alt={article.heroImageAlt || article.title}
                      loading="lazy"
                    />
                    <span className="blog-index-card-arrow" aria-hidden="true">↗</span>
                  </Link>
                  <div className="blog-index-card-content">
                    <p className="blog-index-card-category">{article.category}</p>
                    <h3>
                      <Link to={`/blog/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p className="blog-index-card-meta">
                      {article.author} <span aria-hidden="true">·</span>
                      <time dateTime={article.publishedAt || undefined}>
                        {formatDate(article.publishedAt)}
                      </time>
                    </p>
                    <p className="blog-index-card-summary">{article.summary}</p>
                    <Link className="blog-index-card-link" to={`/blog/${article.slug}`}>
                      Read article <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
