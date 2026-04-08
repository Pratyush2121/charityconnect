import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import { io } from 'socket.io-client'

export default function NGODashboard() {
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [profile, setProfile] = useState(null)
  const [nearbyProblems, setNearbyProblems] = useState([])
  const [myCases, setMyCases] = useState([])
  const [notifications, setNotifications] = useState([])
  const [tab, setTab] = useState('nearby')
  const [emergency, setEmergency] = useState(null)
  const [radius, setRadius] = useState(10)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.status !== 'verified') { setLoading(false); return }
    fetchAll()

    socketRef.current = io('https://charityconnect-backend-1.onrender.com', { transports: ['websocket', 'polling'] })
    socketRef.current.emit('join-ngo-room', user._id)
    socketRef.current.on('emergency-alert', (data) => {
      setEmergency(data)
      setTimeout(() => setEmergency(null), 12000)
    })
    return () => { if (socketRef.current) socketRef.current.disconnect() }
  }, [])

  const fetchAll = async () => {
    try {
      const [p, n, c, notif] = await Promise.all([
        API.get('/ngo/profile'),
        API.get(`/ngo/nearby-problems?radius=${radius}`),
        API.get('/ngo/my-cases'),
        API.get('/ngo/notifications')
      ])
      setProfile(p.data.ngo)
      setNearbyProblems(n.data.problems || [])
      setMyCases(c.data.problems || [])
      setNotifications(notif.data.notifications || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const acceptCase = async (id) => {
    try { await API.put(`/ngo/cases/${id}/accept`); fetchAll() }
    catch (err) { alert(err.response?.data?.message || 'Error accepting case') }
  }

  const updateStatus = async (id, status) => {
    try { await API.put(`/ngo/cases/${id}/status`, { status }); fetchAll() }
    catch (err) { alert(err.response?.data?.message || 'Error updating status') }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-5xl animate-bounce mb-3">🏢</div>
        <p className="text-gray-500 font-medium">Loading your dashboard...</p>
      </div>
    </div>
  )

  if (user?.status === 'pending') return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-3xl border border-yellow-200 p-12 max-w-md text-center shadow-xl">
        <div className="text-6xl mb-4">⏳</div>
        <h2 className="text-2xl font-black text-gray-800 mb-3">Verification Pending</h2>
        <p className="text-gray-500">Your NGO registration is under review. Admin will verify it soon.</p>
        <div className="mt-6 bg-yellow-50 rounded-xl p-4 text-sm text-yellow-700 font-medium">
          You'll get full dashboard access after verification ✅
        </div>
      </div>
    </div>
  )

  if (user?.status === 'rejected') return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-3xl border border-red-200 p-12 max-w-md text-center shadow-xl">
        <div className="text-6xl mb-4">❌</div>
        <h2 className="text-2xl font-black text-red-600 mb-3">Registration Rejected</h2>
        <p className="text-gray-500">Please contact support or re-register with valid documents.</p>
      </div>
    </div>
  )

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Emergency Alert */}
      {emergency && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white shadow-2xl">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl animate-bounce">🚨</span>
              <div>
                <p className="font-black text-lg">{emergency.message}</p>
                <p className="text-red-200 text-sm">{emergency.problem?.title}</p>
              </div>
            </div>
            <button onClick={() => setEmergency(null)} className="w-8 h-8 bg-red-700 rounded-full flex items-center justify-center hover:bg-red-800">✕</button>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
        <div className="max-w-5xl mx-auto px-6 py-10">
          <p className="text-blue-300 text-sm font-semibold mb-1">NGO Dashboard 🏢</p>
          <h1 className="text-3xl font-black text-white">{user?.ngoName}</h1>
          <p className="text-blue-200 text-sm mt-1 capitalize">{user?.category} Organization</p>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { icon: '⭐', val: profile?.trustScore || 50, label: 'Trust Score' },
              { icon: '✅', val: profile?.casesResolved || 0, label: 'Resolved' },
              { icon: '⚡', val: myCases.filter(c => c.caseStatus !== 'completed').length, label: 'Active Cases' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-4 border border-white/20 text-center">
                <div className="text-xl">{s.icon}</div>
                <div className="text-2xl font-black text-white mt-1">{s.val}</div>
                <div className="text-blue-300 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mt-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-5 flex-wrap items-center">
          {['nearby', 'my-cases', 'notifications'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full text-sm font-bold capitalize transition
                ${tab === t ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200 hover:border-blue-300'}`}>
              {t === 'nearby' ? '📍 ' : t === 'my-cases' ? '📋 ' : '🔔 '}
              {t.replace('-', ' ')}
              {t === 'notifications' && unreadCount > 0 && (
                <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{unreadCount}</span>
              )}
            </button>
          ))}
          {tab === 'nearby' && (
            <select value={radius} onChange={e => { setRadius(e.target.value); setTimeout(fetchAll, 100) }}
              className="ml-auto border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 font-semibold">
              {[5,10,25,50].map(r => <option key={r} value={r}>{r}km radius</option>)}
            </select>
          )}
        </div>

        {/* Nearby Problems */}
        {tab === 'nearby' && (
          <div className="space-y-3">
            {nearbyProblems.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <div className="text-4xl mb-3">🗺️</div>
                <p className="text-gray-500 font-medium">No open problems in {radius}km</p>
                <p className="text-gray-400 text-sm mt-1">Try increasing the radius</p>
              </div>
            ) : nearbyProblems.map(p => (
              <div key={p._id} className={`bg-white rounded-2xl border p-5 hover:shadow-sm transition
                ${p.isEmergency ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-100'}`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex gap-2 mb-2">
                      {p.isEmergency && <span className="text-xs bg-red-500 text-white px-2.5 py-1 rounded-full font-black">🚨 EMERGENCY</span>}
                      <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-semibold capitalize">{p.category}</span>
                    </div>
                    <h3 className="font-bold text-gray-800">{p.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description}</p>
                    <p className="text-xs text-gray-400 mt-2">Posted by {p.postedBy?.name}</p>
                  </div>
                  <button onClick={() => acceptCase(p._id)}
                    className="ml-4 bg-blue-600 text-white text-sm px-5 py-2 rounded-xl hover:bg-blue-700 transition font-bold flex-shrink-0">
                    ✓ Accept
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* My Cases */}
        {tab === 'my-cases' && (
          <div className="space-y-3">
            {myCases.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-gray-500 font-medium">No cases accepted yet</p>
              </div>
            ) : myCases.map(p => (
              <div key={p._id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition">
                <div className="flex justify-between items-start flex-wrap gap-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{p.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description}</p>
                    {p.totalDonationReceived > 0 && (
                      <p className="text-xs text-green-600 font-bold mt-1">💰 ₹{p.totalDonationReceived.toLocaleString()} donated</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-xs px-3 py-1 rounded-full font-bold
                      ${p.caseStatus === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {p.caseStatus === 'completed' ? '✅ Completed' : '⚡ In Progress'}
                    </span>
                    {p.caseStatus !== 'completed' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(p._id, 'in_progress')}
                          className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-lg hover:bg-yellow-200 font-semibold transition">
                          ⚡ In Progress
                        </button>
                        <button onClick={() => updateStatus(p._id, 'completed')}
                          className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 font-semibold transition">
                          ✅ Complete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Notifications */}
        {tab === 'notifications' && (
          <div className="space-y-2">
            {notifications.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <div className="text-4xl mb-3">🔔</div>
                <p className="text-gray-500 font-medium">No notifications yet</p>
              </div>
            ) : notifications.map(n => (
              <div key={n._id} className={`rounded-2xl border p-4 transition
                ${n.read ? 'bg-white border-gray-100 text-gray-500' : 'bg-blue-50 border-blue-200 text-gray-800'}`}>
                <p className={`text-sm ${!n.read ? 'font-semibold' : ''}`}>{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}