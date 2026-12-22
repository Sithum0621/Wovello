import { useCallback, useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import { slugifySlug } from '../lib/projectQueries'

function AdminCategoriesPanel({ canManage = true }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [name, setName] = useState('')
  const [slugInput, setSlugInput] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: queryError } = await supabase
      .from('project_categories')
      .select('id, name, slug, sort_order')
      .order('sort_order', { ascending: true })
    if (queryError) {
      setError(queryError.message)
      setCategories([])
    } else {
      setError('')
      setCategories(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleAddCategory = async (e) => {
    e.preventDefault()
    if (!canManage) {
      setError('Your role cannot manage categories.')
      return
    }
    const trimmedName = name.trim()
    const slugRaw = slugInput.trim()
    const slug = slugRaw || slugifySlug(trimmedName)
    setSuccess('')
    if (!trimmedName) {
      setError('Please enter a category name.')
      return
    }
    if (!slug) {
      setError('Please enter a URL slug, or use a name that yields a valid slug.')
      return
    }

    setSubmitting(true)
    setError('')

    const { data: maxRow } = await supabase
      .from('project_categories')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle()

    const nextSort = Number.isFinite(maxRow?.sort_order) ? maxRow.sort_order + 1 : 0

    const { error: insertError } = await supabase.from('project_categories').insert({
      name: trimmedName,
      slug,
      sort_order: nextSort,
    })

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    setError('')
    setName('')
    setSlugInput('')
    setSuccess(`Category “${trimmedName}” was added.`)
    load()
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header">
        <h2>Categories</h2>
        <p>{canManage ? 'Manage available project categories.' : 'View project categories. Changes require an owner or admin.'}</p>
      </div>

      {canManage ? (
      <div className="dashboard-add-panel">
        <h3>Add new category</h3>
        <form className="dashboard-add-form" onSubmit={handleAddCategory}>
          <div className="dashboard-form-grid">
            <div className="dashboard-field">
              <label htmlFor="category-name">Name</label>
              <input
                id="category-name"
                type="text"
                value={name}
                onChange={(ev) => setName(ev.target.value)}
                placeholder="e.g. Cloud Infrastructure"
                autoComplete="off"
              />
            </div>
            <div className="dashboard-field">
              <label htmlFor="category-slug">Slug (optional)</label>
              <input
                id="category-slug"
                type="text"
                value={slugInput}
                onChange={(ev) => setSlugInput(ev.target.value)}
                placeholder="auto-filled from name if empty"
                autoComplete="off"
              />
            </div>
            <div className="dashboard-form-actions">
              <button type="submit" className="dashboard-primary-btn" disabled={submitting}>
                {submitting ? 'Adding…' : 'Add category'}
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
              <th>Name</th>
              <th>Slug</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={2} className="dashboard-cell-muted">
                  Loading categories...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={2} className="dashboard-cell-muted">
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.slug}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminCategoriesPanel
