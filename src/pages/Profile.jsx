
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import LogoutButton from '../components/LogoutButton'
import { useAuth } from '../context/useAuth'

function Profile() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Loading profile...
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <ProfileForm key={user.sub || user.username} user={user} />
}

function ProfileForm({ user }) {
  const [name, setName] = useState(
    user.name ||
      user.given_name ||
      user.preferred_username ||
      user.email?.split('@')[0] ||
      'CloudPic User',
  )

  const [email, setEmail] = useState(user.email || '')
  const [message, setMessage] = useState('')

  function handleSave() {
    setMessage('Profile changes saved successfully!')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-5 lg:px-10">
        <h1 className="text-2xl font-bold">
          Cloud<span className="text-blue-500">Pic</span>
        </h1>

        <nav className="flex gap-5 text-sm text-slate-400">
          <Link to="/" className="transition hover:text-white">
            Gallery
          </Link>
          <Link to="/profile" className="text-blue-400">
            Profile
          </Link>
          <LogoutButton />
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <h2 className="mb-2 text-3xl font-bold">My Profile</h2>

        <p className="mb-8 text-slate-400">
          Manage your account information.
        </p>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <div className="mb-8 flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold">
              {name.charAt(0).toUpperCase() || 'U'}
            </div>

            <div>
              <h3 className="text-xl font-semibold">{name}</h3>
              <p className="text-sm text-slate-400">{email}</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm text-slate-400"
              >
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setMessage('')
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm text-slate-400"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setMessage('')
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <Button onClick={handleSave}>Save Changes</Button>

            {message && (
              <p role="status" className="text-sm text-green-400">
                {message}
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Profile
