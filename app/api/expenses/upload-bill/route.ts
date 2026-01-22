import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function POST(request: NextRequest) {
  try {
    // Check authentication - allow any logged-in user
    const loggedInName = request.headers.get('x-logged-in-name')
    
    if (!loggedInName) {
      // Try to check Supabase session
      const { createClient } = await import('@/lib/supabase/server')
      const serverSupabase = await createClient()
      const { data: { session } } = await serverSupabase.auth.getSession()
      
      if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 10MB' }, { status: 400 })
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Determine file extension from MIME type or filename
    let fileExt = 'jpg' // default
    if (file.type) {
      if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
        fileExt = 'jpg'
      } else if (file.type === 'image/png') {
        fileExt = 'png'
      } else if (file.type === 'image/heic') {
        fileExt = 'heic'
      } else if (file.type === 'application/pdf') {
        fileExt = 'pdf'
      }
    }
    
    // Fallback to filename extension if type is not set
    if (fileExt === 'jpg' && file.name && file.name.includes('.')) {
      const nameExt = file.name.split('.').pop()?.toLowerCase()
      if (nameExt && ['jpg', 'jpeg', 'png', 'heic', 'pdf'].includes(nameExt)) {
        fileExt = nameExt === 'jpeg' ? 'jpg' : nameExt
      }
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'application/pdf']
    if (file.type && !validTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Please upload JPEG, PNG, HEIC, or PDF' }, { status: 400 })
    }

    // Generate unique filename
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
    
    // Store in public/bills directory on VPS
    const billsDir = join(process.cwd(), 'public', 'bills')
    
    // Ensure directory exists
    if (!existsSync(billsDir)) {
      await mkdir(billsDir, { recursive: true })
    }

    const filePath = join(billsDir, fileName)

    // Write file to VPS filesystem
    await writeFile(filePath, buffer)

    // Verify file was written
    if (!existsSync(filePath)) {
      console.error('File was not written successfully:', filePath)
      return NextResponse.json({ error: 'Failed to save file' }, { status: 500 })
    }

    // Generate public URL (relative to public directory)
    // Next.js serves files from public/ directory at root level
    const publicUrl = `/bills/${fileName}`

    console.log('File uploaded successfully:', {
      fileName,
      filePath,
      publicUrl,
      fileSize: buffer.length,
      fileType: file.type
    })

    return NextResponse.json({ 
      url: publicUrl,
      path: `bills/${fileName}`
    }, { status: 200 })
  } catch (error: any) {
    console.error('Upload API error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
