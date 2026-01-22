'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isLoggedIn } from '@/lib/auth-client'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const loggedIn = await isLoggedIn()
      if (!loggedIn) {
        router.push('/login')
      } else {
        setIsAuthorized(true)
      }
      setIsChecking(false)
    }
    checkAuth()
  }, [router])

  if (isChecking) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-primary)',
      }}>
        Loading...
      </div>
    )
  }

  if (!isAuthorized) {
    return null
  }

  return <>{children}</>
}
