import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/') }

  const dashLink = !user ? '/' : user.role === 'admin' ? '/admin' : user.role === 'ngo' ? '/ngo/dashboard' : '/dashboard'

  return (
    <nav style={{ background: 'linear-gradient(135deg, #14532d 0%, #166534 100%)' }}
      className="text-white px-6 py-0 shadow-xl sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex justify-between items-center h-16">

        <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="text-2xl">🌿</span>
          <span>Charity<span className="text-green-300">Connect</span></span>
        </Link>

        <div className="flex items-center gap-2">
          <Link to="/" className="px-3 py-1.5 text-sm text-green-200 hover:text-white transition">Home</Link>

          {!user && <>
            <Link to="/ngo/register" className="px-3 py-1.5 text-sm text-green-200 hover:text-white transition">Join as NGO</Link>
            <Link to="/login" className="px-4 py-1.5 text-sm border border-green-400 rounded-full text-green-200 hover:bg-green-800 transition">Login</Link>
            <Link to="/register" className="px-4 py-1.5 text-sm bg-green-500 rounded-full font-semibold hover:bg-green-400 transition">Register</Link>
          </>}

          {user && <>
            <span className="text-green-300 text-xs hidden sm:block">
              {user.role === 'admin' ? '🔑 Admin' : user.role === 'ngo' ? '🏢 ' + (user.ngoName || 'NGO') : '👤 ' + user.name}
            </span>
            <Link to={dashLink} className="px-4 py-1.5 text-sm bg-green-600 rounded-full hover:bg-green-500 transition font-medium">
              Dashboard
            </Link>
            {user.role === 'user' && (
              <Link to="/post-problem" className="px-4 py-1.5 text-sm bg-white text-green-700 rounded-full hover:bg-green-50 transition font-semibold">
                + Post Problem
              </Link>
            )}
            <button onClick={handleLogout} className="px-3 py-1.5 text-sm text-red-300 hover:text-red-200 transition">
              Logout
            </button>
          </>}
        </div>
      </div>
    </nav>
  )
}