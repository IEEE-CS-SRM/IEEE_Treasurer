'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

const EDIT_PASSWORD = 'ieee954'

// Hardcoded list of people who paid for lanyards
interface PaidMember {
  name: string
  raNumber: string
  position: string
  quantity?: number // Optional quantity (defaults to 1)
}

const PAID_MEMBERS: PaidMember[] = [
  // Core Members (8)
  { name: 'Keshav Gupta', raNumber: 'RA2311003010154', position: 'Chairperson' },
  { name: 'Ushnish Ghosal', raNumber: 'RA2311003010677', position: 'Vice - Chairperson' },
  { name: 'Iraa Jayakumar', raNumber: 'RA2311003010374', position: 'Secretary' },
  { name: 'Harsh Agarwal', raNumber: 'RA2311003012246', position: 'Treasurer', quantity: 4 },
  { name: 'Krishna Aggarwal', raNumber: 'RA2311003010688', position: 'Technical Head' },
  { name: 'Akshit Ohri', raNumber: 'RA2311003010138', position: 'Web Development Head' },
  { name: 'Shubham Bhandari', raNumber: 'RA2311003012063', position: 'Operations & Resources Head' },
  { name: 'Vani Jaiswal', raNumber: 'RA2311003012069', position: 'Social-Media Head' },
  { name: 'Aayushman Kathayat', raNumber: 'RA2311003011227', position: 'Event Management Head', quantity: 7 },
  { name: 'Saumya Singh', raNumber: 'RA2311026010194', position: 'Public Relations Head' },
  { name: 'Vanshika Sharma', raNumber: 'RA23110', position: 'Media & Outreach Head' },
  { name: 'Shloka Nangare', raNumber: 'N/A', position: 'N/A' },
  
  // Other Members (29)
  { name: 'Sarthak Mangalwedhekar', raNumber: 'RA2511033010095', position: 'Operations' },
  { name: 'Prithish Misra', raNumber: 'RA2511003011141', position: 'Web Dev' },
  { name: 'Prachi Gautam', raNumber: 'RA2532014010100', position: 'Technical' },
  { name: 'Vishesh Jhabak', raNumber: 'RA2411003010006', position: 'Sponsorship & Finance' },
  { name: 'Tanishi Agrawal', raNumber: 'RA2411003011895', position: 'Web Dev' },
  { name: 'Shreya', raNumber: 'RA2411031010017', position: 'Technical' },
  { name: 'Boda Om', raNumber: 'RA2411042010044', position: 'Technical' },
  { name: 'Aanya Agrawal', raNumber: 'RA2411028010005', position: 'Technical' },
  { name: 'Shambhavi Mishra', raNumber: 'RA2411003011211', position: 'Web Dev' },
  { name: 'Yatharth Gupta', raNumber: 'RA2411003011179', position: 'Web Dev' },
  { name: 'J D Nivedha', raNumber: 'RA2412703010009', position: 'Operations' },
  { name: 'Devangana Rameshan', raNumber: 'RA2411027010005', position: 'Technical' },
  { name: 'Samarth Periwal', raNumber: 'RA2411031010001', position: 'Public Relations' },
  { name: 'Priyanshi Singh', raNumber: 'RA2511003010330', position: 'Public Relations' },
  { name: 'R.Vedasree', raNumber: 'RA2411003010784', position: 'Technical' },
  { name: 'Seetharam H', raNumber: 'RA2411027010043', position: 'Sponsorship & Finance' },
  { name: 'MD NAYAJ MONDAL', raNumber: 'RA2411003011072', position: 'Web Dev' },
  { name: 'Rachana R', raNumber: 'RA2411003012486', position: 'Web Dev' },
  { name: 'Astha Singh', raNumber: 'RA2411026010753', position: 'Web Dev' },
  { name: 'Neev Agarwal', raNumber: 'RA2511003010963', position: 'Sponsorship & Finance' },
  { name: 'Premkumar Adesh Mali', raNumber: 'RA2411026011277', position: 'Technical' },
  { name: 'NIKITA DEB', raNumber: 'RA2511003011567', position: 'Web Dev' },
  { name: 'Sneh Prasad', raNumber: 'RA2411026011311', position: 'Technical' },
  { name: 'Ishant Singh', raNumber: 'RA2311003011117', position: 'Technical' },
  { name: 'Arya Sachin Phanase', raNumber: 'RA2411056010308', position: 'Operations' },
  { name: 'Roudra Ghosal', raNumber: 'RA2411003011004', position: 'Web Dev' },
  { name: 'Bhoomika Khoiya', raNumber: 'RA2411026011293', position: 'Technical' },
  { name: 'Purav Agarwal', raNumber: 'RA2411026011282', position: 'Technical' },
  { name: 'Dipesh Kumar Pirojiwala', raNumber: 'RA2411003011342', position: 'Technical' },
  { name: 'Altamash Tariq', raNumber: 'RA2511003010947', position: 'Technical' },
  { name: 'Shine Kaninwal', raNumber: 'RA2511003011809', position: 'Web Dev' },
  { name: 'Arti ManojKumar Akade', raNumber: 'N/A', position: 'Other' },
  { name: 'Sumant Dash', raNumber: 'N/A', position: 'N/A' },
  { name: 'Aditya Kumar', raNumber: 'RA2511003011606', position: 'Operations' },
]

