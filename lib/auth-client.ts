'use client'

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false
  
  const loggedIn = localStorage.getItem('ieee-treasurer-logged-in')
  const name = localStorage.getItem('ieee-treasurer-logged-in-name')
  
  return loggedIn === 'true' && !!name
}

export function getLoggedInName(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('ieee-treasurer-logged-in-name')
}

export function logout(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem('ieee-treasurer-logged-in')
  localStorage.removeItem('ieee-treasurer-logged-in-name')
}
