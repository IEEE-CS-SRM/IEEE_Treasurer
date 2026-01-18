'use client'

import { useEffect, useState } from 'react'
import { formatCurrency } from '@/lib/utils'

interface FinancialSummaryProps {
  orders: any[]
}

export default function FinancialSummary({ orders }: FinancialSummaryProps) {
  const [summary, setSummary] = useState({
    totalCollection: 0,
    totalCost: 0,
    clubTreasury: 0,
    coreTeamCollection: 0,
    membersCollection: 0,
    totalLanyards: 0,
  })

  useEffect(() => {
    if (!orders || orders.length === 0) {
      setSummary({
        totalCollection: 0,
        totalCost: 0,
        clubTreasury: 0,
        coreTeamCollection: 0,
        membersCollection: 0,
        totalLanyards: 0,
      })
      return
    }

    // Filter lanyard orders (if any exist)
    const lanyardOrders = orders.filter(o => o.item_name === 'IEEE Lanyard')
    
    // If no lanyard orders, return empty summary
    if (lanyardOrders.length === 0) {
      setSummary({
        totalCollection: 0,
        totalCost: 0,
        clubTreasury: 0,
        coreTeamCollection: 0,
        membersCollection: 0,
        totalLanyards: 0,
      })
      return
    }

    // Calculate totals
    const totalCollection = lanyardOrders.reduce(
      (sum, o) => sum + (Number(o.total_cost) || 0),
      0
    )

    // Total cost = ₹30 per lanyard × total quantity
    const totalLanyards = lanyardOrders.reduce(
      (sum, o) => sum + (Number(o.quantity) || 1),
      0
    )
    const totalCost = totalLanyards * 30 // ₹30 per lanyard

    // Core team vs members collection
    const coreTeamOrders = lanyardOrders.filter(o => o.is_core_team === true)
    const memberOrders = lanyardOrders.filter(o => !o.is_core_team)

    const coreTeamCollection = coreTeamOrders.reduce(
      (sum, o) => sum + (Number(o.total_cost) || 0),
      0
    )

    const membersCollection = memberOrders.reduce(
      (sum, o) => sum + (Number(o.total_cost) || 0),
      0
    )

    const clubTreasury = totalCollection - totalCost

    setSummary({
      totalCollection,
      totalCost,
      clubTreasury,
      coreTeamCollection,
      membersCollection,
      totalLanyards,
    })
  }, [orders])

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px',
    }}>
      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '20px',
      }}>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Total Collection
        </div>
        <div style={{
          fontSize: '24px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          {formatCurrency(summary.totalCollection)}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          marginTop: '4px',
        }}>
          {summary.totalLanyards > 0 ? `${orders.filter(o => o.item_name === 'IEEE Lanyard').length} payments` : 'No data'}
        </div>
      </div>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '20px',
      }}>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Total Cost
        </div>
        <div style={{
          fontSize: '24px',
          fontWeight: 600,
          color: '#f87171',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          {formatCurrency(summary.totalCost)}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          marginTop: '4px',
        }}>
          ₹30 × {summary.totalLanyards} lanyards
        </div>
      </div>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '20px',
        borderColor: summary.clubTreasury >= 0 ? '#4ade80' : '#f87171',
      }}>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Club Treasury
        </div>
        <div style={{
          fontSize: '24px',
          fontWeight: 600,
          color: summary.clubTreasury >= 0 ? '#4ade80' : '#f87171',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          {formatCurrency(summary.clubTreasury)}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          marginTop: '4px',
        }}>
          Collection - Cost
        </div>
      </div>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '20px',
      }}>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Core Team
        </div>
        <div style={{
          fontSize: '20px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          {formatCurrency(summary.coreTeamCollection)}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          marginTop: '4px',
        }}>
          {summary.coreTeamCollection > 0 ? `${orders.filter(o => o.item_name === 'IEEE Lanyard' && o.is_core_team).length} members` : '-'}
        </div>
      </div>

      <div style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '20px',
      }}>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: '8px',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Members
        </div>
        <div style={{
          fontSize: '20px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          {formatCurrency(summary.membersCollection)}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-tertiary)',
          marginTop: '4px',
        }}>
          {summary.membersCollection > 0 ? `${orders.filter(o => o.item_name === 'IEEE Lanyard' && !o.is_core_team).length} members` : '-'}
        </div>
      </div>
    </div>
  )
}
