import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchBlogById, getBlogSeo } from '../lib/blogQueries'
import { sanitizeBlogHtml } from '../lib/sanitizeBlogHtml'
import { legacyBlogToHtml } from '../lib/blogRichHtml'
import { useSeo } from '../hooks/useSeo'
import './SubPages.css'

function BlogPost() {
  const { id } = useParams()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const seo = useMemo(() => (blog ? getBlogSeo(blog, `/blog/${blog.id}`) : null), [blog])
  useSeo(seo)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!id) {
        setError('Invalid blog URL.')
        setLoading(false)
        return
      }
      const { data, error: fetchError } = await fetchBlogById(id)
      if (cancelled) return
      if (fetchError) {
        setError(fetchError.message)
        setBlog(null)
      } else if (!data) {
        setError('Blog post not found.')
        setBlog(null)
      } else {
        setError('')
        setBlog(data)
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const safeHtml = useMemo(() => {
    if (!blog) return ''
    const raw = blog.body_html?.trim() ? blog.body_html : legacyBlogToHtml(blog)
    return sanitizeBlogHtml(raw)
  }, [blog])

  return (
    <main className="subpage">
      <Navbar />
      <section className="subpage-main">
        <div className="mb-4">
          <Link to="/blog" className="text-sm font-semibold text-slate-600 hover:text-blue-600">
            ← Back to blogs
          </Link>
        </div>

        {loading ? <p className="subpage-feedback-muted">Loading blog post...</p> : null}
        {!loading && error ? <p className="subpage-feedback-error">{error}</p> : null}

        {!loading && !error && blog ? (
          <article className="blog-post-card">
            <h1>{blog.title}</h1>
            <div className="blog-rich-body" dangerouslySetInnerHTML={{ __html: safeHtml }} />
          </article>
        ) : null}
      </section>
      <Footer />
    </main>
  )
}

export default BlogPost
