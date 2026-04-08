import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const { data } = await API.post('/auth/register', form)
      login(data); navigate('/dashboard')
    } catch (err) { setError(err.response?.data?.message || 'Registration failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' }}>
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🌿</div>
          <h2 className="text-3xl font-black text-gray-800">Create Account</h2>
          <p className="text-gray-400 text-sm mt-1">Join and start making a difference</p>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-5">❌ {error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Rahul Kumar' },
            { label: 'Email Address', key: 'email', type: 'email', placeholder: 'rahul@email.com' },
            { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '9876543210' },
            { label: 'Password', key: 'password', type: 'password', placeholder: 'Min 6 characters' },
          ].map(f => (
            <div key={f.key}>
              <label className="text-sm font-semibold text-gray-600 block mb-1.5">{f.label}</label>
              <input type={f.type} required placeholder={f.placeholder} value={form[f.key]} onChange={set(f.key)}
                className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-500 transition bg-gray-50 focus:bg-white" />
            </div>
          ))}
          <button type="submit" disabled={loading}
            className="w-full bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 transition text-sm shadow-md">
            {loading ? '⏳ Creating...' : '🚀 Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-5">
          Already have account? <Link to="/login" className="text-green-600 font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  )
}