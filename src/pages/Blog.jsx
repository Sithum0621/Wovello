import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchBlogs } from '../lib/blogQueries'
import { useSeo } from '../hooks/useSeo'
import './SubPages.css'

function getTextExcerpt(blog) {
  const html = typeof blog.body_html === 'string' ? blog.body_html : ''
  const plain = html
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const fallback = [blog.description_1, blog.description_2]
    .map((v) => (typeof v === 'string' ? v.trim() : ''))
    .find(Boolean)
  const text = plain || fallback || 'Read more from the Wovello engineering team.'
  return text.length > 155 ? `${text.slice(0, 152).trimEnd()}...` : text
}

function getMainImage(blog) {
  const html = typeof blog.body_html === 'string' ? blog.body_html : ''
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  const imageFromHtml = match?.[1]?.trim()
  if (imageFromHtml) return imageFromHtml
  if (typeof blog.image_url_1 === 'string' && blog.image_url_1.trim()) return blog.image_url_1.trim()
  if (typeof blog.image_url_2 === 'string' && blog.image_url_2.trim()) return blog.image_url_2.trim()
  return ''
}

function Blog() {
  const INITIAL_VISIBLE_BLOGS = 6
  const LOAD_MORE_STEP = 6
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_BLOGS)

  useSeo({
    title: 'Wovello Blogs',
    description:
      'Explore practical engineering insights, product strategy perspectives, and technology guidance from the Wovello team.',
    keywords: 'Wovello blog, software engineering, product strategy, technology insights',
    path: '/blog',
  })

  useEffect(() => {
    let cancelled = false
    async function loadBlogs() {
      const { data, error: fetchError } = await fetchBlogs()
      if (cancelled) return
      if (fetchError) {
        setError(fetchError.message)
        setBlogs([])
        setVisibleCount(INITIAL_VISIBLE_BLOGS)
      } else {
        setError('')
        setBlogs(data ?? [])
        setVisibleCount(INITIAL_VISIBLE_BLOGS)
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
          <h1>Wovello Blogs</h1>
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {blogs.slice(0, visibleCount).map((blog) => (
            <Link
              to={`/blog/${blog.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition hover:-translate-y-1 hover:border-blue-300"
              key={blog.id}
            >
              {getMainImage(blog) ? (
                <img
                  src={getMainImage(blog)}
                  alt={blog.title}
                  loading="lazy"
                  decoding="async"
                  className="h-52 w-full object-cover"
                />
              ) : null}
              <div className="flex flex-col gap-3 p-4">
                <h2 className="text-xl font-semibold leading-tight text-slate-900">{blog.title}</h2>
                <p className="text-base leading-7 text-slate-600">{getTextExcerpt(blog)}</p>
              </div>
            </Link>
          ))}
        </div>

        {!loading && !error && visibleCount < blogs.length ? (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-blue-400 hover:text-blue-600"
              onClick={() => setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, blogs.length))}
            >
              Load More
            </button>
          </div>
        ) : null}
      </section>

      <Footer />
    </main>
  )
}

export default Blog

