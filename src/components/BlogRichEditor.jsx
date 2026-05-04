import { useCallback, useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import { uploadBlogImage } from '../lib/storageBlogs'
import './BlogRichEditor.css'

function ToolbarButton({ active, disabled, onClick, label }) {
  return (
    <button type="button" className={`blog-rich-toolbar-btn${active ? ' blog-rich-toolbar-btn-active' : ''}`} disabled={disabled} onClick={onClick}>
      {label}
    </button>
  )
}

export default function BlogRichEditor({
  value,
  onChange,
  disabled,
  uploadFile = uploadBlogImage,
}) {
  const fileRef = useRef(null)
  const [uploadingImg, setUploadingImg] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { class: 'blog-rich-editor-img' },
      }),
      Placeholder.configure({
        placeholder: 'Headings, paragraphs, lists… Use Insert image for uploads.',
      }),
    ],
    content: value || '',
    editable: !disabled,
    editorProps: {
      attributes: {
        class: 'blog-rich-editor-prose',
        spellCheck: 'true',
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
  })

  useEffect(() => {
    if (!editor || editor.isDestroyed) return
    editor.setEditable(!disabled)
  }, [editor, disabled])

  const insertImageFromFile = useCallback(
    async (file) => {
      if (!file || !editor || disabled) return
      setUploadingImg(true)
      try {
        const url = await uploadFile(file)
        editor.chain().focus().setImage({ src: url, alt: '' }).run()
      } catch (e) {
        console.error(e)
        window.alert(e?.message ?? 'Image upload failed.')
      } finally {
        setUploadingImg(false)
      }
    },
    [editor, disabled, uploadFile],
  )

  const onPickImage = () => fileRef.current?.click()

  const onFileChange = (ev) => {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (file?.type.startsWith('image/')) void insertImageFromFile(file)
  }

  if (!editor) return null

  const busy = disabled || uploadingImg

  return (
    <div id="blog-rich-editor" className="blog-rich-editor-root">
      <div className="blog-rich-toolbar" aria-label="Formatting">
        <ToolbarButton label="Bold" disabled={busy} active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} />
        <ToolbarButton label="Italic" disabled={busy} active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} />
        <ToolbarButton label="Underline" disabled={busy} active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} />
        <span className="blog-rich-toolbar-sep" aria-hidden />
        <ToolbarButton label="H1" disabled={busy} active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} />
        <ToolbarButton label="H2" disabled={busy} active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <ToolbarButton label="H3" disabled={busy} active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
        <ToolbarButton label="Body" disabled={busy} active={editor.isActive('paragraph')} onClick={() => editor.chain().focus().setParagraph().run()} />
        <span className="blog-rich-toolbar-sep" aria-hidden />
        <ToolbarButton label="• List" disabled={busy} active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <ToolbarButton label="1. List" disabled={busy} active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
        <ToolbarButton label="Quote" disabled={busy} active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        <ToolbarButton label="Rule" disabled={busy} onClick={() => editor.chain().focus().setHorizontalRule().run()} />
        <span className="blog-rich-toolbar-sep" aria-hidden />
        <button type="button" className="blog-rich-toolbar-btn blog-rich-toolbar-btn-primary" disabled={busy} onClick={onPickImage}>
          {uploadingImg ? 'Uploading…' : 'Insert image'}
        </button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="blog-rich-file-input" onChange={onFileChange} aria-hidden />
      </div>
      <EditorContent editor={editor} className="blog-rich-editor-frame" />
    </div>
  )
}
