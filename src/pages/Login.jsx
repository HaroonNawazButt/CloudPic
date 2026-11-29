import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { getCurrentUser, signInWithRedirect } from 'aws-amplify/auth'
import Button from '../components/Button'
import { useAuth } from '../context/useAuth'

function Login() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user, loading: authLoading } = useAuth()

  const navigate = useNavigate()

  async function handleGoogleSignIn() {
    try {
      setLoading(true)
      setError('')

      // Check whether a Cognito session already exists.
      try {
        await getCurrentUser()
        navigate('/', { replace: true })
        return
      } catch {
        // No authenticated session: continue with Google sign-in.
      }

      await signInWithRedirect({ provider: 'Google' })
    } catch (err) {
      console.error('Google sign-in error:', err)
      setLoading(false)
      setError('Unable to connect to Google. Please try again.')
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Checking authentication...
      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold">
            C
          </div>

          <h1 className="text-3xl font-bold text-white">CloudPic</h1>

          <p className="mt-2 text-sm text-slate-400">
            Your memories, securely stored in the cloud.
          </p>
        </div>

        <h2 className="mb-2 text-xl font-semibold text-white">Welcome back</h2>

        <p className="mb-6 text-sm text-slate-400">
          Sign in to access your personal photo gallery.
        </p>

        <Button
          variant="secondary"
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          <span className="mr-3">G</span>
          {loading ? 'Connecting...' : 'Continue with Google'}
        </Button>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300"
          >
            {error}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Secure photo storage powered by CloudPic.
        </p>
      </div>
    </div>
  )
}

export default Login
