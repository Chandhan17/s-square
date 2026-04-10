import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInAdmin } from '../services/authService'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      await signInAdmin(formData.email, formData.password)
      navigate('/admin/dashboard')
    } catch (submitError) {
      setError(submitError.message || 'invalid credentials')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16 md:px-8">
      <div className="rounded-2xl border border-black/10 bg-white p-8 shadow-card">
        <h1 className="font-display text-4xl text-black">Admin Login</h1>
        <p className="mt-3 text-sm text-slate-600">Only authorized team members can access dashboard tools.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <input
            required
            type="email"
            value={formData.email}
            onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="Email"
            className="w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
          />

          <input
            required
            type="password"
            value={formData.password}
            onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="Password"
            className="w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full border border-black bg-black px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:border-gold-600 hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        {error && <p className="mt-4 text-sm font-medium text-red-700">{error}</p>}
      </div>
    </div>
  )
}