// Group members
// Core members: specific positions OR explicitly added members with N/A
const CORE_MEMBERS = PAID_MEMBERS.filter(m => {
  const isCorePosition = ['Chairperson', 'Vice - Chairperson', 'Secretary', 'Treasurer', 'Technical Head', 'Web Development Head', 
   'Operations & Resources Head', 'Social-Media Head', 'Event Management Head', 'Public Relations Head', 'Media & Outreach Head'].includes(m.position)
  const isExplicitCore = m.name === 'Shloka Nangare' && m.position === 'N/A'
  return isCorePosition || isExplicitCore
})

const OTHER_MEMBERS = PAID_MEMBERS.filter(m => !CORE_MEMBERS.includes(m))

// Group other members by domain
const groupedOthers = OTHER_MEMBERS.reduce((acc, member) => {
  const domain = member.position
  if (!acc[domain]) acc[domain] = []
  acc[domain].push(member)
  return acc
}, {} as Record<string, typeof OTHER_MEMBERS>)

export default function LanyardTracker() {
  const [lanyardStatuses, setLanyardStatuses] = useState<Record<string, { received: number; total: number }>>({})
  const [isEditing, setIsEditing] = useState(false)
  const [password, setPassword] = useState('')
  const [showPasswordInput, setShowPasswordInput] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load lanyard statuses from Supabase
  useEffect(() => {
    loadLanyardStatuses()
  }, [])

  const updateLanyardCollection = async () => {
    try {
      const response = await fetch('/api/lanyard/update-collection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        console.error('Failed to update lanyard collection')
      }
    } catch (err) {
      console.error('Error updating lanyard collection:', err)
    }
  }

  const loadLanyardStatuses = async () => {
    try {
      setLoading(true)
      const supabase = createClient()
      const { data, error } = await supabase
        .from('lanyard_distribution')
        .select('name, received, total')

      if (error) {
        console.error('Error loading lanyard statuses:', error)
        // Check if it's a table not found error
        if (error.message?.includes('Could not find') || error.code === 'PGRST204' || error.code === '42P01') {
          console.warn('Lanyard distribution table not found. Please create it using the SQL script.')
          // Initialize with all 0 if table doesn't exist
          const initialStatuses: Record<string, { received: number; total: number }> = {}
          PAID_MEMBERS.forEach(member => {
            initialStatuses[member.name] = {
              received: 0,
              total: member.quantity || 1
            }
          })
          setLanyardStatuses(initialStatuses)
          setLoading(false)
          return
        }
        // For other errors, still initialize but show error
        const initialStatuses: Record<string, { received: number; total: number }> = {}
        PAID_MEMBERS.forEach(member => {
          initialStatuses[member.name] = {
            received: 0,
            total: member.quantity || 1
          }
        })
        setLanyardStatuses(initialStatuses)
        setLoading(false)
        setError('Error loading data. Please check your connection.')
        return
      }

      const statuses: Record<string, { received: number; total: number }> = {}
      PAID_MEMBERS.forEach(member => {
        const status = data?.find(s => s.name === member.name)
        const total = status?.total || member.quantity || 1
        statuses[member.name] = {
          received: status?.received || 0,
          total: total
        }
      })
      setLanyardStatuses(statuses)
      setLoading(false)
      
      // Update collection entry when data loads
      updateLanyardCollection()
    } catch (err) {
      console.error('Error loading lanyard statuses:', err)
      // Initialize with all 0 on error
      const initialStatuses: Record<string, { received: number; total: number }> = {}
      PAID_MEMBERS.forEach(member => {
        initialStatuses[member.name] = {
          received: 0,
          total: member.quantity || 1
        }
      })
      setLanyardStatuses(initialStatuses)
      setLoading(false)
    }
  }

  const handleUnlockEdit = () => {
    if (password === EDIT_PASSWORD) {
      setIsEditing(true)
      setShowPasswordInput(false)
      setPassword('')
      setError(null)
    } else {
      setError('Incorrect password')
      setPassword('')
    }
  }

  const updateLanyardReceived = async (name: string, increment: boolean) => {
    if (!isEditing) return

    setSaving(true)
    const current = lanyardStatuses[name] || { received: 0, total: 1 }
    const newReceived = increment 
      ? Math.min(current.received + 1, current.total)
      : Math.max(current.received - 1, 0)

    try {
      const supabase = createClient()
      
      // Check if record exists (don't use .single() as it errors on 0 rows)
      const { data: existing, error: checkError } = await supabase
        .from('lanyard_distribution')
        .select('id')
        .eq('name', name)
        .maybeSingle()

      let error
      if (existing && !checkError) {
        // Update existing record
        const { error: updateError } = await supabase
          .from('lanyard_distribution')
          .update({
            received: newReceived,
            total: current.total,
            updated_at: new Date().toISOString()
          })
          .eq('name', name)
        error = updateError
      } else {
        // Insert new record (either doesn't exist or check failed)
        const { error: insertError } = await supabase
          .from('lanyard_distribution')
          .insert({
            name,
            received: newReceived,
            total: current.total,
            updated_at: new Date().toISOString()
          })
        error = insertError
      }

      if (error) {
        console.error('Error updating lanyard status:', error)
        // Check if it's a table not found error
        if (error.message?.includes('Could not find') || error.code === 'PGRST204') {
          setError('Database table not found. Please run the SQL script in Supabase to create the lanyard_distribution table.')
        } else {
          setError('Failed to update status. Please try again.')
        }
        setSaving(false)
        return
      }

      // Update local state
      setLanyardStatuses(prev => ({
        ...prev,
        [name]: { received: newReceived, total: current.total }
      }))
      setError(null)

      // Update the collection entry dynamically
      await updateLanyardCollection()
    } catch (err) {
      console.error('Error updating lanyard status:', err)
      setError('Failed to update status. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const getReceivedCount = () => {
    return Object.values(lanyardStatuses).reduce((sum, status) => sum + (status.received || 0), 0)
  }

  const getTotalCount = () => {
    return Object.values(lanyardStatuses).reduce((sum, status) => sum + (status.total || 1), 0)
  }

  if (loading) {
    return (
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '40px',
        textAlign: 'center',
        color: 'var(--text-secondary)',
      }}>
        Loading lanyard distribution status...
      </div>
    )
  }

  return (
    <div>
      {/* Summary Card */}
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: 'clamp(16px, 4vw, 20px)',
        marginBottom: 'clamp(16px, 4vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(12px, 3vw, 16px)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 'clamp(12px, 3vw, 16px)',
        }}>
          <div style={{ flex: '1 1 auto', minWidth: '200px' }}>
            <h2 style={{
              fontSize: 'clamp(16px, 4vw, 18px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '4px',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}>
              Distribution Summary
            </h2>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: 'clamp(12px, 3vw, 14px)',
              wordBreak: 'break-word',
            }}>
              {getReceivedCount()} of {getTotalCount()} lanyards distributed
              {getTotalCount() > 0 && (
                <span style={{ marginLeft: '8px', color: 'var(--text-tertiary)' }}>
                  ({Math.round((getReceivedCount() / getTotalCount()) * 100)}%)
                </span>
              )}
            </p>
          </div>
          
          {!isEditing ? (
            <button
              onClick={() => setShowPasswordInput(true)}
              style={{
                padding: 'clamp(8px, 2vw, 10px) clamp(16px, 4vw, 20px)',
                background: 'var(--hover-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: 'clamp(12px, 3vw, 14px)',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-secondary)'
                e.currentTarget.style.borderColor = 'var(--border-hover)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--hover-bg)'
                e.currentTarget.style.borderColor = 'var(--border-color)'
              }}
            >
              🔓 Unlock Edit Access
            </button>
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}>
              <span style={{
                color: 'var(--text-secondary)',
                fontSize: 'clamp(12px, 3vw, 14px)',
              }}>
                ✏️ Edit Mode Active
              </span>
              <button
                onClick={() => {
                  setIsEditing(false)
                  setError(null)
                }}
                style={{
                  padding: 'clamp(6px, 2vw, 8px) clamp(12px, 3vw, 16px)',
                  background: 'transparent',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  color: 'var(--text-secondary)',
                  fontSize: 'clamp(11px, 2.5vw, 13px)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--hover-bg)'
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }}
              >
                Lock
              </button>
            </div>
          )}
        </div>

        {/* Password Input */}
        {showPasswordInput && (
          <div style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            flexWrap: 'wrap',
            width: '100%',
          }}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleUnlockEdit()
                }
              }}
              style={{
                flex: 1,
                minWidth: '120px',
                padding: 'clamp(8px, 2vw, 10px) clamp(10px, 2.5vw, 12px)',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
              }}
              autoFocus
            />
            <button
              onClick={handleUnlockEdit}
              style={{
                padding: 'clamp(8px, 2vw, 10px) clamp(16px, 4vw, 20px)',
                background: 'var(--accent-color)',
                border: 'none',
                borderRadius: '6px',
                color: 'white',
                fontSize: 'clamp(12px, 3vw, 14px)',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.9'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1'
              }}
            >
              Unlock
            </button>
            <button
              onClick={() => {
                setShowPasswordInput(false)
                setPassword('')
                setError(null)
              }}
              style={{
                padding: 'clamp(8px, 2vw, 10px) clamp(12px, 3vw, 16px)',
                background: 'transparent',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-secondary)',
                fontSize: 'clamp(12px, 3vw, 14px)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Cancel
            </button>
          </div>
        )}

        {error && (
          <div style={{
            padding: '12px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '6px',
            color: '#ef4444',
            fontSize: '14px',
          }}>
            {error}
          </div>
        )}

        {/* Progress Bar */}
        <div style={{
          width: '100%',
          height: '8px',
          background: 'var(--bg-primary)',
          borderRadius: '4px',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${(getReceivedCount() / getTotalCount()) * 100}%`,
            height: '100%',
            background: 'var(--accent-color)',
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>

      {/* Members List */}
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: 'clamp(16px, 4vw, 24px)',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        {/* Core Team */}
        <div style={{ marginBottom: 'clamp(24px, 6vw, 32px)' }}>
          <h3 style={{
            fontSize: 'clamp(14px, 3.5vw, 16px)',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: 'clamp(12px, 3vw, 16px)',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}>
            Core Team
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))',
            gap: 'clamp(8px, 2vw, 12px)',
          }}>
            {CORE_MEMBERS.map((member) => {
              const status = lanyardStatuses[member.name] || { received: 0, total: member.quantity || 1 }
              return (
                <MemberRow
                  key={member.name}
                  member={member}
                  received={status.received}
                  total={status.total}
                  isEditing={isEditing}
                  onIncrement={() => updateLanyardReceived(member.name, true)}
                  onDecrement={() => updateLanyardReceived(member.name, false)}
                  saving={saving}
                />
              )
            })}
          </div>
        </div>

        {/* Other Domains */}
        {Object.entries(groupedOthers).map(([domain, members]) => (
          <div key={domain} style={{ marginBottom: '32px' }}>
            <h3 style={{
              fontSize: 'clamp(14px, 3.5vw, 16px)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: 'clamp(12px, 3vw, 16px)',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              {domain} Domain
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))',
              gap: 'clamp(8px, 2vw, 12px)',
            }}>
              {members.map((member) => {
                const status = lanyardStatuses[member.name] || { received: 0, total: member.quantity || 1 }
                return (
                  <MemberRow
                    key={member.name}
                    member={member}
                    received={status.received}
                    total={status.total}
                    isEditing={isEditing}
                    onIncrement={() => updateLanyardReceived(member.name, true)}
                    onDecrement={() => updateLanyardReceived(member.name, false)}
                    saving={saving}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

interface MemberRowProps {
  member: PaidMember
  received: number
  total: number
  isEditing: boolean
  onIncrement: () => void
  onDecrement: () => void
  saving: boolean
}

function MemberRow({ member, received, total, isEditing, onIncrement, onDecrement, saving }: MemberRowProps) {
  const isComplete = received >= total
  const hasReceived = received > 0

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'clamp(10px, 2.5vw, 12px) clamp(12px, 3vw, 16px)',
        background: hasReceived ? 'rgba(0, 98, 155, 0.1)' : 'var(--bg-primary)',
        border: `1px solid ${hasReceived ? 'var(--accent-color)' : 'var(--border-color)'}`,
        borderRadius: '6px',
        transition: 'all 0.2s ease',
        opacity: saving ? 0.6 : 1,
        gap: 'clamp(8px, 2vw, 12px)',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 'clamp(13px, 3vw, 14px)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          marginBottom: '2px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          <span style={{ 
            color: member.name && member.name.toLowerCase().includes('harsh') ? '#7E5C09' : 'inherit' 
          }}>
            {member.name}
          </span>
        </div>
        <div style={{
          fontSize: 'clamp(11px, 2.5vw, 12px)',
          color: 'var(--text-secondary)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {member.position} • {member.raNumber}
        </div>
      </div>
      
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'clamp(6px, 1.5vw, 8px)',
        flexShrink: 0,
      }}>
        {isEditing ? (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDecrement()
              }}
              disabled={received <= 0 || saving}
              style={{
                width: 'clamp(24px, 6vw, 28px)',
                height: 'clamp(24px, 6vw, 28px)',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: received <= 0 ? 'var(--bg-primary)' : 'var(--hover-bg)',
                color: received <= 0 ? 'var(--text-tertiary)' : 'var(--text-primary)',
                fontSize: 'clamp(14px, 3.5vw, 16px)',
                fontWeight: 'bold',
                cursor: received <= 0 || saving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                opacity: received <= 0 ? 0.5 : 1,
                touchAction: 'manipulation',
              }}
              onMouseEnter={(e) => {
                if (received > 0 && !saving) {
                  e.currentTarget.style.background = 'var(--bg-secondary)'
                }
              }}
              onMouseLeave={(e) => {
                if (received > 0 && !saving) {
                  e.currentTarget.style.background = 'var(--hover-bg)'
                }
              }}
            >
              −
            </button>
            <div style={{
              minWidth: 'clamp(35px, 8vw, 40px)',
              textAlign: 'center',
              fontSize: 'clamp(12px, 3vw, 14px)',
              fontWeight: 600,
              color: isComplete ? 'var(--accent-color)' : 'var(--text-primary)',
            }}>
              {received}/{total}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onIncrement()
              }}
              disabled={received >= total || saving}
              style={{
                width: 'clamp(24px, 6vw, 28px)',
                height: 'clamp(24px, 6vw, 28px)',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: received >= total ? 'var(--bg-primary)' : 'var(--hover-bg)',
                color: received >= total ? 'var(--text-tertiary)' : 'var(--text-primary)',
                fontSize: 'clamp(14px, 3.5vw, 16px)',
                fontWeight: 'bold',
                cursor: received >= total || saving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
                opacity: received >= total ? 0.5 : 1,
                touchAction: 'manipulation',
              }}
              onMouseEnter={(e) => {
                if (received < total && !saving) {
                  e.currentTarget.style.background = 'var(--bg-secondary)'
                }
              }}
              onMouseLeave={(e) => {
                if (received < total && !saving) {
                  e.currentTarget.style.background = 'var(--hover-bg)'
                }
              }}
            >
              +
            </button>
          </>
        ) : (
          <div style={{
            minWidth: 'clamp(45px, 10vw, 50px)',
            textAlign: 'center',
            fontSize: 'clamp(12px, 3vw, 14px)',
            fontWeight: 600,
            color: isComplete ? 'var(--accent-color)' : 'var(--text-primary)',
          }}>
            {received}/{total}
          </div>
        )}
      </div>
    </div>
  )
}
