import { useCallback, useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import { fetchBlogs } from '../lib/blogQueries'
import { uploadBlogImage } from '../lib/storageBlogs'
import ProjectImageUpload from './ProjectImageUpload'

const emptyForm = {
  title: '',
  imageUrl1: '',
  description1: '',
  imageUrl2: '',
  description2: '',
}

function AdminBlogsPanel() {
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
    const { data, error: fetchError } = await fetchBlogs()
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
    setForm(emptyForm)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setForm({
      title: row.title ?? '',
      imageUrl1: row.image_url_1 ?? '',
      description1: row.description_1 ?? '',
      imageUrl2: row.image_url_2 ?? '',
      description2: row.description_2 ?? '',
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
      image_url_1: form.imageUrl1.trim() || null,
      description_1: form.description1.trim() || null,
      image_url_2: form.imageUrl2.trim() || null,
      description_2: form.description2.trim() || null,
    }
    if (!payload.title) {
      setError('Please enter a blog title.')
      return
    }
    if (!payload.image_url_1 || !payload.description_1 || !payload.image_url_2 || !payload.description_2) {
      setError('Please provide both images and both descriptions.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')
    let resultError = null
    if (editingId) {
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
          <p>Publish and manage dynamic blog content.</p>
        </div>
        {!showForm ? (
          <button type="button" className="dashboard-primary-btn" onClick={startCreate}>
            Add blog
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
                <label htmlFor="blog-image-1">Image 1 *</label>
                <ProjectImageUpload
                  inputId="blog-image-1"
                  value={form.imageUrl1}
                  onChange={(url) => setField('imageUrl1', url)}
                  disabled={submitting}
                  uploadFile={uploadBlogImage}
                  label="blog image 1"
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-description-1">Description 1 *</label>
                <textarea
                  id="blog-description-1"
                  rows={4}
                  value={form.description1}
                  onChange={(ev) => setField('description1', ev.target.value)}
                  placeholder="First description block"
                  required
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-image-2">Image 2 *</label>
                <ProjectImageUpload
                  inputId="blog-image-2"
                  value={form.imageUrl2}
                  onChange={(url) => setField('imageUrl2', url)}
                  disabled={submitting}
                  uploadFile={uploadBlogImage}
                  label="blog image 2"
                />
              </div>

              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="blog-description-2">Description 2 *</label>
                <textarea
                  id="blog-description-2"
                  rows={4}
                  value={form.description2}
                  onChange={(ev) => setField('description2', ev.target.value)}
                  placeholder="Second description block"
                  required
                />
              </div>

              <div className="dashboard-form-actions dashboard-field-span-2">
                <button type="submit" className="dashboard-primary-btn" disabled={submitting}>
                  {submitting ? 'Saving…' : editingId ? 'Update blog' : 'Create blog'}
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
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="dashboard-cell-muted">
                  Loading blogs...
                </td>
              </tr>
            ) : blogs.length === 0 ? (
              <tr>
                <td colSpan={3} className="dashboard-cell-muted">
                  No blog posts yet.
                </td>
              </tr>
            ) : (
              blogs.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{new Date(row.created_at).toLocaleString()}</td>
                  <td className="dashboard-table-actions-cell">
                    <div className="dashboard-table-actions">
                      <button type="button" className="menu-item" onClick={() => startEdit(row)}>
                        Edit
                      </button>
                      <button type="button" className="menu-item dashboard-action-delete" onClick={() => deleteBlog(row)}>
                        Delete
                      </button>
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

