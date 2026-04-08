// NGOLogin.jsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

export function NGOLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const { data } = await API.post('/auth/ngo/login', { email, password })
      login(data); navigate('/ngo/dashboard')
    } catch (err) { setError(err.response?.data?.message || 'Login failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }}>
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🏢</div>
          <h2 className="text-3xl font-black text-gray-800">NGO Login</h2>
          <p className="text-gray-400 text-sm mt-1">Access your NGO dashboard</p>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">❌ {error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" required placeholder="NGO Email" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition" />
          <input type="password" required placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition" />
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition shadow-md">
            {loading ? '⏳ Logging in...' : '🏢 Login as NGO'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-400 mt-5">
          Not registered? <Link to="/ngo/register" className="text-blue-600 font-bold hover:underline">Register NGO</Link>
        </p>
      </div>
    </div>
  )
}

export default NGOLogin