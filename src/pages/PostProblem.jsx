import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api/axios'

export default function PostProblem() {
  const [form, setForm] = useState({ title: '', description: '', category: 'food', isEmergency: false })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [coords, setCoords] = useState(null)
  const [locating, setLocating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const getLocation = () => {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => { setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false) },
      () => { setError('Location access denied. Please allow location.'); setLocating(false) }
    )
  }

  const handleImage = (e) => {
    const file = e.target.files[0]
    if (file) { setImage(file); setPreview(URL.createObjectURL(file)) }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!coords) return setError('Please get your location first!')
    setLoading(true); setError('')
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('description', form.description)
      fd.append('category', form.category)
      fd.append('isEmergency', form.isEmergency)
      fd.append('location', JSON.stringify({ coordinates: { type: 'Point', coordinates: [coords.lng, coords.lat] } }))
      if (image) fd.append('image', image)

      await API.post('/problems', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      navigate('/dashboard')
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit') }
    finally { setLoading(false) }
  }

  const categories = ['food', 'medical', 'rescue', 'education', 'shelter', 'disaster', 'other']

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' }}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-100" style={{ background: 'linear-gradient(135deg, #14532d, #166534)' }}>
            <h2 className="text-2xl font-black text-white">📢 Post a Problem</h2>
            <p className="text-green-200 text-sm mt-1">Tell us what's happening — NGOs will help you</p>
          </div>

          <div className="p-8">
            {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-5">❌ {error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Title */}
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Problem Title *</label>
                <input type="text" required placeholder="e.g. Flood victims need food in Sector 5"
                  value={form.title} onChange={set('title')}
                  className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-500 transition bg-gray-50 focus:bg-white" />
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Describe the Problem *</label>
                <textarea required rows={4} placeholder="Describe in detail — how many people affected, what is needed, etc."
                  value={form.description} onChange={set('description')}
                  className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-green-500 transition bg-gray-50 focus:bg-white resize-none" />
              </div>

              {/* Category */}
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-2">Category *</label>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map(c => (
                    <button type="button" key={c} onClick={() => setForm(f => ({ ...f, category: c }))}
                      className={`py-2 rounded-xl text-xs font-semibold capitalize border-2 transition
                        ${form.category === c ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600 hover:border-green-400'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image */}
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Upload Image (optional)</label>
                {preview && <img src={preview} alt="preview" className="w-full h-40 object-cover rounded-xl mb-2 border border-gray-200" />}
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-4 cursor-pointer hover:border-green-400 transition">
                  <span className="text-gray-400 text-sm">📷 Click to select image</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                </label>
              </div>

              {/* Emergency toggle */}
              <div className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition
                ${form.isEmergency ? 'bg-red-50 border-red-300' : 'bg-gray-50 border-gray-200'}`}
                onClick={() => setForm(f => ({ ...f, isEmergency: !f.isEmergency }))}>
                <div className={`w-12 h-6 rounded-full transition-all ${form.isEmergency ? 'bg-red-500' : 'bg-gray-300'} relative`}>
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow ${form.isEmergency ? 'left-6' : 'left-0.5'}`}></div>
                </div>
                <div>
                  <p className={`font-bold text-sm ${form.isEmergency ? 'text-red-600' : 'text-gray-600'}`}>
                    🚨 Mark as Emergency
                  </p>
                  <p className="text-xs text-gray-400">Nearby NGOs get instant alert when approved</p>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-sm font-bold text-gray-700 block mb-1.5">Your Location *</label>
                <button type="button" onClick={getLocation} disabled={locating}
                  className={`w-full py-3 rounded-xl text-sm font-semibold border-2 transition
                    ${coords ? 'bg-green-50 border-green-400 text-green-700' : 'bg-gray-50 border-dashed border-gray-300 text-gray-500 hover:border-green-400'}`}>
                  {locating ? '📍 Getting your location...' :
                    coords ? `✅ Location captured! (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` :
                    '📍 Click to Get My Location'}
                </button>
              </div>

              <button type="submit" disabled={loading || !coords}
                className="w-full bg-green-600 text-white font-black py-4 rounded-xl hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm shadow-lg">
                {loading ? '⏳ Submitting...' : '🚀 Submit Problem'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}