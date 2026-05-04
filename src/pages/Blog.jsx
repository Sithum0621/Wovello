import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchBlogs } from '../lib/blogQueries'
import { sanitizeBlogHtml } from '../lib/sanitizeBlogHtml'
import './SubPages.css'

function Blog() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadBlogs() {
      const { data, error: fetchError } = await fetchBlogs()
      if (cancelled) return
      if (fetchError) {
        setError(fetchError.message)
        setBlogs([])
      } else {
        setError('')
        setBlogs(data ?? [])
      }
      setLoading(false)
    }
    loadBlogs()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="subpage">
      <Navbar />

      <section className="subpage-main">
        <header className="subpage-heading">
          <p className="subpage-kicker">Insights</p>
          <h1>Wovello Blog</h1>
          <p>
            Explore practical engineering insights, product strategy perspectives, and technology
            guidance from the Wovello team.
          </p>
        </header>

        {error ? <p className="subpage-feedback-error">{error}</p> : null}
        {loading ? <p className="subpage-feedback-muted">Loading blog posts...</p> : null}
        {!loading && !error && blogs.length === 0 ? (
          <p className="subpage-feedback-muted">No blog posts published yet.</p>
        ) : null}

        <div className="blog-list">
          {blogs.map((blog) => (
            <article className="blog-post-card" key={blog.id}>
              <h2>{blog.title}</h2>
              {blog.body_html?.trim() ? (
                <div
                  className="blog-rich-body"
                  dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(blog.body_html) }}
                />
              ) : (
                <>
                  {blog.image_url_1 ? (
                    <img
                      src={blog.image_url_1}
                      alt={`${blog.title} section one`}
                      loading="lazy"
                      decoding="async"
                      className="blog-post-image"
                    />
                  ) : null}
                  <p>{blog.description_1 ?? ''}</p>
                  {blog.image_url_2 ? (
                    <img
                      src={blog.image_url_2}
                      alt={`${blog.title} section two`}
                      loading="lazy"
                      decoding="async"
                      className="blog-post-image"
                    />
                  ) : null}
                  <p>{blog.description_2 ?? ''}</p>
                </>
              )}
            </article>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default Blog

