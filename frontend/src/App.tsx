import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './store/auth'
import Layout from './components/layout/Layout'
import LoadingSpinner from './components/ui/LoadingSpinner'

// Pages
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TicketsPage from './pages/TicketsPage'
import CreateTicketPage from './pages/CreateTicketPage'
import TicketDetailPage from './pages/TicketDetailPage'
import ClientsPage from './pages/ClientsPage'
import CreateClientPage from './pages/CreateClientPage'
import UsersPage from './pages/UsersPage'
import NotFoundPage from './pages/NotFoundPage'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()

  if (isLoading) return <LoadingSpinner fullPage />

  if (!user) return <Navigate to="/login" replace />

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate home page for the role
    if (user.role === 'DEVELOPER' || user.role === 'CLIENT') {
      return <Navigate to="/tickets" replace />
    }
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

export default function App() {
  const { user, isLoading } = useAuth()

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate
              to={
                user.role === 'ADMIN' || user.role === 'AGENT' ? '/dashboard' : '/tickets'
              }
              replace
            />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Protected routes wrapped in Layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* Redirect / */}
        <Route
          index
          element={
            user ? (
              <Navigate
                to={
                  user.role === 'ADMIN' || user.role === 'AGENT'
                    ? '/dashboard'
                    : '/tickets'
                }
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Dashboard — ADMIN, AGENT only */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'AGENT']}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Tickets — all roles */}
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="/tickets/new" element={<CreateTicketPage />} />
        <Route path="/tickets/:id" element={<TicketDetailPage />} />

        {/* Clients — ADMIN, AGENT */}
        <Route
          path="/clients"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'AGENT']}>
              <ClientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clients/new"
          element={
            <ProtectedRoute allowedRoles={['ADMIN', 'AGENT']}>
              <CreateClientPage />
            </ProtectedRoute>
          }
        />

        {/* Users — ADMIN only */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
