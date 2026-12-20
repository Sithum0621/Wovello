import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useEmbedMode() {
  const [searchParams] = useSearchParams()
  const embed = searchParams.get('embed') === '1'
  const device = searchParams.get('device')
  return {
    embed,
    device,
    isMobileEmbed: embed && device === 'mobile',
    isDesktopEmbed: embed && device === 'desktop',
  }
}

/** Sync ?embed=1&device=… query params to <html> classes for global embed styling. */
export function EmbedModeSync() {
  const { embed, device } = useEmbedMode()

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('embed-mode', embed)
    root.classList.toggle('embed-mode-mobile', embed && device === 'mobile')
    root.classList.toggle('embed-mode-desktop', embed && device === 'desktop')
    return () => {
      root.classList.remove('embed-mode', 'embed-mode-mobile', 'embed-mode-desktop')
    }
  }, [embed, device])

  return null
}
