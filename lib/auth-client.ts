'use client'

import { createClient } from '@/lib/supabase/client'
import { COMMITTEE_MEMBERS } from '@/lib/committee'

// Support both Supabase Auth (for Harsh) and localStorage (for other team members)
export async function isLoggedIn(): Promise<boolean> {
  if (typeof window === 'undefined') return false
  
  // Check Supabase session first (for Harsh)
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (session) return true
  
  // Check localStorage (for other team members - name-based login)
  const loggedInName = localStorage.getItem('ieee-treasurer-logged-in-name')
  return !!loggedInName && typeof loggedInName === 'string' && COMMITTEE_MEMBERS.some(m => m.name && m.name === loggedInName)
}

export async function getLoggedInUser(): Promise<{ email: string | null; name: string | null } | null> {
  if (typeof window === 'undefined') return null
  
  // Check Supabase session first (for Harsh)
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  
  if (session?.user) {
    return {
      email: session.user.email || null,
      name: session.user.user_metadata?.name || session.user.email || null,
    }
  }
  
  // Check localStorage (for other team members)
  const loggedInName = localStorage.getItem('ieee-treasurer-logged-in-name')
  if (loggedInName && typeof loggedInName === 'string') {
    const member = COMMITTEE_MEMBERS.find(m => m.name && m.name === loggedInName)
    return {
      email: member?.email || null,
      name: loggedInName,
    }
  }
  
  return null
}

export async function getLoggedInName(): Promise<string | null> {
  const user = await getLoggedInUser()
  return user?.name || null
}

export async function isHarshAgarwal(): Promise<boolean> {
  const user = await getLoggedInUser()
  if (!user) return false
  
  // Check email (for Supabase Auth) - safely handle null/undefined
  if (user.email && typeof user.email === 'string') {
    return user.email.toLowerCase() === 'ha1487@srmist.edu.in'
  }
  
  // Check name (for localStorage-based login)
  if (user.name) {
    return user.name.toLowerCase() === 'harsh agarwal'
  }
  
  return false
}

export async function logout(): Promise<void> {
  if (typeof window === 'undefined') return
  
  // Logout from Supabase (if logged in via Supabase)
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (session) {
    await supabase.auth.signOut()
  }
  
  // Clear localStorage (for name-based login)
  localStorage.removeItem('ieee-treasurer-logged-in')
  localStorage.removeItem('ieee-treasurer-logged-in-name')
}
