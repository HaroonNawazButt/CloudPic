
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signOut } from 'aws-amplify/auth'

function LogoutButton() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    try {
      setLoading(true)

      await signOut()

      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout error:', error)
      setLoading(false)
      alert('Unable to sign out. Please try again.')
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? 'Signing out...' : 'Logout'}
    </button>
  )
}

export default LogoutButton
