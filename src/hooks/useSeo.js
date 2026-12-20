import { useEffect } from 'react'
import { applySeo, resetSeo } from '../lib/seo'

/**
 * Apply page SEO on mount / when options change; restore site defaults on unmount.
 * @param {{
 *   title?: string
 *   description?: string
 *   keywords?: string
 *   image?: string
 *   path?: string
 *   type?: string
 *   noIndex?: boolean
 * } | null} options
 */
export function useSeo(options) {
  useEffect(() => {
    if (!options) return undefined
    applySeo(options)
    return () => {
      resetSeo()
    }
  }, [
    options?.title,
    options?.description,
    options?.keywords,
    options?.image,
    options?.path,
    options?.type,
    options?.noIndex,
  ])
}
