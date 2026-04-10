import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../config/firebase'
import { isAdminUser } from '../services/authService'
import { AuthContext } from './authContextInstance'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true)
      setUser(currentUser)

      if (!currentUser) {
        setIsAdmin(false)
        setLoading(false)
        return
      }

      try {
        const adminStatus = await isAdminUser(currentUser.uid)
        setIsAdmin(adminStatus)
      } catch (error) {
        console.error('Unable to verify admin status', error)
        setIsAdmin(false)
      } finally {
        setLoading(false)
      }
    })

    return unsubscribe
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAdmin,
      loading,
    }),
    [user, isAdmin, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
