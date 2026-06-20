import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import Cookies from 'js-cookie'

function RedirectReferral() {
  const { id } = useParams()
  return <Navigate to={`/referral/${id}`} replace />
}
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ReferralDetailPage from './pages/ReferralDetailPage'
import NotFoundPage from './pages/NotFoundPage'

function ProtectedRoute({ children }) {
  const token = Cookies.get('jwt_token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            Cookies.get('jwt_token') ? <Navigate to="/" replace /> : <LoginPage />
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/referral/:id"
          element={
            <ProtectedRoute>
              <ReferralDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/referrals"
          element={<Navigate to="/" replace />}
        />
        {/* redirect common URL typo: double-f "refferal" → correct "referral" */}
        <Route
          path="/refferal/:id"
          element={<RedirectReferral />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
