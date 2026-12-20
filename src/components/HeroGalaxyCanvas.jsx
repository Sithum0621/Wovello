import { useEffect, useRef } from 'react'
import './HeroGalaxyCanvas.css'

function HeroGalaxyCanvas() {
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

    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let running = true
    let visible = document.visibilityState === 'visible'
    let inView = true
    let time = 0

    const stars = []
    const ribbons = []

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
      seed()
    }

    const seed = () => {
      stars.length = 0
      ribbons.length = 0

      const starCount = reducedMotion ? 24 : isMobile ? 48 : 90
      for (let i = 0; i < starCount; i += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.4 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.8,
        })
      }

      const ribbonCount = reducedMotion ? 0 : isMobile ? 3 : 5
      for (let i = 0; i < ribbonCount; i += 1) {
        ribbons.push({
          baseY: height * (0.28 + i * 0.14),
          amplitude: 22 + i * 10,
          frequency: 0.006 + i * 0.0015,
          phase: i * 1.7,
          speed: 0.35 + i * 0.12,
          particles: isMobile ? 36 : 56,
          hue: i % 2 === 0 ? 258 : 210,
        })
      }
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height)
      const wash = ctx.createRadialGradient(width * 0.72, height * 0.42, 10, width * 0.72, height * 0.42, width * 0.65)
      wash.addColorStop(0, 'rgba(99, 102, 241, 0.12)')
      wash.addColorStop(0.55, 'rgba(59, 130, 246, 0.05)')
      wash.addColorStop(1, 'rgba(3, 7, 18, 0)')
      ctx.fillStyle = wash
      ctx.fillRect(0, 0, width, height)

      for (const star of stars) {
        ctx.beginPath()
        ctx.fillStyle = 'rgba(199, 210, 254, 0.45)'
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawRibbon = (ribbon) => {
      const span = width + 120
      for (let i = 0; i < ribbon.particles; i += 1) {
        const progress = (i / ribbon.particles + time * ribbon.speed * 0.018) % 1
        const x = progress * span - 60
        const wave =
          ribbon.baseY +
          Math.sin(x * ribbon.frequency + ribbon.phase + time * 0.9) * ribbon.amplitude +
          Math.sin(x * ribbon.frequency * 1.8 + ribbon.phase * 0.6 + time * 0.5) * (ribbon.amplitude * 0.35)

        const edgeFade = Math.min(1, Math.sin(progress * Math.PI) * 1.15)
        const alpha = edgeFade * (0.18 + 0.42 * Math.sin(time * 1.4 + i * 0.22))
        const size = 0.7 + edgeFade * 1.6

        ctx.beginPath()
        ctx.fillStyle = `hsla(${ribbon.hue}, 88%, 72%, ${alpha})`
        ctx.arc(x, wave, size, 0, Math.PI * 2)
        ctx.fill()

        if (!isMobile && i % 4 === 0) {
          ctx.beginPath()
          ctx.fillStyle = `hsla(${ribbon.hue}, 90%, 78%, ${alpha * 0.25})`
          ctx.arc(x, wave, size * 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const tick = () => {
      raf = 0
      if (!running || !visible || !inView || reducedMotion) return

      time += 0.016
      ctx.clearRect(0, 0, width, height)

      const wash = ctx.createRadialGradient(width * 0.72, height * 0.42, 10, width * 0.72, height * 0.42, width * 0.7)
      wash.addColorStop(0, 'rgba(99, 102, 241, 0.14)')
      wash.addColorStop(0.45, 'rgba(139, 92, 246, 0.06)')
      wash.addColorStop(1, 'rgba(3, 7, 18, 0)')
      ctx.fillStyle = wash
      ctx.fillRect(0, 0, width, height)

      for (const ribbon of ribbons) {
        drawRibbon(ribbon)
      }

      for (const star of stars) {
        const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase))
        star.y += Math.sin(time * 0.15 + star.phase) * 0.04
        ctx.beginPath()
        ctx.fillStyle = `rgba(214, 226, 255, ${twinkle})`
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      visible = document.visibilityState === 'visible'
      if (visible && inView && !reducedMotion && !raf) raf = requestAnimationFrame(tick)
    }

    resize()
    if (reducedMotion) {
      drawStatic()
    } else {
      raf = requestAnimationFrame(tick)
    }

    const onResize = () => {
      resize()
      if (reducedMotion) drawStatic()
    }

    window.addEventListener('resize', onResize)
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
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div ref={wrapRef} className="hero-galaxy" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-galaxy-canvas" />
    </div>
  )
}

export default HeroGalaxyCanvas
