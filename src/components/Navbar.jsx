import { Link, NavLink, useNavigate } from 'react-router-dom'
import { HiOutlineLogout } from 'react-icons/hi'
import { useAuth } from '../context/useAuth'
import { signOutAdmin } from '../services/authService'

function navClassName({ isActive }) {
  return isActive
    ? 'text-black border-b border-gold-500'
    : 'text-slate-600 hover:text-black transition-colors'
}

export default function Navbar() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOutAdmin()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <Link to="/" className="font-display text-2xl tracking-wide text-black">
          S SQUARE REALTY
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium md:gap-8">
          <NavLink to="/" className={navClassName} end>
            Properties
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin/dashboard" className={navClassName}>
              Dashboard
            </NavLink>
          )}
          {!isAdmin && (
            <NavLink to="/admin/login" className={navClassName}>
              Admin
            </NavLink>
          )}
          {user && isAdmin && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 rounded-full border border-black px-3 py-1 text-xs font-semibold uppercase tracking-wider transition hover:bg-black hover:text-white"
            >
              <HiOutlineLogout />
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}
