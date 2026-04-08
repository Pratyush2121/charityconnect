// ============================================================
// AdminLogin.jsx — save as: frontend/src/pages/AdminLogin.jsx
// ============================================================
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

export function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const { data } = await API.post('/auth/admin/login', { email, password })
      login(data); navigate('/admin')
    } catch (err) { setError(err.response?.data?.message || 'Invalid credentials') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#0f172a' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🔑</div>
          <h2 className="text-3xl font-black text-white">Admin Panel</h2>
          <p className="text-gray-400 text-sm mt-1">Restricted access only</p>
        </div>
        <div className="bg-gray-800 rounded-3xl border border-gray-700 p-8">
          {error && <div className="bg-red-900/50 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-xl mb-5">❌ {error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-400 block mb-1.5">Admin Email</label>
              <input type="email" required placeholder="admin@charity.com" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-gray-700 border-2 border-gray-600 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition" />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-400 block mb-1.5">Password</label>
              <input type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-gray-700 border-2 border-gray-600 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 transition shadow-lg mt-2">
              {loading ? '⏳ Signing in...' : '🔑 Login as Admin'}
            </button>
          </form>
          <div className="mt-6 bg-gray-700/50 rounded-xl p-4 text-xs text-gray-400 text-center">
            Default: admin@charity.com / admin123
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin