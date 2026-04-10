import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center md:px-8">
      <h1 className="font-display text-5xl text-black">404</h1>
      <p className="mt-3 text-slate-600">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-full border border-black bg-black px-5 py-2 text-sm font-semibold text-white transition hover:border-gold-600 hover:bg-gold-600"
      >
        Back to Home
      </Link>
    </div>
  )
}
