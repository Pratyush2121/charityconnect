import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

export default function UserDashboard() {
  const { user } = useAuth()
  const [myProblems, setMyProblems] = useState([])
  const [donations, setDonations] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [tab, setTab] = useState('problems')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      API.get('/problems/user/my-problems').then(r => setMyProblems(r.data.problems || [])),
      API.get('/donations/my-donations').then(r => setDonations(r.data.donations || [])),
      API.get('/donations/leaderboard').then(r => setLeaderboard(r.data.leaderboard || []))
    ]).finally(() => setLoading(false))
  }, [])

  const totalDonated = donations.reduce((s, d) => s + d.amount, 0)

  const statusColor = (s) => s === 'approved' ? 'bg-green-100 text-green-700' : s === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-700'
  const caseColor = (s) => s === 'completed' ? 'bg-green-100 text-green-700' : s === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #14532d, #166534)' }}>
        <div className="max-w-5xl mx-auto px-6 py-10">
          <p className="text-green-300 text-sm font-semibold mb-1">Welcome back 👋</p>
          <h1 className="text-3xl font-black text-white">{user?.name}</h1>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { icon: '📢', val: myProblems.length, label: 'Problems Posted' },
              { icon: '💰', val: `₹${totalDonated.toLocaleString()}`, label: 'Total Donated' },
              { icon: '🎁', val: donations.length, label: 'Donations Made' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-4 border border-white/20">
                <div className="text-2xl">{s.icon}</div>
                <div className="text-2xl font-black text-white mt-1">{s.val}</div>
                <div className="text-green-300 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 mt-6">
        <Link to="/post-problem"
          className="flex items-center justify-center gap-2 w-full bg-green-600 text-white font-bold py-4 rounded-2xl hover:bg-green-700 transition shadow-lg mb-6 text-sm">
          <span className="text-lg">+</span> Post a New Problem
        </Link>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {['problems', 'donations', 'leaderboard'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full text-sm font-bold capitalize transition
                ${tab === t ? 'bg-green-600 text-white shadow-md' : 'bg-white text-gray-500 border border-gray-200 hover:border-green-300'}`}>
              {t === 'problems' ? '📢 ' : t === 'donations' ? '💰 ' : '🏆 '}{t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : tab === 'problems' ? (
          <div className="space-y-3">
            {myProblems.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <div className="text-4xl mb-3">📭</div>
                <p className="text-gray-500 font-medium">No problems posted yet</p>
                <Link to="/post-problem" className="text-green-600 text-sm font-bold hover:underline mt-1 inline-block">Post your first problem →</Link>
              </div>
            ) : myProblems.map(p => (
              <div key={p._id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition flex justify-between items-start gap-4">
                <div className="flex-1">
                  <p className="font-bold text-gray-800">{p.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  {p.isEmergency && <span className="text-xs text-red-500 font-bold">🚨 Emergency</span>}
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${statusColor(p.approvalStatus)}`}>
                    {p.approvalStatus}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${caseColor(p.caseStatus)}`}>
                    {p.caseStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : tab === 'donations' ? (
          <div className="space-y-3">
            {donations.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <div className="text-4xl mb-3">💸</div>
                <p className="text-gray-500 font-medium">No donations yet</p>
                <p className="text-gray-400 text-sm mt-1">Go to Home and donate to a cause!</p>
              </div>
            ) : donations.map(d => (
              <div key={d._id} className="bg-white rounded-2xl border border-gray-100 p-5 flex justify-between items-center hover:shadow-sm transition">
                <div>
                  <p className="font-bold text-gray-800 text-sm">{d.problem?.title || 'Problem'}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(d.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold mt-1 inline-block
                    ${d.problem?.caseStatus === 'completed' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                    {d.problem?.caseStatus?.replace('_', ' ') || 'open'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-green-600">₹{d.amount.toLocaleString()}</p>
                  <p className="text-xs text-green-500">donated</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
              <span className="text-xl">🏆</span>
              <h3 className="font-black text-gray-800">Top Donors Leaderboard</h3>
            </div>
            {leaderboard.length === 0 ? (
              <div className="text-center py-10 text-gray-400">No donations yet</div>
            ) : leaderboard.map((u, i) => (
              <div key={u._id} className={`flex items-center gap-4 px-6 py-4 border-b border-gray-50 last:border-0
                ${i === 0 ? 'bg-yellow-50' : ''}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm
                  ${i === 0 ? 'bg-yellow-400 text-yellow-900' : i === 1 ? 'bg-gray-200 text-gray-700' : i === 2 ? 'bg-orange-200 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-800 text-sm">{u.name}</p>
                  <p className="text-xs text-gray-400">{u.donationCount} donations</p>
                </div>
                <p className="font-black text-green-600 text-lg">₹{u.totalDonated.toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}