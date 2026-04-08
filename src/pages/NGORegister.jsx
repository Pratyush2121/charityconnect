import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

export default function NGORegister() {
  const [form, setForm] = useState({ ngoName: '', email: '', password: '', phone: '', registrationNumber: '', category: 'food' })
  const [proof, setProof] = useState(null)
  const [coords, setCoords] = useState(null)
  const [locating, setLocating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const getLocation = () => {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => { setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false) },
      () => { setError('Location denied'); setLocating(false) }
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!coords) return setError('Please capture your NGO location!')
    setLoading(true); setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (proof) fd.append('registrationProof', proof)
      fd.append('location', JSON.stringify({ coordinates: { type: 'Point', coordinates: [coords.lng, coords.lat] } }))
      const { data } = await API.post('/auth/ngo/register', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      login(data)
      setSuccess('Registration submitted! Waiting for admin approval.')
      setTimeout(() => navigate('/ngo/dashboard'), 2500)
    } catch (err) { setError(err.response?.data?.message || 'Registration failed') }
    finally { setLoading(false) }
  }

  const categories = ['food', 'medical', 'rescue', 'education', 'shelter', 'disaster', 'other']

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }}>
      <div className="max-w-xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b" style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
            <h2 className="text-2xl font-black text-white">🏢 Register as NGO</h2>
            <p className="text-blue-200 text-sm mt-1">Join our network and help communities</p>
          </div>
          <div className="p-8">
            {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">❌ {error}</div>}
            {success && <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-xl mb-4">✅ {success}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: 'NGO Name', key: 'ngoName', type: 'text', placeholder: 'Helping Hands Foundation' },
                { label: 'Email', key: 'email', type: 'email', placeholder: 'ngo@email.com' },
                { label: 'Phone', key: 'phone', type: 'tel', placeholder: '9876543210' },
                { label: 'Registration Number', key: 'registrationNumber', type: 'text', placeholder: 'NGO/2024/001' },
                { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">{f.label} *</label>
                  <input type={f.type} required placeholder={f.placeholder} value={form[f.key]} onChange={set(f.key)}
                    className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 bg-gray-50 focus:bg-white transition" />
                </div>
              ))}

              <div>
                <label className="text-sm font-bold text-gray-700 block mb-2">Category *</label>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map(c => (
                    <button type="button" key={c} onClick={() => setForm(f => ({ ...f, category: c }))}
                      className={`py-2 rounded-xl text-xs font-semibold capitalize border-2 transition
                        ${form.category === c ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:border-blue-400'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Registration Proof (PDF/Image) *</label>
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-4 cursor-pointer hover:border-blue-400 transition">
                  <span className="text-gray-400 text-sm">{proof ? `✅ ${proof.name}` : '📄 Click to upload document'}</span>
                  <input type="file" accept=".pdf,image/*" className="hidden" onChange={e => setProof(e.target.files[0])} />
                </label>
              </div>

              <button type="button" onClick={getLocation} disabled={locating}
                className={`w-full py-3 rounded-xl text-sm font-semibold border-2 transition
                  ${coords ? 'bg-blue-50 border-blue-400 text-blue-700' : 'bg-gray-50 border-dashed border-gray-300 text-gray-500 hover:border-blue-400'}`}>
                {locating ? '📍 Getting location...' : coords ? `✅ Location set (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` : '📍 Capture NGO Location *'}
              </button>

              <button type="submit" disabled={loading || !coords}
                className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 disabled:opacity-40 transition shadow-lg">
                {loading ? '⏳ Submitting...' : '🚀 Submit Registration'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-400 mt-5">
              Already registered? <Link to="/ngo/login" className="text-blue-600 font-bold hover:underline">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}