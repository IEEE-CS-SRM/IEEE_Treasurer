'use client'

import { useState, useRef, useEffect } from 'react'

interface SubmitExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const CameraIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
    <circle cx="12" cy="13" r="4"></circle>
  </svg>
)

const UploadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="17 8 12 3 7 8"></polyline>
    <line x1="12" y1="3" x2="12" y2="15"></line>
  </svg>
)

const FileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
)

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
)

export default function SubmitExpenseModal({ isOpen, onClose, onSuccess }: SubmitExpenseModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    paid_by: '',
  })
  const [billFile, setBillFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showCamera, setShowCamera] = useState(false)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Cleanup camera stream when component unmounts or camera closes
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [stream])

  // Start camera when showCamera is true
  useEffect(() => {
    if (showCamera && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(mediaStream => {
          setStream(mediaStream)
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream
          }
        })
        .catch(err => {
          console.error('Error accessing camera:', err)
          alert('Could not access camera. Please check permissions.')
          setShowCamera(false)
        })
    } else if (!showCamera && stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
  }, [showCamera])

  const handleCameraClick = () => {
    setShowCamera(true)
  }

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      if (context) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        context.drawImage(video, 0, 0)

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' })
            setBillFile(file)
            if (fileInputRef.current) {
              const dataTransfer = new DataTransfer()
              dataTransfer.items.add(file)
              fileInputRef.current.files = dataTransfer.files
            }
            setShowCamera(false)
            if (stream) {
              stream.getTracks().forEach(track => track.stop())
              setStream(null)
            }
          }
        }, 'image/jpeg', 0.9)
      }
    }
  }

  const handleCloseCamera = () => {
    setShowCamera(false)
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
  }

  if (!isOpen) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'application/pdf']
      if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image (JPEG, PNG, HEIC) or PDF file')
        return
      }
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB')
        return
      }
      setBillFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.amount || !formData.description || !formData.paid_by) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)

    try {
      let billUrl: string | null = null

      // Upload bill file if provided
      if (billFile) {
        const uploadFormData = new FormData()
        uploadFormData.append('file', billFile)

        const loggedInName = localStorage.getItem('ieee-treasurer-logged-in-name')
        
        const uploadResponse = await fetch('/api/expenses/upload-bill', {
          method: 'POST',
          headers: {
            ...(loggedInName ? { 'x-logged-in-name': loggedInName } : {}),
          },
          body: uploadFormData,
        })

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json()
          throw new Error(error.error || 'Failed to upload bill')
        }

        const uploadData = await uploadResponse.json()
        billUrl = uploadData.url
      }

      // Get logged in name for authentication
      const loggedInName = localStorage.getItem('ieee-treasurer-logged-in-name')

      // Create expense
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(loggedInName ? { 'x-logged-in-name': loggedInName } : {}),
        },
        body: JSON.stringify({
          amount: parseFloat(formData.amount),
          date: new Date().toISOString().split('T')[0], // Today's date
          description: formData.description,
          paid_by: formData.paid_by,
          category: 'misc',
          payment_mode: 'upi',
          bill_url: billUrl,
          status: 'pending',
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to submit expense')
      }

      // Reset form
      setFormData({ amount: '', description: '', paid_by: '' })
      setBillFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      alert(err.message || 'Error submitting expense')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        @keyframes modalFadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes modalPopIn {
          from {
            opacity: 0;
            transform: scale(0.8) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .modal-overlay {
          animation: modalFadeIn 0.2s ease-out;
        }
        .modal-content {
          animation: modalPopIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
      <div
        className="modal-overlay"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: isMobile ? '10px' : '20px',
        }}
        onClick={onClose}
      >
        <div
          className="modal-content"
          style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: isMobile ? '8px' : '12px',
            padding: isMobile ? '20px' : '32px',
            maxWidth: isMobile ? '100%' : '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            margin: isMobile ? '10px' : '0',
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}>
          <h2 style={{
            fontSize: isMobile ? '18px' : '20px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            fontFamily: "'Space Grotesk', system-ui, sans-serif",
            margin: 0,
          }}>
            Submit Expense
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '0',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: isMobile ? '16px' : '20px' }}>
            <label style={{
              display: 'block',
              fontSize: isMobile ? '13px' : '14px',
              fontWeight: 500,
              marginBottom: isMobile ? '6px' : '8px',
              color: 'var(--text-primary)',
            }}>
              Amount (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
              placeholder="0.00"
              style={{
                width: '100%',
                padding: '12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                boxSizing: 'border-box',
                WebkitAppearance: 'none',
                appearance: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 500,
              marginBottom: '8px',
              color: 'var(--text-primary)',
            }}>
              Description *
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              placeholder="What was this expense for?"
              style={{
                width: '100%',
                padding: '12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                boxSizing: 'border-box',
                WebkitAppearance: 'none',
                appearance: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 500,
              marginBottom: '8px',
              color: 'var(--text-primary)',
            }}>
              Paid By *
            </label>
            <input
              type="text"
              value={formData.paid_by}
              onChange={(e) => setFormData({ ...formData, paid_by: e.target.value })}
              required
              placeholder="Name of person who paid"
              style={{
                width: '100%',
                padding: '12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-primary)',
                fontSize: '16px', // Minimum 16px to prevent iOS auto-zoom
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
                boxSizing: 'border-box',
                WebkitAppearance: 'none',
                appearance: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: isMobile ? '20px' : '24px' }}>
            <label style={{
              display: 'block',
              fontSize: isMobile ? '13px' : '14px',
              fontWeight: 500,
              marginBottom: isMobile ? '6px' : '8px',
              color: 'var(--text-primary)',
            }}>
              Bill (Image/PDF)
            </label>
            <div style={{
              display: 'flex',
              gap: '8px',
              alignItems: 'stretch',
            }}>
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/heic,application/pdf"
                onChange={handleFileChange}
                style={{
                  position: 'absolute',
                  width: 0,
                  height: 0,
                  opacity: 0,
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              />
              
              {/* Custom file upload button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  flex: 1,
                  padding: isMobile ? '12px 14px' : '14px 16px',
                  background: billFile ? 'var(--bg-secondary)' : 'var(--bg-primary)',
                  border: `2px dashed ${billFile ? 'var(--border-color)' : 'var(--border-color)'}`,
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: isMobile ? '13px' : '14px',
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: isMobile ? '8px' : '10px',
                  transition: 'all 0.2s ease',
                  minHeight: isMobile ? '44px' : '48px',
                }}
                onMouseEnter={(e) => {
                  if (!billFile) {
                    e.currentTarget.style.background = 'var(--bg-secondary)'
                    e.currentTarget.style.borderColor = 'var(--text-primary)'
                    e.currentTarget.style.borderStyle = 'solid'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!billFile) {
                    e.currentTarget.style.background = 'var(--bg-primary)'
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                    e.currentTarget.style.borderStyle = 'dashed'
                  }
                }}
              >
                {billFile ? (
                  <>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#4ade80',
                      color: '#fff',
                    }}>
                      <CheckIcon />
                    </div>
                    <span style={{
                      flex: 1,
                      textAlign: 'left',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {billFile.name}
                    </span>
                    <FileIcon />
                  </>
                ) : (
                  <>
                    <UploadIcon />
                    <span>Choose file or take photo</span>
                  </>
                )}
              </button>
              
              {/* Camera button */}
              <button
                type="button"
                onClick={handleCameraClick}
                style={{
                  padding: isMobile ? '12px 14px' : '14px 16px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  minWidth: isMobile ? '48px' : '56px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--hover-bg)'
                  e.currentTarget.style.borderColor = 'var(--border-hover)'
                  e.currentTarget.style.transform = 'scale(1.02)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--bg-secondary)'
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                  e.currentTarget.style.transform = 'scale(1)'
                }}
                title="Take Photo"
              >
                <CameraIcon />
              </button>
            </div>
            {billFile && (
              <div style={{
                marginTop: '8px',
                padding: '8px 12px',
                background: 'rgba(74, 222, 128, 0.1)',
                border: '1px solid rgba(74, 222, 128, 0.3)',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#4ade80',
                  color: '#fff',
                }}>
                  <CheckIcon />
                </div>
                <span style={{
                  fontSize: '12px',
                  color: '#4ade80',
                  fontWeight: 500,
                }}>
                  File selected: {billFile.name} ({(billFile.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}
          </div>

          {/* Camera Modal */}
          {showCamera && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.9)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000,
                padding: '20px',
              }}
            >
              <div style={{
                width: '100%',
                maxWidth: '500px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '20px',
              }}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  style={{
                    width: '100%',
                    maxWidth: '100%',
                    height: 'auto',
                    borderRadius: '8px',
                    background: '#000',
                  }}
                />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  width: '100%',
                }}>
                  <button
                    type="button"
                    onClick={handleCloseCamera}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      background: 'transparent',
                      color: '#fff',
                      border: '2px solid #fff',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      background: '#fff',
                      color: '#000',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: "'Space Grotesk', system-ui, sans-serif",
                    }}
                  >
                    Capture Photo
                  </button>
                </div>
              </div>
            </div>
          )}

          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end',
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '12px 24px',
                background: 'transparent',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '12px 24px',
                background: 'var(--text-primary)',
                color: 'var(--bg-primary)',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                fontFamily: "'Space Grotesk', system-ui, sans-serif",
              }}
            >
              {loading ? 'Submitting...' : 'Submit Expense'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </>
  )
}
