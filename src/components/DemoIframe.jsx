import { useEffect, useRef, useState } from 'react'
import { MOBILE_EMBED_VIEWPORT_W } from '../lib/demoEmbedUrl'

const IFRAME_SANDBOX =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-popups-to-escape-sandbox'

/**
 * Mobile device frame: renders site at 390px logical width, scaled to fit the phone screen.
 * Media queries inside the iframe see mobile breakpoints automatically.
 */
export function MobileScaledDemoIframe({ src, title }) {
  const viewportRef = useRef(null)
  const [frame, setFrame] = useState({ scale: 1, height: 720 })

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return undefined

    const update = () => {
      const width = el.clientWidth
      const height = el.clientHeight
      if (width <= 0 || height <= 0) return
      const scale = width / MOBILE_EMBED_VIEWPORT_W
      setFrame({ scale, height: height / scale })
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="demo-phone-viewport" ref={viewportRef}>
      <iframe
        src={src}
        title={title}
        className="demo-screen-embed demo-screen-embed--scaled"
        sandbox={IFRAME_SANDBOX}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{
          width: MOBILE_EMBED_VIEWPORT_W,
          height: frame.height,
          transform: `scale(${frame.scale})`,
        }}
      />
    </div>
  )
}

export function DesktopDemoIframe({ src, title }) {
  return (
    <iframe
      src={src}
      title={title}
      className="demo-screen-embed"
      sandbox={IFRAME_SANDBOX}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  )
}
