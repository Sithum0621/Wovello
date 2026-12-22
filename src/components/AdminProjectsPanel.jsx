import { useCallback, useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import {
  commaSeparatedToArray,
  fetchAllProjectsAdmin,
  fetchCategories,
  newlineSeparatedToArray,
  slugifySlug,
} from '../lib/projectQueries'
import ProjectImageUpload from './ProjectImageUpload'

const emptyFormState = () => ({
  title: '',
  slugInput: '',
  categoryId: '',
  tagline: '',
  cardDescription: '',
  imageUrl: '',
  liveLink: '',
  detailsLink: '',
  tagsInput: '',
  techStackInput: '',
  clientLabel: '',
  problem: '',
  solution: '',
  featuresJson: '',
  architectureText: '',
  resultsText: '',
  walkthroughType: 'video',
  walkthroughTitle: '',
  walkthroughSummary: '',
  status: 'ongoing',
  published: true,
  sortOrderInput: '',
})

function listToComma(val) {
  if (Array.isArray(val)) return val.join(', ')
  if (typeof val === 'string') return val
  return ''
}

/** Map a projects table row (admin select) into the add/edit form shape. */
function rowToFormState(row) {
  const wm =
    row.walkthrough_media && typeof row.walkthrough_media === 'object' && !Array.isArray(row.walkthrough_media)
      ? row.walkthrough_media
      : null
  let featuresJson = ''
  if (row.features != null) {
    try {
      featuresJson = JSON.stringify(row.features, null, 2)
    } catch {
      featuresJson = ''
    }
  }
  return {
    title: row.title ?? '',
    slugInput: row.slug ?? '',
    categoryId: row.category_id != null ? String(row.category_id) : '',
    tagline: row.tagline ?? '',
    cardDescription: row.card_description ?? '',
    imageUrl: row.image_url ?? '',
    liveLink: row.live_link ?? '',
    detailsLink: row.details_link ?? '',
    tagsInput: listToComma(row.tags),
    techStackInput: listToComma(row.tech_stack),
    clientLabel: row.client_label ?? '',
    problem: row.problem ?? '',
    solution: row.solution ?? '',
    featuresJson,
    architectureText: Array.isArray(row.architecture) ? row.architecture.join('\n') : '',
    resultsText: Array.isArray(row.results) ? row.results.join('\n') : '',
    walkthroughType: wm?.type === 'image' ? 'image' : 'video',
    walkthroughTitle: typeof wm?.title === 'string' ? wm.title : '',
    walkthroughSummary: typeof wm?.summary === 'string' ? wm.summary : '',
    status: row.status === 'completed' ? 'completed' : 'ongoing',
    published: Boolean(row.published),
    sortOrderInput: Number.isFinite(row.sort_order) ? String(row.sort_order) : '',
  }
}

function AdminProjectsPanel({ canManage = true }) {
  const [projects, setProjects] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState(emptyFormState)
  const [submitting, setSubmitting] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [editingSortFallback, setEditingSortFallback] = useState(null)

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const load = useCallback(async () => {
    setLoading(true)
    const [projRes, catRes] = await Promise.all([fetchAllProjectsAdmin(), fetchCategories()])
    if (projRes.error) {
      setError(projRes.error.message)
      setProjects([])
    } else {
      setProjects(projRes.data ?? [])
      setError(catRes.error ? `Could not load categories (dropdown empty): ${catRes.error.message}` : '')
    }
    setCategories(catRes.error ? [] : catRes.data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const resetFormAndClose = () => {
    setForm(emptyFormState())
    setEditingProjectId(null)
    setEditingSortFallback(null)
    setSuccess('')
    setShowAddForm(false)
  }

  const startEditProject = (row) => {
    setError('')
    setSuccess('')
    setForm(rowToFormState(row))
    setEditingProjectId(row.id)
    setEditingSortFallback(Number.isFinite(row.sort_order) ? row.sort_order : 0)
    setShowAddForm(true)
  }

  const openAddProduct = () => {
    setError('')
    setSuccess('')
    setEditingProjectId(null)
    setEditingSortFallback(null)
    setForm(emptyFormState())
    setShowAddForm(true)
  }

  const toggleStatus = async (row) => {
    if (!canManage) {
      setError('Your role can view projects, but cannot change them.')
      return
    }
    const nextStatus = row.status === 'completed' ? 'ongoing' : 'completed'
    const ok = window.confirm('Are you sure you want to change the status?')
    if (!ok) return
    const { error: updateError } = await supabase.from('projects').update({ status: nextStatus }).eq('id', row.id)
    if (updateError) {
      setError(updateError.message)
      return
    }
    load()
  }

  const deleteProject = async (row) => {
    if (!canManage) {
      setError('Your role cannot delete projects.')
      return
    }
    const ok = window.confirm(`Delete “${row.title}”? This cannot be undone.`)
    if (!ok) return
    setSuccess('')
    const { error: deleteError } = await supabase.from('projects').delete().eq('id', row.id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setError('')
    setSuccess(`Deleted “${row.title}”.`)
    load()
  }

  const handleAddProject = async (e) => {
    e.preventDefault()
    if (!canManage) {
      setError('Your role cannot create or edit projects.')
      return
    }
    const trimmedTitle = form.title.trim()
    const slugRaw = form.slugInput.trim()
    const slug = slugRaw || slugifySlug(trimmedTitle)
    setSuccess('')
    if (!trimmedTitle) {
      setError('Please enter a title.')
      return
    }
    if (!slug) {
      setError('Please enter a slug, or use a title that yields a valid slug.')
      return
    }

    let features = []
    const fj = form.featuresJson.trim()
    if (fj) {
      try {
        const parsed = JSON.parse(fj)
        if (!Array.isArray(parsed)) {
          setError('Features must be a JSON array (e.g. [{ "icon": "AI", "title": "…", "description": "…" }]).')
          return
        }
        features = parsed
      } catch {
        setError('Features must be valid JSON (an array of objects).')
        return
      }
    }

    setSubmitting(true)
    setError('')

    const sortParsed = Number.parseInt(String(form.sortOrderInput).trim(), 10)
    let sort_order
    if (Number.isFinite(sortParsed)) {
      sort_order = sortParsed
    } else if (editingProjectId) {
      sort_order =
        editingSortFallback != null && Number.isFinite(editingSortFallback) ? editingSortFallback : 0
    } else {
      const { data: maxRow } = await supabase
        .from('projects')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1)
        .maybeSingle()
      const nextSort = Number.isFinite(maxRow?.sort_order) ? maxRow.sort_order + 1 : 0
      sort_order = nextSort
    }

    const wt = form.walkthroughTitle.trim()
    const ws = form.walkthroughSummary.trim()
    const walkthrough_media =
      wt || ws
        ? {
            type: form.walkthroughType.trim() || 'video',
            title: wt,
            summary: ws,
          }
        : null

    const payload = {
      title: trimmedTitle,
      slug,
      tagline: form.tagline.trim() || null,
      card_description: form.cardDescription.trim() || null,
      image_url: form.imageUrl.trim() || null,
      live_link: form.liveLink.trim() || null,
      details_link: form.detailsLink.trim() || null,
      tags: commaSeparatedToArray(form.tagsInput),
      tech_stack: commaSeparatedToArray(form.techStackInput),
      client_label: form.clientLabel.trim() || null,
      problem: form.problem.trim() || null,
      solution: form.solution.trim() || null,
      features,
      architecture: newlineSeparatedToArray(form.architectureText),
      results: newlineSeparatedToArray(form.resultsText),
      walkthrough_media,
      category_id: form.categoryId || null,
      status: form.status === 'completed' ? 'completed' : 'ongoing',
      published: Boolean(form.published),
      sort_order,
    }

    if (editingProjectId) {
      const { error: updateError } = await supabase.from('projects').update(payload).eq('id', editingProjectId)
      setSubmitting(false)
      if (updateError) {
        setError(updateError.message)
        return
      }
      setError('')
      setSuccess(`Product “${trimmedTitle}” was updated.`)
      resetFormAndClose()
      load()
      return
    }

    const { error: insertError } = await supabase.from('projects').insert(payload)

    setSubmitting(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    setError('')
    setForm(emptyFormState())
    setSuccess(`Product “${trimmedTitle}” was added.`)
    load()
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header dashboard-table-header-with-action">
        <div>
          <h2>Portfolio Projects</h2>
          <p>{canManage ? 'Manage project statuses and content.' : 'View portfolio projects. Changes require an owner or admin.'}</p>
        </div>
        {canManage && !showAddForm ? (
          <button type="button" className="dashboard-primary-btn" onClick={openAddProduct}>
            Add product
          </button>
        ) : null}
      </div>

      {showAddForm ? (
        <div
          className="dashboard-add-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="project-form-title"
        >
          <div className="dashboard-add-panel-head">
            <h3 id="project-form-title">{editingProjectId ? 'Edit product' : 'Add product'}</h3>
            <button type="button" className="menu-item" onClick={resetFormAndClose}>
              Cancel
            </button>
          </div>
          <form className="dashboard-add-form" onSubmit={handleAddProject}>
            <div className="dashboard-form-grid">
              <div className="dashboard-field">
                <label htmlFor="project-title">Title *</label>
                <input
                  id="project-title"
                  type="text"
                  value={form.title}
                  onChange={(ev) => setField('title', ev.target.value)}
                  placeholder="e.g. Customer Portal Revamp"
                  autoComplete="off"
                  required
                />
              </div>
              <div className="dashboard-field">
                <label htmlFor="project-slug">Slug (optional)</label>
                <input
                  id="project-slug"
                  type="text"
                  value={form.slugInput}
                  onChange={(ev) => setField('slugInput', ev.target.value)}
                  placeholder="auto from title if empty"
                  autoComplete="off"
                />
              </div>
              <div className="dashboard-field">
                <label htmlFor="project-category">Category</label>
                <select
                  id="project-category"
                  value={form.categoryId}
                  onChange={(ev) => setField('categoryId', ev.target.value)}
                >
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="dashboard-field">
                <label htmlFor="project-status">Status</label>
                <select
                  id="project-status"
                  value={form.status}
                  onChange={(ev) => setField('status', ev.target.value)}
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="dashboard-field">
                <label htmlFor="project-sort-order">Sort order (optional)</label>
                <input
                  id="project-sort-order"
                  type="number"
                  step="1"
                  value={form.sortOrderInput}
                  onChange={(ev) => setField('sortOrderInput', ev.target.value)}
                  placeholder="Leave blank to append"
                />
              </div>
              <div className="dashboard-field dashboard-field-checkbox">
                <input
                  id="project-published"
                  type="checkbox"
                  checked={form.published}
                  onChange={(ev) => setField('published', ev.target.checked)}
                />
                <label htmlFor="project-published">Published</label>
              </div>

              <div className="dashboard-field">
                <label htmlFor="project-tagline">Tagline</label>
                <input
                  id="project-tagline"
                  type="text"
                  value={form.tagline}
                  onChange={(ev) => setField('tagline', ev.target.value)}
                  placeholder="Short line for cards"
                  autoComplete="off"
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-card-description">Card description</label>
                <textarea
                  id="project-card-description"
                  rows={3}
                  value={form.cardDescription}
                  onChange={(ev) => setField('cardDescription', ev.target.value)}
                  placeholder="Longer excerpt shown on project cards"
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-cover-file-input">Cover image</label>
                <ProjectImageUpload
                  value={form.imageUrl}
                  onChange={(url) => setField('imageUrl', url)}
                  disabled={submitting}
                />
              </div>
              <div className="dashboard-form-grid-row--4">
                <div className="dashboard-field">
                  <label htmlFor="project-live-link">Demo URL (Live link)</label>
                  <input
                    id="project-live-link"
                    type="url"
                    value={form.liveLink}
                    onChange={(ev) => setField('liveLink', ev.target.value)}
                    placeholder="https://www.wovello.com"
                    autoComplete="off"
                  />
                  <p className="dashboard-field-hint">
                    Used on the Demo page — loads your project inside the PC/mobile preview so visitors
                    can click and scroll.
                  </p>
                </div>
                <div className="dashboard-field">
                  <label htmlFor="project-details-link">Details link</label>
                  <input
                    id="project-details-link"
                    type="url"
                    value={form.detailsLink}
                    onChange={(ev) => setField('detailsLink', ev.target.value)}
                    placeholder="https://…"
                    autoComplete="off"
                  />
                </div>
                <div className="dashboard-field">
                  <label htmlFor="project-tags">Tags (comma-separated)</label>
                  <input
                    id="project-tags"
                    type="text"
                    value={form.tagsInput}
                    onChange={(ev) => setField('tagsInput', ev.target.value)}
                    placeholder="React, Supabase, …"
                    autoComplete="off"
                  />
                </div>
                <div className="dashboard-field">
                  <label htmlFor="project-tech-stack">Tech stack (comma-separated)</label>
                  <input
                    id="project-tech-stack"
                    type="text"
                    value={form.techStackInput}
                    onChange={(ev) => setField('techStackInput', ev.target.value)}
                    placeholder="Node.js, PostgreSQL, …"
                    autoComplete="off"
                  />
                </div>
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-client-label">Client label</label>
                <input
                  id="project-client-label"
                  type="text"
                  value={form.clientLabel}
                  onChange={(ev) => setField('clientLabel', ev.target.value)}
                  placeholder="e.g. a Fortune 500 retailer"
                  autoComplete="off"
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-problem">Problem</label>
                <textarea
                  id="project-problem"
                  rows={4}
                  value={form.problem}
                  onChange={(ev) => setField('problem', ev.target.value)}
                  placeholder="Challenge / context"
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-solution">Solution</label>
                <textarea
                  id="project-solution"
                  rows={4}
                  value={form.solution}
                  onChange={(ev) => setField('solution', ev.target.value)}
                  placeholder="What you delivered"
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-features-json">Features (JSON array)</label>
                <textarea
                  id="project-features-json"
                  rows={5}
                  value={form.featuresJson}
                  onChange={(ev) => setField('featuresJson', ev.target.value)}
                  placeholder={`[{"icon":"AI","title":"Smart Catalog","description":"…"}]`}
                  spellCheck={false}
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-architecture">Architecture (one bullet per line)</label>
                <textarea
                  id="project-architecture"
                  rows={4}
                  value={form.architectureText}
                  onChange={(ev) => setField('architectureText', ev.target.value)}
                  placeholder={'Line one\nLine two'}
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="project-results">Results (one bullet per line)</label>
                <textarea
                  id="project-results"
                  rows={4}
                  value={form.resultsText}
                  onChange={(ev) => setField('resultsText', ev.target.value)}
                  placeholder="Metric or outcome per line"
                />
              </div>

              <div className="dashboard-field">
                <label htmlFor="walkthrough-type">Walkthrough media · type</label>
                <select
                  id="walkthrough-type"
                  value={form.walkthroughType}
                  onChange={(ev) => setField('walkthroughType', ev.target.value)}
                >
                  <option value="video">video</option>
                  <option value="image">image</option>
                </select>
              </div>
              <div className="dashboard-field">
                <label htmlFor="walkthrough-title">Walkthrough · title</label>
                <input
                  id="walkthrough-title"
                  type="text"
                  value={form.walkthroughTitle}
                  onChange={(ev) => setField('walkthroughTitle', ev.target.value)}
                  autoComplete="off"
                />
              </div>
              <div className="dashboard-field dashboard-field-span-2">
                <label htmlFor="walkthrough-summary">Walkthrough · summary</label>
                <textarea
                  id="walkthrough-summary"
                  rows={3}
                  value={form.walkthroughSummary}
                  onChange={(ev) => setField('walkthroughSummary', ev.target.value)}
                />
              </div>

              <div className="dashboard-form-actions dashboard-field-span-2">
                <button type="submit" className="dashboard-primary-btn" disabled={submitting}>
                  {submitting
                    ? editingProjectId
                      ? 'Updating…'
                      : 'Adding…'
                    : editingProjectId
                      ? 'Update product'
                      : 'Save product'}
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
              <th>Slug</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="dashboard-cell-muted">
                  Loading projects...
                </td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={4} className="dashboard-cell-muted">
                  No projects found.
                </td>
              </tr>
            ) : (
              projects.map((row) => {
                const liveHref = typeof row.live_link === 'string' ? row.live_link.trim() : ''
                return (
                  <tr key={row.id}>
                    <td>
                      {liveHref ? (
                        <a
                          href={liveHref}
                          className="dashboard-table-title-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {row.title}
                        </a>
                      ) : (
                        <span className="dashboard-table-title-text">{row.title}</span>
                      )}
                    </td>
                    <td>{row.slug}</td>
                    <td>{row.status === 'completed' ? 'Completed' : 'Ongoing'}</td>
                    <td className="dashboard-table-actions-cell">
                      {canManage ? (
                        <div className="dashboard-table-actions">
                          <button type="button" className="menu-item dashboard-action-status" onClick={() => toggleStatus(row)}>
                            Mark as {row.status === 'completed' ? 'Ongoing' : 'Completed'}
                          </button>
                          <button type="button" className="menu-item dashboard-action-edit" onClick={() => startEditProject(row)}>
                            Edit
                          </button>
                          <button type="button" className="menu-item dashboard-action-delete" onClick={() => deleteProject(row)}>
                            Delete
                          </button>
                        </div>
                      ) : (
                        <span className="dashboard-cell-muted">Read only</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminProjectsPanel
