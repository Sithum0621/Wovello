import { useEffect, useRef } from 'react'
import './HeroNetworkCanvas.css'

/**
 * Lightweight canvas network for the hero background.
 * No external deps — requestAnimationFrame + prefers-reduced-motion + tab visibility.
 */
function HeroNetworkCanvas() {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return undefined

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isMobile = window.matchMedia('(max-width: 760px)').matches
    const nodeCount = reducedMotion ? 0 : isMobile ? 18 : 36
    const maxDist = isMobile ? 110 : 140

    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let running = true
    let visible = document.visibilityState === 'visible'
    let inView = true
    let time = 0

    const pointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 }
    const nodes = []

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const seedNodes = () => {
      nodes.length = 0
      for (let i = 0; i < nodeCount; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r: 1.1 + Math.random() * 1.6,
          pulse: Math.random() * Math.PI * 2,
        })
      }
    }

    const onPointerMove = (event) => {
      const rect = wrap.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointer.tx = (event.clientX - rect.left) / rect.width
      pointer.ty = (event.clientY - rect.top) / rect.height
    }

    const onVisibility = () => {
      visible = document.visibilityState === 'visible'
      if (visible && inView && !reducedMotion && !raf) raf = requestAnimationFrame(tick)
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height)
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        20,
        width * 0.5,
        height * 0.4,
        Math.max(width, height) * 0.55,
      )
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.07)')
      gradient.addColorStop(0.55, 'rgba(99, 102, 241, 0.03)')
      gradient.addColorStop(1, 'rgba(3, 7, 18, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)

      // Soft static constellation for reduced motion
      const staticCount = isMobile ? 10 : 16
      const pts = Array.from({ length: staticCount }, (_, i) => ({
        x: ((i * 97) % width) + (i % 3) * 12,
        y: ((i * 61) % height) + (i % 5) * 10,
      }))
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.08)'
      ctx.lineWidth = 1
      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dx = pts[i].x - pts[j].x
          const dy = pts[i].y - pts[j].y
          const dist = Math.hypot(dx, dy)
          if (dist < 130) {
            ctx.globalAlpha = 1 - dist / 130
            ctx.beginPath()
            ctx.moveTo(pts[i].x, pts[i].y)
            ctx.lineTo(pts[j].x, pts[j].y)
            ctx.stroke()
          }
        }
      }
      ctx.globalAlpha = 1
      for (const p of pts) {
        ctx.beginPath()
        ctx.fillStyle = 'rgba(165, 180, 252, 0.35)'
        ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const tick = () => {
      raf = 0
      if (!running) return
      if (!visible || !inView || reducedMotion) return

      time += 0.016
      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06

      const parallaxX = (pointer.x - 0.5) * 18
      const parallaxY = (pointer.y - 0.5) * 12
      const cursorX = pointer.x * width
      const cursorY = pointer.y * height

      ctx.clearRect(0, 0, width, height)

      const wash = ctx.createRadialGradient(
        width * 0.5 + parallaxX * 0.4,
        height * 0.32 + parallaxY * 0.4,
        10,
        width * 0.5,
        height * 0.4,
        Math.max(width, height) * 0.6,
      )
      wash.addColorStop(0, 'rgba(59, 130, 246, 0.06)')
      wash.addColorStop(0.5, 'rgba(99, 102, 241, 0.03)')
      wash.addColorStop(1, 'rgba(3, 7, 18, 0)')
      ctx.fillStyle = wash
      ctx.fillRect(0, 0, width, height)

      for (const node of nodes) {
        node.x += node.vx
        node.y += node.vy
        if (node.x < -20 || node.x > width + 20) node.vx *= -1
        if (node.y < -20 || node.y > height + 20) node.vy *= -1

        const dx = cursorX - node.x
        const dy = cursorY - node.y
        const dist = Math.hypot(dx, dy) || 1
        if (dist < 120) {
          node.x -= (dx / dist) * 0.12
          node.y -= (dy / dist) * 0.12
        }

        node.x += parallaxX * 0.002
        node.y += parallaxY * 0.002
        node.pulse += 0.01
      }

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist > maxDist) continue

          const midX = (a.x + b.x) / 2
          const midY = (a.y + b.y) / 2
          const toCursor = Math.hypot(midX - cursorX, midY - cursorY)
          const pulse = 0.5 + 0.5 * Math.sin(time * 1.2 + i * 0.35)
          const base = (1 - dist / maxDist) * 0.22
          const boost = toCursor < 150 ? 0.12 * (1 - toCursor / 150) * pulse : 0

          ctx.strokeStyle = `rgba(129, 140, 248, ${base + boost})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }

      for (const node of nodes) {
        const glow = 0.35 + 0.2 * Math.sin(node.pulse)
        ctx.beginPath()
        ctx.fillStyle = `rgba(165, 180, 252, ${0.28 + glow * 0.25})`
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.fillStyle = `rgba(99, 102, 241, ${0.08 + glow * 0.08})`
        ctx.arc(node.x, node.y, node.r * 3.2, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(tick)
    }

    resize()
    seedNodes()
    if (reducedMotion) {
      drawStatic()
    } else {
      raf = requestAnimationFrame(tick)
    }

    const onResize = () => {
      resize()
      if (nodes.length === 0 && !reducedMotion) seedNodes()
      if (reducedMotion) drawStatic()
    }

    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting)
        if (inView && visible && !reducedMotion && !raf) raf = requestAnimationFrame(tick)
      },
      { threshold: 0.05 },
    )
    observer.observe(wrap)

    return () => {
      running = false
      if (raf) cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div ref={wrapRef} className="hero-network" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-network-canvas" />
    </div>
  )
}

export default HeroNetworkCanvas
