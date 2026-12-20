import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { isAdminVerifiedSession, clearAdminVerifiedSession } from '../auth/adminSession'
import { fetchAdminProfile } from '../lib/adminProfile'
import supabase from '../supabaseClient'

function ProtectedRoute({ children }) {
  const location = useLocation()
  const [state, setState] = useState({ loading: true, allowed: false })

  useEffect(() => {
    let cancelled = false

    const verify = async () => {
      if (!isAdminVerifiedSession()) {
        if (!cancelled) setState({ loading: false, allowed: false })
        return
      }

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        clearAdminVerifiedSession()
        if (!cancelled) setState({ loading: false, allowed: false })
        return
      }

      const { profile } = await fetchAdminProfile(user)
      if (!profile?.role) {
        await supabase.auth.signOut()
        clearAdminVerifiedSession()
        if (!cancelled) setState({ loading: false, allowed: false })
        return
      }

      if (!cancelled) setState({ loading: false, allowed: true })
    }

    verify()
    return () => {
      cancelled = true
    }
  }, [])

  if (state.loading) {
    return (
      <main className="app-loading-screen" aria-live="polite">
        Checking admin session…
      </main>
    )
  }

  if (!state.allowed) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
