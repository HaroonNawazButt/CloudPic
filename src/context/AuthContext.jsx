
import { useEffect, useState } from 'react'
import { getCurrentUser, fetchAuthSession } from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function refreshUser() {
      try {
        const currentUser = await getCurrentUser()
        const session = await fetchAuthSession()

        const idTokenPayload = session.tokens?.idToken?.payload || {}

        if (active) {
          console.log('Cognito profile claims:', {
            name: idTokenPayload.name,
            given_name: idTokenPayload.given_name,
            email: idTokenPayload.email,
          })

          setUser({
            ...currentUser,
            ...idTokenPayload,
          })
        }
      } catch (error) {
        console.error('Unable to retrieve authenticated user:', error)

        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    refreshUser()

    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      if (
        payload.event === 'signedIn' ||
        payload.event === 'signInWithRedirect'
      ) {
        refreshUser()
      } else if (payload.event === 'signedOut') {
        setUser(null)
      } else if (payload.event === 'signInWithRedirect_failure') {
        console.error('OAuth sign-in failed:', payload.data)
        setUser(null)
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}
