import { useCallback, useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import { fetchBlogs } from '../lib/blogQueries'
import { legacyBlogToHtml, richHtmlIsEmpty } from '../lib/blogRichHtml'
import { canDeleteRecords, canPublishContent, isAdminAgent } from '../lib/adminRoles'
import BlogRichEditor from './BlogRichEditor'

const emptyForm = {
  title: '',
  bodyHtml: '',
  metaTitle: '',
  metaDescription: '',
  metaKeywords: '',
  ogImageUrl: '',
  published: false,
}

function AdminBlogsPanel({ role }) {
  const canPublish = canPublishContent(role)
  const canDelete = canDeleteRecords(role)
  const agentOnly = isAdminAgent(role)
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await fetchBlogs({ publishedOnly: false })
    if (fetchError) {
      setError(fetchError.message)
      setBlogs([])
    } else {
      setError('')
      setBlogs(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const startCreate = () => {
    setEditingId(null)
    setForm({ ...emptyForm, published: canPublish })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setForm({
      title: row.title ?? '',
      bodyHtml: row.body_html?.trim() ? row.body_html : legacyBlogToHtml(row),
      metaTitle: row.meta_title ?? '',
      metaDescription: row.meta_description ?? '',
      metaKeywords: row.meta_keywords ?? '',
      ogImageUrl: row.og_image_url ?? '',
      published: Boolean(row.published),
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const saveBlog = async (event) => {
    event.preventDefault()
    const payload = {
      title: form.title.trim(),
      body_html: form.bodyHtml.trim() || null,
      meta_title: form.metaTitle.trim() || null,
      meta_description: form.metaDescription.trim() || null,
      meta_keywords: form.metaKeywords.trim() || null,
      og_image_url: form.ogImageUrl.trim() || null,
      published: agentOnly ? false : Boolean(form.published),
    }
    if (!payload.title) {
      setError('Please enter a blog title.')
      return
    }
    if (richHtmlIsEmpty(form.bodyHtml)) {
      setError('Please write article content in the editor.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')
    let resultError = null
    if (editingId) {
      if (agentOnly) {
        const current = blogs.find((row) => row.id === editingId)
        if (current?.published) {
          setSubmitting(false)
          setError('Agent accounts can only edit draft blog posts.')
          return
        }
      }
      const { error: updateError } = await supabase.from('blogs').update(payload).eq('id', editingId)
      resultError = updateError
    } else {
      const { error: insertError } = await supabase.from('blogs').insert(payload)
      resultError = insertError
    }
    setSubmitting(false)

    if (resultError) {
      setError(resultError.message)
      return
    }

    setSuccess(editingId ? 'Blog post updated.' : 'Blog post created.')
    closeForm()
    load()
  }

  const deleteBlog = async (row) => {
    if (!canDelete) {
      setError('Your role cannot delete blog posts.')
      return
    }
    const ok = window.confirm(`Delete blog “${row.title}”? This cannot be undone.`)
    if (!ok) return
    const { error: deleteError } = await supabase.from('blogs').delete().eq('id', row.id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setSuccess(`Deleted “${row.title}”.`)
    load()
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header dashboard-table-header-with-action">
        <div>
          <h2>Create Blog</h2>
          <p>{agentOnly ? 'Create draft posts for owner or admin review.' : 'Publish and manage dynamic blog content.'}</p>
        </div>
        {!showForm ? (
          <button type="button" className="dashboard-primary-btn" onClick={startCreate}>
            {agentOnly ? 'Add draft' : 'Add blog'}
          </button>
        ) : null}
      </div>

      {showForm ? (
        <div className="dashboard-add-panel">
          <div className="dashboard-add-panel-head">
            <h3>{editingId ? 'Edit blog post' : 'Create blog post'}</h3>
            <button type="button" className="menu-item" onClick={closeForm}>
              Cancel
            </button>
          </div>
          <form className="dashboard-add-form" onSubmit={saveBlog}>
            <div className="dashboard-form-grid">
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-title">Title *</label>
                <input
                  id="blog-title"
                  type="text"
                  value={form.title}
                  onChange={(ev) => setField('title', ev.target.value)}
                  placeholder="Blog title"
                  required
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-rich-editor">Article *</label>
                <BlogRichEditor
                  key={editingId ?? 'new'}
                  value={form.bodyHtml}
                  onChange={(html) => setField('bodyHtml', html)}
                  disabled={submitting}
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <p className="dashboard-seo-heading">SEO metadata</p>
                <p className="dashboard-seo-hint">
                  Optional. Used for search engines and social previews. Leave blank to fall back to
                  the blog title.
                </p>
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-meta-title">Meta title</label>
                <input
                  id="blog-meta-title"
                  type="text"
                  value={form.metaTitle}
                  onChange={(ev) => setField('metaTitle', ev.target.value)}
                  placeholder="SEO title (defaults to blog title)"
                  maxLength={70}
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-meta-description">Meta description</label>
                <textarea
                  id="blog-meta-description"
                  value={form.metaDescription}
                  onChange={(ev) => setField('metaDescription', ev.target.value)}
                  placeholder="Short summary for Google and social shares (about 150–160 characters)"
                  rows={3}
                  maxLength={180}
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-meta-keywords">Meta keywords</label>
                <input
                  id="blog-meta-keywords"
                  type="text"
                  value={form.metaKeywords}
                  onChange={(ev) => setField('metaKeywords', ev.target.value)}
                  placeholder="software, engineering, react (comma-separated)"
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-og-image">Social / OG image URL</label>
                <input
                  id="blog-og-image"
                  type="url"
                  value={form.ogImageUrl}
                  onChange={(ev) => setField('ogImageUrl', ev.target.value)}
                  placeholder="https://… (image shown when shared on social media)"
                />
              </div>

              {canPublish ? (
                <div className="dashboard-field dashboard-field-checkbox">
                  <input
                    id="blog-published"
                    type="checkbox"
                    checked={form.published}
                    onChange={(ev) => setField('published', ev.target.checked)}
                  />
                  <label htmlFor="blog-published">Published</label>
                </div>
              ) : (
                <p className="dashboard-field-hint dashboard-field-span-2">
                  This post will stay a draft until an owner or admin publishes it.
                </p>
              )}

              <div className="dashboard-form-actions dashboard-field-span-2">
                <button type="submit" className="dashboard-primary-btn" disabled={submitting}>
                  {submitting ? 'Saving…' : editingId ? 'Update blog' : agentOnly ? 'Save draft' : 'Create blog'}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}
      {success ? <p className="dashboard-feedback-success">{success}</p> : null}

      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="dashboard-cell-muted">
                  Loading blogs...
                </td>
              </tr>
            ) : blogs.length === 0 ? (
              <tr>
                <td colSpan={4} className="dashboard-cell-muted">
                  No blog posts yet.
                </td>
              </tr>
            ) : (
              blogs.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{row.published ? 'Published' : 'Draft'}</td>
                  <td>{new Date(row.created_at).toLocaleString()}</td>
                  <td className="dashboard-table-actions-cell">
                    <div className="dashboard-table-actions">
                      {(!agentOnly || !row.published) ? (
                        <button type="button" className="menu-item" onClick={() => startEdit(row)}>
                          Edit
                        </button>
                      ) : (
                        <span className="dashboard-cell-muted">View only</span>
                      )}
                      {canDelete ? (
                        <button type="button" className="menu-item dashboard-action-delete" onClick={() => deleteBlog(row)}>
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminBlogsPanel
