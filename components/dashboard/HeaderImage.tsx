'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

export default function HeaderImage() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    // Function to update theme
    const updateTheme = () => {
      const currentTheme = (document.documentElement.getAttribute('data-theme') || 'dark') as 'dark' | 'light'
      setTheme(currentTheme)
    }
    
    // Get initial theme
    updateTheme()
    
    // Listen for theme changes
    const observer = new MutationObserver(updateTheme)
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })
    
    // Poll for theme changes (fallback)
    const interval = setInterval(updateTheme, 100)
    
    return () => {
      observer.disconnect()
      clearInterval(interval)
    }
  }, [])

  return (
    <div style={{ 
      position: 'absolute',
      top: 0,
      right: 0,
      paddingRight: '20px',
      zIndex: 1,
    }}>
      <Image
        src="/18943d8f53eaac950f6eb00e1a49ac55-removebg-preview.png"
        alt="Header decoration"
        width={45}
        height={34}
        style={{
          objectFit: 'contain',
          opacity: 0.8,
          filter: theme === 'dark' ? 'invert(1)' : 'none',
        }}
      />
    </div>
  )
}
