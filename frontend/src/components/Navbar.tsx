import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Model benchmarks', href: '#benchmarks' },
  { label: 'For teams', href: '#for-teams' },
]

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const closeMenu = () => setMenuOpen(false)

  function handleLogout() {
    logout()
    closeMenu()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"
      >
        <a
          aria-label="Token Analyzer home"
          className="flex items-center gap-2.5"
          href="/"
          onClick={closeMenu}
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/25"
          >
            <svg fill="none" height="21" viewBox="0 0 24 24" width="21">
              <path
                d="M4 17V7l5 5 3-3 8 8M4 17h16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-950">
            Token Analyzer
          </span>
        </a>

        <div className="hidden items-center gap-5 md:flex">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="max-w-50 truncate text-sm font-medium text-amber-50 p-3 rounded-full bg-slate-700">
                {user.name.split(' ')[0].charAt(0).toUpperCase()}
              </span>
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                onClick={handleLogout}
                type="button"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
              to="/login"
            >
              Sign in
            </Link>
          )}
          <a
            className="rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            href="#analyzer"
          >
            Analyze your spend
          </a>
        </div>

        <button
          aria-controls="mobile-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 md:hidden"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
          type="button"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="22"
            viewBox="0 0 24 24"
            width="22"
          >
            {menuOpen ? (
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            )}
          </svg>
        </button>
      </nav>

      {menuOpen && (
        <div
          className="border-t border-slate-200 bg-white px-5 py-4 md:hidden"
          id="mobile-navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <a
                className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                href={link.href}
                key={link.label}
                onClick={closeMenu}
              >
                {link.label}
              </a>
            ))}
            <a
              className="mt-2 rounded-lg bg-slate-950 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800"
              href="#analyzer"
              onClick={closeMenu}
            >
              Analyze your spend
            </a>
            {user ? (
              <button
                className="mt-1 rounded-lg border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50"
                onClick={handleLogout}
                type="button"
              >
                Sign out
              </button>
            ) : (
              <Link
                className="mt-1 rounded-lg border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50"
                to="/login"
                onClick={closeMenu}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar