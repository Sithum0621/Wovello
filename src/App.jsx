import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Auth from './pages/Auth'
import AdminDashboard from './pages/AdminDashboard'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Company from './pages/Company'
import ComingSoon from './pages/ComingSoon'
import { clearAdminVerifiedSession, isAdminVerifiedSession } from './auth/adminSession'
import supabase from './supabaseClient'

function App() {
  const navigate = useNavigate()
  const adminDisplayEmail = 'sithumpriyashan12@gmail.com'

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (_error) {
      /* still clear local guard */
    }
    clearAdminVerifiedSession()
    navigate('/login', { replace: true })
  }
  const isVerified = isAdminVerifiedSession()

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogPost />} />
      <Route path="/services" element={<Navigate to="/#services" replace />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:id" element={<ProjectDetail />} />
      <Route path="/coming-soon" element={<ComingSoon />} />
      <Route path="/company" element={<Company />} />
      <Route path="/about" element={<Navigate to="/company#about" replace />} />
      <Route path="/contact" element={<Navigate to="/company#contact" replace />} />
      <Route path="/legal" element={<Navigate to="/company#legal" replace />} />
      <Route path="/privacy" element={<Navigate to="/company#legal" replace />} />
      <Route
        path="/login"
        element={isVerified ? <Navigate to="/admin" replace /> : <Auth />}
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard userEmail={adminDisplayEmail} onSignOut={handleSignOut} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
