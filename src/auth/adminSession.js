const ADMIN_SESSION_KEY = 'wovello_admin_verified'

export function setAdminVerifiedSession() {
  window.sessionStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({
      verified: true,
      verifiedAt: Date.now(),
    }),
  )
}

export function clearAdminVerifiedSession() {
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
}

export function isAdminVerifiedSession() {
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw)
    return Boolean(parsed?.verified)
  } catch (_error) {
    return false
  }
}
