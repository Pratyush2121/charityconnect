import { useEffect, useState } from 'react'
import API from '../api/axios'

export default function AdminPanel() {
  const [stats, setStats] = useState(null)
  const [pendingProblems, setPendingProblems] = useState([])
  const [pendingNGOs, setPendingNGOs] = useState([])
  const [donations, setDonations] = useState([])
  const [tab, setTab] = useState('stats')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    try {
      const [s, pp, pn, d] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/problems/pending'),
        API.get('/admin/ngos/pending'),
        API.get('/admin/donations')
      ])
      setStats(s.data.stats)
      setPendingProblems(pp.data.problems || [])
      setPendingNGOs(pn.data.ngos || [])
      setDonations(d.data.donations || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const approveProblem = async (id) => {
    if (!window.confirm('Approve this problem?')) return
    try { await API.put(`/admin/problems/${id}/approve`); fetchAll() }
    catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  const rejectProblem = async (id) => {
    const reason = window.prompt('Rejection reason (optional):') || 'Does not meet guidelines'
    try { await API.put(`/admin/problems/${id}/reject`, { reason }); fetchAll() }
    catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  const verifyNGO = async (id) => {
    if (!window.confirm('Verify this NGO?')) return
    try { await API.put(`/admin/ngos/${id}/verify`); fetchAll() }
    catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  const rejectNGO = async (id) => {
    const reason = window.prompt('Rejection reason:') || 'Documents not valid'
    try { await API.put(`/admin/ngos/${id}/reject`, { reason }); fetchAll() }
    catch (err) { alert(err.response?.data?.message || 'Error') }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f172a' }}>
      <div className="text-center text-white">
        <div className="text-5xl animate-bounce mb-3">🔑</div>
        <p className="text-gray-400">Loading admin panel...</p>
      </div>
    </div>
  )

  const tabs = [
    { key: 'stats', label: '📊 Stats' },
    { key: 'problems', label: `📢 Problems ${pendingProblems.length > 0 ? `(${pendingProblems.length})` : ''}` },
    { key: 'ngos', label: `🏢 NGOs ${pendingNGOs.length > 0 ? `(${pendingNGOs.length})` : ''}` },
    { key: 'donations', label: '💰 Donations' },
  ]

  return (
    <div className="min-h-screen pb-10" style={{ background: '#0f172a' }}>
      {/* Header */}
      <div className="border-b border-gray-800 px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-black text-white">🔑 Admin Panel</h1>
          <p className="text-gray-400 text-sm mt-0.5">Manage your platform</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2 rounded-full text-sm font-bold transition
                ${tab === t.key ? 'bg-green-600 text-white shadow-lg' : 'bg-gray-800 text-gray-300 border border-gray-700 hover:border-green-600'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* STATS */}
        {tab === 'stats' && stats && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { icon: '👥', label: 'Total Users', val: stats.totalUsers, color: 'from-blue-600 to-blue-700' },
                { icon: '🏢', label: 'Verified NGOs', val: stats.verifiedNGOs, color: 'from-green-600 to-green-700' },
                { icon: '⏳', label: 'Pending NGOs', val: stats.pendingNGOs, color: 'from-yellow-500 to-yellow-600' },
                { icon: '📢', label: 'Pending Posts', val: stats.pendingProblems, color: 'from-red-600 to-red-700' },
                { icon: '⚡', label: 'Active Cases', val: stats.activeCases, color: 'from-purple-600 to-purple-700' },
                { icon: '✅', label: 'Resolved Cases', val: stats.resolvedCases, color: 'from-teal-600 to-teal-700' },
                { icon: '🎁', label: 'Total Donations', val: stats.totalDonations, color: 'from-pink-600 to-pink-700' },
                { icon: '💰', label: 'Amount Raised', val: `₹${(stats.totalDonationAmount || 0).toLocaleString()}`, color: 'from-orange-500 to-orange-600' },
              ].map(s => (
                <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white`}>
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-2xl font-black">{s.val}</div>
                  <div className="text-xs opacity-80 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PENDING PROBLEMS */}
        {tab === 'problems' && (
          <div className="space-y-4">
            {pendingProblems.length === 0 ? (
              <div className="text-center py-16 bg-gray-800 rounded-2xl border border-gray-700">
                <div className="text-4xl mb-3">🎉</div>
                <p className="text-gray-300 font-medium">No pending problems!</p>
              </div>
            ) : pendingProblems.map(p => (
              <div key={p._id} className={`bg-gray-800 rounded-2xl border p-5
                ${p.isEmergency ? 'border-red-500 ring-1 ring-red-500/30' : 'border-gray-700'}`}>
                {p.isEmergency && (
                  <div className="bg-red-500 text-white text-xs font-black px-3 py-1.5 rounded-lg inline-block mb-3">
                    🚨 EMERGENCY — Review ASAP
                  </div>
                )}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg">{p.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{p.description}</p>
                    <div className="mt-2 flex gap-3 text-xs text-gray-500">
                      <span>👤 {p.postedBy?.name}</span>
                      <span>📧 {p.postedBy?.email}</span>
                      <span className="capitalize">🏷️ {p.category}</span>
                    </div>
                  </div>
                  {p.image && (
                    <img src={`https://charityconnect-backend-1.onrender.com/${p.image}`} alt=""
                      className="w-24 h-24 object-cover rounded-xl border border-gray-600 flex-shrink-0" />
                  )}
                </div>
                <div className="mt-4 flex gap-3">
                  <button onClick={() => approveProblem(p._id)}
                    className="flex-1 bg-green-600 text-white py-2.5 rounded-xl font-bold hover:bg-green-700 transition text-sm">
                    ✓ Approve
                  </button>
                  <button onClick={() => rejectProblem(p._id)}
                    className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-bold hover:bg-red-700 transition text-sm">
                    ✗ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PENDING NGOs */}
        {tab === 'ngos' && (
          <div className="space-y-4">
            {pendingNGOs.length === 0 ? (
              <div className="text-center py-16 bg-gray-800 rounded-2xl border border-gray-700">
                <div className="text-4xl mb-3">🎉</div>
                <p className="text-gray-300 font-medium">No pending NGO applications!</p>
              </div>
            ) : pendingNGOs.map(n => (
              <div key={n._id} className="bg-gray-800 rounded-2xl border border-gray-700 p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white text-xl">{n.ngoName}</h3>
                    <div className="mt-2 space-y-1 text-sm text-gray-400">
                      <p>📧 {n.email}</p>
                      <p>📞 {n.phone}</p>
                      <p>🏷️ Reg No: <span className="text-gray-300">{n.registrationNumber}</span></p>
                      <p>🗂️ Category: <span className="text-gray-300 capitalize">{n.category}</span></p>
                    </div>
                    {n.registrationProof && (
                      <a href={`https://charityconnect-backend-1.onrender.com/${n.registrationProof}`} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1.5 mt-3 text-blue-400 text-sm hover:underline font-medium">
                        📄 View Registration Proof
                      </a>
                    )}
                  </div>
                  <div className="bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs px-3 py-1.5 rounded-full font-bold">
                    ⏳ Pending
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button onClick={() => verifyNGO(n._id)}
                    className="flex-1 bg-green-600 text-white py-2.5 rounded-xl font-bold hover:bg-green-700 transition text-sm">
                    ✓ Verify NGO
                  </button>
                  <button onClick={() => rejectNGO(n._id)}
                    className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-bold hover:bg-red-700 transition text-sm">
                    ✗ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DONATIONS */}
        {tab === 'donations' && (
          <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center">
              <h3 className="font-black text-white">All Donations</h3>
              <span className="text-gray-400 text-sm">{donations.length} total</span>
            </div>
            {donations.length === 0 ? (
              <div className="text-center py-12 text-gray-500">No donations yet</div>
            ) : donations.map(d => (
              <div key={d._id} className="flex justify-between items-center px-6 py-4 border-b border-gray-700/50 last:border-0 hover:bg-gray-700/30 transition">
                <div>
                  <p className="text-white font-semibold text-sm">{d.donor?.name}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{d.problem?.title}</p>
                  <p className="text-gray-500 text-xs">{new Date(d.createdAt).toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-black text-xl">₹{d.amount.toLocaleString()}</p>
                  <p className="text-green-600 text-xs">paid</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}