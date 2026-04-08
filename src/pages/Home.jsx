import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import DonateButton from '../components/DonateButton'

const CATEGORIES = ['all', 'emergency', 'food', 'medical', 'rescue', 'education', 'shelter', 'disaster']
const CAT_ICONS = { food: '🍱', medical: '🏥', rescue: '🚨', education: '📚', shelter: '🏠', disaster: '⚡', other: '🤝', emergency: '🚨' }

export default function Home() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { fetchProblems() }, [filter])

  const fetchProblems = async () => {
    setLoading(true)
    try {
      const q = filter === 'emergency' ? '?emergency=true' : filter !== 'all' ? `?category=${filter}` : ''
      const { data } = await API.get(`/problems${q}`)
      setProblems(data.problems || [])
    } catch { setProblems([]) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HERO */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%)' }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white"></div>
          <div className="absolute bottom-0 right-20 w-96 h-96 rounded-full bg-green-300"></div>
        </div>
        <div className="relative max-w-4xl mx-auto px-6 py-20 text-center text-white">
          <div className="inline-block bg-green-800/50 text-green-200 text-xs font-semibold px-4 py-1.5 rounded-full mb-4 border border-green-600">
            🌍 Making a difference, one problem at a time
          </div>
          <h1 className="text-5xl font-black mb-4 leading-tight">
            Help Someone <span className="text-green-300">Today</span> 🤝
          </h1>
          <p className="text-green-100 text-lg mb-8 max-w-xl mx-auto">
            Real people. Real problems. Real NGOs. Post a problem or donate to make an impact.
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            {user?.role === 'user' ? (
              <button onClick={() => navigate('/post-problem')}
                className="bg-white text-green-700 font-bold px-8 py-3 rounded-full hover:bg-green-50 transition shadow-lg text-sm">
                + Post a Problem
              </button>
            ) : !user ? (
              <>
                <Link to="/register" className="bg-white text-green-700 font-bold px-8 py-3 rounded-full hover:bg-green-50 transition shadow-lg text-sm">
                  🚀 Get Started
                </Link>
                <Link to="/ngo/register" className="border-2 border-white/60 text-white px-8 py-3 rounded-full hover:bg-white/10 transition text-sm font-semibold">
                  Join as NGO →
                </Link>
              </>
            ) : null}
          </div>

          {/* Stats bar */}
          <div className="mt-12 grid grid-cols-3 gap-4 max-w-sm mx-auto">
            {[['🏘️', problems.length, 'Active Cases'], ['✅', problems.filter(p => p.caseStatus === 'completed').length, 'Resolved'], ['🚨', problems.filter(p => p.isEmergency).length, 'Emergency']].map(([icon, val, label]) => (
              <div key={label} className="bg-white/10 rounded-2xl py-3 px-2 border border-white/20">
                <div className="text-xl">{icon}</div>
                <div className="text-xl font-black">{val}</div>
                <div className="text-green-300 text-xs">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold capitalize transition border
                ${filter === cat
                  ? cat === 'emergency' ? 'bg-red-500 text-white border-red-500' : 'bg-green-600 text-white border-green-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}>
              {CAT_ICONS[cat] || '📌'} {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PROBLEMS GRID */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                <div className="h-44 bg-gray-200"></div>
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-20"></div>
                  <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : problems.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-gray-600 mb-2">No problems found</h3>
            <p className="text-gray-400 text-sm">Try a different category or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {problems.map(p => <ProblemCard key={p._id} problem={p} user={user} />)}
          </div>
        )}
      </div>
    </div>
  )
}

function ProblemCard({ problem: p, user }) {
  const navigate = useNavigate()
  return (
    <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-200 flex flex-col
      ${p.isEmergency ? 'border-red-300 ring-2 ring-red-100' : 'border-gray-100'}`}>

      {p.isEmergency && (
        <div className="bg-red-500 text-white text-xs font-black px-3 py-2 text-center tracking-widest flex items-center justify-center gap-2">
          <span className="animate-pulse">🚨</span> EMERGENCY — URGENT HELP NEEDED <span className="animate-pulse">🚨</span>
        </div>
      )}

      {/* Image */}
      {p.image ? (
        <div className="relative">
          <img src={`https://charityconnect-backend-1.onrender.com/${p.image}`} alt={p.title} className="w-full h-44 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
        </div>
      ) : (
        <div className="w-full h-36 flex items-center justify-center text-5xl"
          style={{ background: p.isEmergency ? 'linear-gradient(135deg,#fee2e2,#fecaca)' : 'linear-gradient(135deg,#f0fdf4,#dcfce7)' }}>
          {CAT_ICONS[p.category] || '🤝'}
        </div>
      )}

      <div className="p-5 flex flex-col flex-1">
        {/* Badges */}
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full capitalize font-semibold">
            {CAT_ICONS[p.category]} {p.category}
          </span>
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
            ${p.caseStatus === 'completed' ? 'bg-green-100 text-green-700'
              : p.caseStatus === 'in_progress' ? 'bg-yellow-100 text-yellow-700'
              : 'bg-blue-100 text-blue-700'}`}>
            {p.caseStatus === 'completed' ? '✅ Resolved' : p.caseStatus === 'in_progress' ? '⚡ In Progress' : '🔓 Open'}
          </span>
        </div>

        <h3 className="font-bold text-gray-800 text-base leading-snug mb-2">{p.title}</h3>
        <p className="text-gray-500 text-sm line-clamp-2 flex-1">{p.description}</p>

        {p.assignedNGO && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600">
            <span>🏢</span><span className="font-medium">{p.assignedNGO.ngoName}</span>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-400">By <span className="font-medium text-gray-600">{p.postedBy?.name}</span></p>
            {p.totalDonationReceived > 0 && (
              <p className="text-xs text-green-600 font-bold mt-0.5">💰 ₹{p.totalDonationReceived.toLocaleString()} raised</p>
            )}
          </div>

          {/* Donate button — sirf user role ke liye */}
          {user?.role === 'user' && p.caseStatus !== 'completed' && (
            <DonateButton problem={p} />
          )}
          {!user && (
            <button onClick={() => navigate('/login')}
              className="text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-lg hover:bg-green-100 font-semibold border border-green-200 transition">
              Login to Donate
            </button>
          )}
        </div>
      </div>
    </div>
  )
}