import { useCallback, useEffect, useRef, useState } from 'react'
import { uploadProjectCoverImage } from '../lib/storageProjects'

function extractImageFromClipboardEvent(event) {
  const cd = event.clipboardData
  if (!cd) return null

  const { files } = cd
  if (files?.length) {
    for (let i = 0; i < files.length; i += 1) {
      const f = files.item(i)
      if (f?.type.startsWith('image/')) return f
    }
  }

  const { items } = cd
  if (!items?.length) return null
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const f = item.getAsFile()
      if (f) return f
    }
  }
  return null
}

function pickFirstImageFile(fileList) {
  if (!fileList?.length) return null
  for (let i = 0; i < fileList.length; i += 1) {
    const f = fileList.item(i)
    if (f?.type.startsWith('image/')) return f
  }
  return null
}

/** Paste outside text fields: avoid stealing clipboard when editing inputs. */
function pasteTargetAllowsGlobalImagePaste(target) {
  if (!target || typeof target.closest !== 'function') return true
  const el = target.closest('input, textarea, select, [contenteditable="true"]')
  if (!el) return true
  if (el.tagName === 'INPUT' && el.type === 'file') return true
  return false
}

export default function ProjectImageUpload({
  value,
  onChange,
  disabled,
  inputId = 'project-cover-file-input',
  uploadFile = uploadProjectCoverImage,
  label = 'cover image',
}) {
  const inputRef = useRef(null)
  const blobPreviewRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [localError, setLocalError] = useState('')
  const [blobPreview, setBlobPreview] = useState(null)

  const revokeBlobPreview = useCallback(() => {
    if (blobPreviewRef.current) {
      URL.revokeObjectURL(blobPreviewRef.current)
      blobPreviewRef.current = null
    }
    setBlobPreview(null)
  }, [])

  const processFile = useCallback(
    async (file) => {
      setLocalError('')
      revokeBlobPreview()

      const url = URL.createObjectURL(file)
      blobPreviewRef.current = url
      setBlobPreview(url)

      setUploading(true)
      try {
        const publicUrl = await uploadFile(file)
        revokeBlobPreview()
        onChange(publicUrl)
      } catch (err) {
        revokeBlobPreview()
        const msg =
          typeof err?.message === 'string'
            ? err.message
            : err?.error_description ?? err?.hint ?? 'Upload failed.'
        setLocalError(msg)
        onChange('')
      } finally {
        setUploading(false)
      }
    },
    [onChange, revokeBlobPreview, uploadFile],
  )

  useEffect(() => {
    return () => revokeBlobPreview()
  }, [revokeBlobPreview])

  useEffect(() => {
    const onPaste = (e) => {
      if (disabled || uploading) return
      if (!pasteTargetAllowsGlobalImagePaste(e.target)) return
      const file = extractImageFromClipboardEvent(e)
      if (!file) return
      e.preventDefault()
      processFile(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [disabled, uploading, processFile])

  const previewSrc = blobPreview || (value?.trim() ? value.trim() : null)

  const handleClear = () => {
    if (disabled || uploading) return
    setLocalError('')
    revokeBlobPreview()
    onChange('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled && !uploading) setDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    if (disabled || uploading) return
    const file = pickFirstImageFile(e.dataTransfer?.files)
    if (file) processFile(file)
    else setLocalError('Drop an image file (JPG, PNG, WebP, or GIF).')
  }

  const handleClickZone = () => {
    if (disabled || uploading) return
    inputRef.current?.click()
  }

  const handleInputChange = (e) => {
    const file = e.target.files?.item(0)
    if (file) processFile(file)
  }

  const zoneClass =
    'dashboard-image-upload-zone' +
    (dragOver ? ' dashboard-image-upload-zone--active' : '') +
    (disabled || uploading ? ' dashboard-image-upload-zone--disabled' : '')

  return (
    <div className="dashboard-image-upload-root">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="dashboard-image-upload-input"
        tabIndex={-1}
        disabled={disabled || uploading}
        onChange={handleInputChange}
      />

      <div
        role="button"
        tabIndex={0}
        className={zoneClass}
        onClick={handleClickZone}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleClickZone()
          }
        }}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-busy={uploading}
        aria-disabled={disabled || uploading}
        aria-label={`Upload ${label}: drag and drop, paste from clipboard, or click to choose`}
      >
        {previewSrc ? (
          <div className="dashboard-image-upload-preview-wrap">
            <img src={previewSrc} alt="" className="dashboard-image-upload-preview" decoding="async" />
            {uploading ? (
              <div className="dashboard-image-upload-loading-overlay">
                <span className="dashboard-image-upload-spinner" aria-hidden="true" />
                <span>Uploading…</span>
              </div>
            ) : (
              <div className="dashboard-image-upload-preview-overlay">
                <span className="dashboard-image-upload-hint">Replace image</span>
              </div>
            )}
          </div>
        ) : uploading ? (
          <div className="dashboard-image-upload-busy">
            <span className="dashboard-image-upload-spinner" aria-hidden="true" />
            <span>Uploading…</span>
          </div>
        ) : (
          <div className="dashboard-image-upload-placeholder">
            <span className="dashboard-image-upload-icon" aria-hidden="true">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 16V6m0 0l3.5 3.5M12 6 8.5 9.5M5 18h14a2 2 0 002-2v-3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <p className="dashboard-image-upload-title">Drop image here</p>
            <p className="dashboard-image-upload-sub">
              Click to browse · JPG, PNG, WebP, GIF · Paste works outside text fields
            </p>
          </div>
        )}
      </div>

      <div className="dashboard-image-upload-actions">
        {previewSrc && !uploading ? (
          <button type="button" className="menu-item dashboard-image-upload-clear" onClick={handleClear} disabled={disabled}>
            Remove image
          </button>
        ) : null}
      </div>

      {localError ? (
        <p className="dashboard-image-upload-error" role="alert">
          {localError}
        </p>
      ) : null}
    </div>
  )
}
