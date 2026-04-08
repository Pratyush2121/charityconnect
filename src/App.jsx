import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import UserDashboard from './pages/UserDashboard'
import PostProblem from './pages/PostProblem'
import NGORegister from './pages/NGORegister'
import NGOLogin from './pages/NGOLogin'
import NGODashboard from './pages/NGODashboard'
import AdminLogin from './pages/AdminLogin'
import AdminPanel from './pages/AdminPanel'
import Navbar from './components/Navbar'

function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowedRole && user.role !== allowedRole) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    if (user.role === 'ngo') return <Navigate to="/ngo/dashboard" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}

export default function App() {
  const { user } = useAuth()
  const homePath = !user ? null : user.role === 'admin' ? '/admin' : user.role === 'ngo' ? '/ngo/dashboard' : '/dashboard'

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to={homePath} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
        <Route path="/ngo/login" element={user ? <Navigate to="/ngo/dashboard" replace /> : <NGOLogin />} />
        <Route path="/ngo/register" element={<NGORegister />} />
        <Route path="/admin/login" element={user ? <Navigate to="/admin" replace /> : <AdminLogin />} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRole="user"><UserDashboard /></ProtectedRoute>} />
        <Route path="/post-problem" element={<ProtectedRoute allowedRole="user"><PostProblem /></ProtectedRoute>} />
        <Route path="/ngo/dashboard" element={<ProtectedRoute allowedRole="ngo"><NGODashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminPanel /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}