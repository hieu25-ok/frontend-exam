import { useAuth } from '../auth/useAuth.js'

export function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <strong>Equipment lending</strong>
      <div className="header-user">
        <span>
          Signed in as <strong>{user.displayName}</strong> ({user.role})
        </span>
        <button type="button" className="secondary" onClick={logout}>
          Sign out
        </button>
      </div>
    </header>
  )
}
