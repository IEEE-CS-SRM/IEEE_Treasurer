import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'IEEE_USERNAME and IEEE_PASSWORD are required' },
        { status: 400 }
      );
    }

    // Dynamically import to avoid build-time issues
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const fs = await import('fs/promises');
    const path = await import('path');
    
    const execAsync = promisify(exec);
    const cookieFile = path.join(process.cwd(), 'IEEE_Membership_Validater', 'ieee_cookie.txt');
    const loginScript = path.join(process.cwd(), 'scripts', 'ieee_login.py');

    // Set environment variables for the Python script
    const env = {
      ...process.env,
      IEEE_USERNAME: username,
      IEEE_PASSWORD: password,
    };

    // Run the Python cookie refresh script
    const pythonPath = process.env.PYTHON_PATH || 'python3';
    const command = `${pythonPath} "${loginScript}"`;

    console.log('Refreshing IEEE cookie...');
    const { stdout, stderr } = await execAsync(command, {
      env,
      timeout: 300000, // 5 minute timeout
      cwd: path.join(process.cwd(), 'scripts'),
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    if (stderr && !stderr.includes('✓')) {
      console.error('Cookie refresh stderr:', stderr);
    }

    // Read the refreshed cookie from file
    try {
      const cookie = await fs.readFile(cookieFile, 'utf-8');
      const trimmedCookie = cookie.trim();

      if (!trimmedCookie) {
        throw new Error('Cookie file is empty');
      }

      console.log('Cookie refreshed successfully');
      return NextResponse.json({
        success: true,
        cookie: trimmedCookie,
        message: 'Cookie refreshed successfully',
      });
    } catch (fileError: any) {
      console.error('Error reading cookie file:', fileError);
      return NextResponse.json(
        {
          error: 'Cookie refresh completed but failed to read cookie file',
          details: fileError.message,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Cookie refresh error:', error);
    
    if (error.code === 'ETIMEDOUT' || error.signal === 'SIGTERM') {
      return NextResponse.json(
        { error: 'Cookie refresh timed out. Please try again.' },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to refresh cookie',
        details: error.message || 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Dynamically import to avoid build-time issues
    const fs = await import('fs/promises');
    const path = await import('path');
    const cookieFile = path.join(process.cwd(), 'IEEE_Membership_Validater', 'ieee_cookie.txt');
    
    // Read current cookie from file
    const cookie = await fs.readFile(cookieFile, 'utf-8');
    const trimmedCookie = cookie.trim();

    if (!trimmedCookie) {
      return NextResponse.json(
        { error: 'Cookie file is empty or not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      cookie: trimmedCookie,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        error: 'Failed to read cookie',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
