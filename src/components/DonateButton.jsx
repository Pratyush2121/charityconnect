import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function DonateButton({ problem }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const openModal = (e) => {
    e.stopPropagation()
    if (!user || user.role !== 'user') { navigate('/login'); return }
    setShow(true)
  }

  const handleDonate = async () => {
    const amt = parseInt(amount)
    if (!amt || amt < 1) { alert('Please enter a valid amount (min ₹1)'); return }
    setLoading(true)
    try {
      const { data } = await API.post('/donations/create-order', {
        amount: amt,
        problemId: problem._id
      })

      if (!window.Razorpay) {
        alert('Razorpay not loaded. Check your internet connection and index.html script tag.')
        setLoading(false)
        return
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: 'CharityConnect',
        description: problem.title,
        order_id: data.orderId,
        handler: async (response) => {
          try {
            await API.post('/donations/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              donationId: data.donationId
            })
            setShow(false)
            setAmount('')
            setSuccess(true)
            setTimeout(() => setSuccess(false), 5000)
          } catch { alert('Payment done but verification failed. Contact support.') }
        },
        modal: { ondismiss: () => setLoading(false) },
        prefill: { name: user.name, email: user.email },
        theme: { color: '#16a34a' }
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', () => { alert('Payment failed. Try again.'); setLoading(false) })
      rzp.open()
    } catch (err) {
      alert(err.response?.data?.message || 'Error. Make sure Razorpay keys are set in .env')
      setLoading(false)
    }
  }

  return (
    <>
      {success && (
        <div className="fixed top-20 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="font-bold">Donation Successful!</p>
            <p className="text-xs text-green-200">Thank you for your kindness 🙏</p>
          </div>
        </div>
      )}

      <button onClick={openModal}
        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
        💚 Donate
      </button>

      {show && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setShow(false); setLoading(false) } }}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="font-black text-gray-800 text-xl">Make a Donation 💚</h3>
                <p className="text-xs text-gray-400 mt-1 line-clamp-1">{problem.title}</p>
              </div>
              <button onClick={() => { setShow(false); setLoading(false) }}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 text-lg">×</button>
            </div>

            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Quick Select</p>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[50, 100, 500, 1000].map(a => (
                <button key={a} onClick={() => setAmount(String(a))}
                  className={`py-2.5 rounded-xl text-sm font-bold border-2 transition
                    ${amount === String(a) ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600 hover:border-green-400 hover:text-green-600'}`}>
                  ₹{a}
                </button>
              ))}
            </div>

            <div className="relative mb-4">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
              <input type="number" placeholder="Custom amount" min="1"
                className="w-full border-2 border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:border-green-500 transition"
                value={amount} onChange={e => setAmount(e.target.value)} />
            </div>

            {amount && parseInt(amount) > 0 && (
              <div className="bg-green-50 rounded-xl p-3 mb-4 text-center">
                <p className="text-green-700 font-bold text-lg">₹{parseInt(amount).toLocaleString()}</p>
                <p className="text-green-500 text-xs">will be donated</p>
              </div>
            )}

            <button onClick={handleDonate} disabled={loading || !amount}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm">
              {loading ? '⏳ Opening Payment...' : `Pay ₹${amount ? parseInt(amount).toLocaleString() : '0'}`}
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">🔒 100% Secure · Powered by Razorpay</p>
          </div>
        </div>
      )}
    </>
  )
}