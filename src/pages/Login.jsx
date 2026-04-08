import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data } = await API.post('/auth/login', { email, password })
      login(data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-center px-16 w-1/2"
        style={{ background: 'linear-gradient(135deg, #14532d, #166534)' }}>
        <div className="text-white">
          <div className="text-5xl mb-4">🌿</div>
          <h2 className="text-4xl font-black mb-3">Welcome back!</h2>
          <p className="text-green-200 text-lg">Continue making a difference in the world.</p>
          <div className="mt-8 space-y-4">
            {['Post problems and get NGO support', 'Donate to causes that matter', 'Track your impact in real-time'].map(t => (
              <div key={t} className="flex items-center gap-3 text-green-100">
                <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-xs">✓</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-md">
          <h2 className="text-3xl font-black text-gray-800 mb-1">Sign In</h2>
          <p className="text-gray-400 text-sm mb-7">Enter your credentials to continue</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-5 flex items-center gap-2">
              <span>❌</span>{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1.5">Email Address</label>
              <input type="email" required placeholder="you@email.com" value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-500 transition bg-gray-50 focus:bg-white" />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-1.5">Password</label>
              <input type="password" required placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-500 transition bg-gray-50 focus:bg-white" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 transition text-sm shadow-md">
              {loading ? '⏳ Signing in...' : '🚀 Sign In'}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm text-gray-400">
            <p>No account? <Link to="/register" className="text-green-600 font-bold hover:underline">Register here</Link></p>
            <p>NGO? <Link to="/ngo/login" className="text-blue-600 font-bold hover:underline">NGO Login</Link></p>
            <p>Admin? <Link to="/admin/login" className="text-gray-500 font-semibold hover:underline">Admin Panel</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}