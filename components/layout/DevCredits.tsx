'use client'

import ThemeToggle from './ThemeToggle'

export default function DevCredits() {
  return (
    <div style={{ 
      display: 'flex',
      alignItems: 'center',
      gap: '6px', 
      marginLeft: 'auto',
      flexShrink: 0,
    }}>
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'flex-end', 
        gap: '2px',
        fontSize: '9px',
        lineHeight: '1',
      }}>
        <span style={{ 
          fontSize: '9px', 
          color: 'var(--text-secondary)', 
          fontWeight: 700, 
          textTransform: 'uppercase', 
          letterSpacing: '0.08em',
          whiteSpace: 'nowrap',
          lineHeight: '1',
        }}>BY STARK</span>
        <span style={{ 
          fontSize: '9px', 
          color: 'var(--text-secondary)', 
          fontWeight: 700, 
          textTransform: 'uppercase', 
          letterSpacing: '0.08em',
          whiteSpace: 'nowrap',
          lineHeight: '1',
        }}>Harsh</span>
      </div>
      <a
        href="https://github.com/StarkAg"
        target="_blank" 
        rel="noopener noreferrer"
        style={{ 
          width: '32px',
          height: '32px',
          padding: '6px', 
          borderRadius: '6px', 
          border: '1px solid var(--border-color)', 
          background: 'transparent', 
          color: 'var(--text-tertiary)', 
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'pointer',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)';
          e.currentTarget.style.background = 'var(--hover-bg)';
          e.currentTarget.style.color = 'var(--text-primary)';
          e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
          e.currentTarget.style.boxShadow = '0 4px 12px var(--shadow-color)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-color)';
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--text-tertiary)';
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        title="GitHub"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
        </svg>
      </a>
      <a 
        href="https://in.linkedin.com/in/harshxagarwal" 
        target="_blank" 
        rel="noopener noreferrer"
        style={{ 
          width: '32px',
          height: '32px',
          padding: '6px', 
          borderRadius: '6px', 
          border: '1px solid var(--border-color)', 
          background: 'transparent', 
          color: 'var(--text-tertiary)', 
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'pointer',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)';
          e.currentTarget.style.background = 'var(--hover-bg)';
          e.currentTarget.style.color = 'var(--text-primary)';
          e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
          e.currentTarget.style.boxShadow = '0 4px 12px var(--shadow-color)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-color)';
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--text-tertiary)';
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        title="LinkedIn"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
          <rect x="2" y="9" width="4" height="12"></rect>
          <circle cx="4" cy="4" r="2"></circle>
        </svg>
      </a>
      <ThemeToggle />
    </div>
  )
}
