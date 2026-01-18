'use client'

interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  category: string
}

const links: LinkItem[] = [
  {
    id: '1',
    title: 'All IEEE Links - Updated Live',
    url: 'https://docs.google.com/document/d/1z6SEAJaOig3UJv4oAEyZLOMWeFZABHMbIbGcwJg8ciY/edit?usp=sharing',
    description: 'Comprehensive list of all IEEE links and resources',
    category: 'Resources',
  },
  {
    id: '2',
    title: 'IEEE Computer Society SRM',
    url: 'https://ieeecssrm.in',
    description: 'Official IEEE CS SRM website',
    category: 'Official',
  },
  {
    id: '3',
    title: 'IEEE Membership Portal',
    url: 'https://www.ieee.org/membership',
    description: 'IEEE membership management portal',
    category: 'Membership',
  },
  {
    id: '4',
    title: 'IEEE Xplore Digital Library',
    url: 'https://ieeexplore.ieee.org',
    description: 'Access to IEEE publications and research papers',
    category: 'Resources',
  },
]

export default function ImportantLinks() {
  const categories = Array.from(new Set(links.map(link => link.category)))

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'resources':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
        )
      case 'official':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        )
      case 'membership':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        )
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
          </svg>
        )
    }
  }

  return (
    <div style={{ color: 'var(--text-primary)' }}>
      <div style={{
        marginBottom: '30px',
      }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 600,
          marginBottom: '8px',
          color: 'var(--text-primary)',
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
        }}>
          Important Links
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '14px',
        }}>
          Quick access to essential IEEE resources and portals
        </p>
      </div>

      {categories.map((category) => {
        const categoryLinks = links.filter(link => link.category === category)
        return (
          <div
            key={category}
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '24px',
              marginBottom: '24px',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '20px',
            }}>
              <div style={{
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
              }}>
                {getCategoryIcon(category)}
              </div>
              <h2 style={{
                fontSize: '18px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}>
                {category}
              </h2>
            </div>

            <div style={{
              display: 'grid',
              gap: '12px',
            }}>
              {categoryLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'block',
                    padding: '16px',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--bg-secondary)'
                    e.currentTarget.style.borderColor = 'var(--text-primary)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--bg-primary)'
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                  }}>
                    <div style={{
                      marginTop: '2px',
                      color: 'var(--text-secondary)',
                      flexShrink: 0,
                    }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                      </svg>
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        marginBottom: '4px',
                        fontFamily: "'Space Grotesk', system-ui, sans-serif",
                      }}>
                        {link.title}
                      </h3>
                      {link.description && (
                        <p style={{
                          fontSize: '14px',
                          color: 'var(--text-secondary)',
                          marginBottom: '6px',
                        }}>
                          {link.description}
                        </p>
                      )}
                      <p style={{
                        fontSize: '12px',
                        color: 'var(--text-tertiary)',
                        fontFamily: 'monospace',
                        wordBreak: 'break-all',
                      }}>
                        {link.url}
                      </p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
