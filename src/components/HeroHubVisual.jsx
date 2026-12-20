import { useState } from 'react'
import {
  BarChart3,
  Briefcase,
  Cloud,
  Shield,
  Smartphone,
  Sparkles,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import logoMark from '../assets/wovello-logo-mark.png'
import './HeroHubVisual.css'

/** Exact center of the square stage / SVG viewBox. */
const CORE = { x: 50, y: 50 }

/**
 * Mirrored layout constants (viewBox + CSS share the same %).
 * PIN = package pin bank edge · BEND = orthogonal elbow · SIDE = card center X
 */
const PIN = 40
const BEND = 26
const SIDE = 16
const ROW = 28
const AXIS = 11

const NODES = [
  {
    id: 'ai',
    label: 'AI & Automation',
    metric: 'SYS: VECT_ENG // 99.4%',
    icon: Sparkles,
    x: CORE.x,
    y: AXIS,
    color: 'violet',
    status: 'active',
    packet: 'cyan',
    path: `M ${CORE.x} ${PIN} L ${CORE.x} ${AXIS}`,
  },
  {
    id: 'mobile',
    label: 'Web & Mobile',
    metric: 'PROTO: HYBRID // 60FPS',
    icon: Smartphone,
    x: SIDE,
    y: ROW,
    color: 'cyan',
    status: 'processing',
    packet: 'cyan',
    path: `M ${PIN} ${CORE.y - 6} L ${BEND} ${CORE.y - 6} L ${BEND} ${ROW} L ${SIDE} ${ROW}`,
  },
  {
    id: 'business',
    label: 'Business Systems',
    metric: 'STATUS: SYNCED // R-01',
    icon: Briefcase,
    x: 100 - SIDE,
    y: ROW,
    color: 'amber',
    status: 'active',
    packet: 'emerald',
    path: `M ${100 - PIN} ${CORE.y - 6} L ${100 - BEND} ${CORE.y - 6} L ${100 - BEND} ${ROW} L ${100 - SIDE} ${ROW}`,
  },
  {
    id: 'cloud',
    label: 'Cloud Infrastructure',
    metric: 'NODES: MULTI-REG // 12ms',
    icon: Cloud,
    x: SIDE,
    y: 100 - ROW,
    color: 'sky',
    status: 'processing',
    packet: 'emerald',
    path: `M ${PIN} ${CORE.y + 6} L ${BEND} ${CORE.y + 6} L ${BEND} ${100 - ROW} L ${SIDE} ${100 - ROW}`,
  },
  {
    id: 'secure',
    label: 'Secure & Scalable',
    metric: 'ENC: TLS 1.3 // 0-TRUST',
    icon: Shield,
    x: CORE.x,
    y: 100 - AXIS,
    color: 'emerald',
    status: 'active',
    packet: 'emerald',
    path: `M ${CORE.x} ${100 - PIN} L ${CORE.x} ${100 - AXIS}`,
  },
  {
    id: 'data',
    label: 'Data & Analytics',
    metric: 'FLOW: REALTIME // PIPELINE',
    icon: BarChart3,
    x: 100 - SIDE,
    y: 100 - ROW,
    color: 'rose',
    status: 'processing',
    packet: 'cyan',
    path: `M ${100 - PIN} ${CORE.y + 6} L ${100 - BEND} ${CORE.y + 6} L ${100 - BEND} ${100 - ROW} L ${100 - SIDE} ${100 - ROW}`,
  },
]

const PIN_COUNT = 11

const PACKET_STROKE = {
  cyan: { head: '#22d3ee', trail: 'rgba(34, 211, 238, 0.32)', live: '#67e8f9' },
  emerald: { head: '#34d399', trail: 'rgba(52, 211, 153, 0.32)', live: '#6ee7b7' },
}

function BladeModule({ node, index, activeId, onEnter, onLeave, reducedMotion }) {
  const Icon = node.icon
  const isActive = activeId === node.id
  const isDimmed = Boolean(activeId && !isActive)

  return (
    <div
      className="sic-blade-anchor"
      style={{ left: `${node.x}%`, top: `${node.y}%` }}
    >
      <motion.button
        type="button"
        className={`sic-blade sic-blade--${node.color}${isActive ? ' is-active' : ''}${isDimmed ? ' is-dimmed' : ''}`}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{
          opacity: isDimmed ? 0.28 : 1,
          scale: isActive ? 1.03 : 1,
        }}
        transition={{ duration: 0.28, delay: reducedMotion ? 0 : 0.08 + index * 0.05, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => onEnter(node.id)}
        onMouseLeave={onLeave}
        onFocus={() => onEnter(node.id)}
        onBlur={onLeave}
      >
        <span className="sic-blade-chamfer" aria-hidden="true" />
        <span className="sic-blade-rail" aria-hidden="true" />
        <span className={`sic-blade-led sic-blade-led--${node.status}`} aria-hidden="true" />
        <span className="sic-blade-icon" aria-hidden="true">
          <Icon size={15} strokeWidth={2.2} />
        </span>
        <span className="sic-blade-copy">
          <span className="sic-blade-title">{node.label}</span>
          <span className="sic-blade-metric">{node.metric}</span>
          {isActive ? <span className="sic-blade-badge">BUS LINK · ACTIVE</span> : null}
        </span>
      </motion.button>
    </div>
  )
}

function TorxScrew({ className }) {
  return (
    <span className={`sic-screw ${className}`} aria-hidden="true">
      <span className="sic-screw-head" />
      <span className="sic-screw-slot sic-screw-slot--a" />
      <span className="sic-screw-slot sic-screw-slot--b" />
    </span>
  )
}

function CpuDie({ activeColor, hot, reducedMotion }) {
  return (
    <div className={`sic-cpu${hot ? ' is-hot' : ''}${activeColor ? ` is-flare-${activeColor}` : ''}`}>
      {/* Outer retention bracket / socket frame */}
      <div className="sic-bracket" aria-hidden="true">
        <span className="sic-bracket-bevel" />
        <TorxScrew className="sic-screw--tl" />
        <TorxScrew className="sic-screw--tr" />
        <TorxScrew className="sic-screw--bl" />
        <TorxScrew className="sic-screw--br" />
        <span className="sic-bracket-notch" />
      </div>

      <div className="sic-cpu-package" aria-hidden="true">
        <div className="sic-cpu-pins sic-cpu-pins--top">
          {Array.from({ length: PIN_COUNT }, (_, i) => (
            <span key={`t-${i}`} className="sic-pin" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
        <div className="sic-cpu-pins sic-cpu-pins--bottom">
          {Array.from({ length: PIN_COUNT }, (_, i) => (
            <span key={`b-${i}`} className="sic-pin" style={{ animationDelay: `${i * 0.1 + 0.04}s` }} />
          ))}
        </div>
        <div className="sic-cpu-pins sic-cpu-pins--left">
          {Array.from({ length: PIN_COUNT }, (_, i) => (
            <span key={`l-${i}`} className="sic-pin" style={{ animationDelay: `${i * 0.08}s` }} />
          ))}
        </div>
        <div className="sic-cpu-pins sic-cpu-pins--right">
          {Array.from({ length: PIN_COUNT }, (_, i) => (
            <span key={`r-${i}`} className="sic-pin" style={{ animationDelay: `${i * 0.08 + 0.03}s` }} />
          ))}
        </div>
      </div>

      <div className="sic-cpu-die">
        <div className="sic-cpu-bevel" aria-hidden="true" />
        <div className="sic-cpu-brush" aria-hidden="true" />
        <div className="sic-cpu-hologram" aria-hidden="true" />
        <div className="sic-cpu-micro" aria-hidden="true" />
        <p className="sic-cpu-etch">WOVELLO SILICON LABS // ARCH-64</p>
        <div className="sic-cpu-leds" aria-hidden="true">
          <span className="sic-led sic-led--cyan" />
          <span className="sic-led sic-led--green" />
          <span className="sic-led sic-led--cyan" />
          <span className="sic-led sic-led--green" />
        </div>

        {!reducedMotion ? (
          <div className="sic-scan" aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" />
              <path d="M50 50 L50 8" />
            </svg>
          </div>
        ) : null}

        <div className="sic-socket">
          <div className="sic-socket-rings" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="sic-socket-glow" aria-hidden="true" />
          <img src={logoMark} alt="" className="sic-logo" decoding="async" />
        </div>
      </div>
    </div>
  )
}

function HeroHubVisual() {
  const reducedMotion = useReducedMotion()
  const [activeId, setActiveId] = useState(null)

  const activeNode = NODES.find((n) => n.id === activeId)
  const activeColor = activeNode?.color ?? null

  return (
    <div className="sic">
      <div className="sic-bg" aria-hidden="true" />

      <div className="sic-plane">
        {/* preserveAspectRatio=none locks SVG % to the same box as CSS card % */}
        <svg
          className="sic-traces"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sicCopper" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b45309" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.5" />
            </linearGradient>
            <filter id="sicPacketGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="0.7" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {NODES.map((node, index) => {
            const active = activeId === node.id
            const dim = activeId && !active
            const palette = PACKET_STROKE[node.packet] ?? PACKET_STROKE.cyan
            return (
              <g key={node.id} className={active ? 'is-active' : dim ? 'is-dimmed' : ''}>
                <path className="sic-trace-base" d={node.path} fill="none" stroke="url(#sicCopper)" />
                <path
                  className={`sic-trace-live${active ? ' is-surging' : ''}`}
                  d={node.path}
                  fill="none"
                  stroke={active ? '#e0e7ff' : palette.live}
                />
                {!reducedMotion ? (
                  <>
                    <path
                      className={`sic-packet-trail${active ? ' is-surging' : ''}`}
                      d={node.path}
                      fill="none"
                      stroke={active ? 'rgba(196,181,253,0.35)' : palette.trail}
                      strokeDasharray="7 15"
                      style={{ animationDelay: `${index * 0.6}s`, animationDuration: '4s' }}
                    />
                    <path
                      className={`sic-packet${active ? ' is-surging' : ''}`}
                      d={node.path}
                      fill="none"
                      stroke={active ? '#c4b5fd' : palette.head}
                      strokeDasharray="4 18"
                      style={{ animationDelay: `${index * 0.6}s`, animationDuration: '4s' }}
                      filter={active ? 'url(#sicPacketGlow)' : undefined}
                    />
                  </>
                ) : null}
              </g>
            )
          })}
        </svg>

        <div className="sic-cpu-anchor">
          <CpuDie activeColor={activeColor} hot={Boolean(activeId)} reducedMotion={reducedMotion} />
        </div>

        <div className="sic-blades">
          {NODES.map((node, index) => (
            <BladeModule
              key={node.id}
              node={node}
              index={index}
              activeId={activeId}
              reducedMotion={reducedMotion}
              onEnter={setActiveId}
              onLeave={() => setActiveId(null)}
            />
          ))}
        </div>
      </div>

      <div className="sic-mobile" aria-label="Architecture modules">
        {NODES.map((node) => {
          const Icon = node.icon
          return (
            <div key={node.id} className={`sic-mobile-chip sic-blade--${node.color}`}>
              <span className={`sic-blade-led sic-blade-led--${node.status}`} aria-hidden="true" />
              <Icon size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>
                <strong>{node.label}</strong>
                <small>{node.metric}</small>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default HeroHubVisual
