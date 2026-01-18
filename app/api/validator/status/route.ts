import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs/promises';
import * as path from 'path';

export async function GET() {
  try {
    const cookieFile = path.join(process.cwd(), 'ieee_cookie.txt');
    
    try {
      // Check if cookie file exists and get its stats
      const stats = await fs.stat(cookieFile);
      const cookieAge = Date.now() - stats.mtimeMs;
      const cookieAgeHours = cookieAge / (1000 * 60 * 60);
      
      // Read cookie to check if it's not empty
      const cookie = await fs.readFile(cookieFile, 'utf-8');
      const hasValidCookie = cookie.trim().length > 0;
      
      // Cookie is considered fresh if less than 5.5 hours old (before 6 hour expiration)
      const isFresh = cookieAgeHours < 5.5;
      const isExpired = cookieAgeHours > 6;
      
      // Calculate time until expiration
      const hoursUntilExpiry = isFresh ? (6 - cookieAgeHours) : 0;
      const minutesUntilExpiry = Math.floor((hoursUntilExpiry % 1) * 60);
      
      return NextResponse.json({
        online: hasValidCookie && isFresh,
        cookieAge: Math.floor(cookieAgeHours * 10) / 10, // Round to 1 decimal
        hoursUntilExpiry: Math.floor(hoursUntilExpiry),
        minutesUntilExpiry,
        status: hasValidCookie 
          ? (isFresh ? 'fresh' : isExpired ? 'expired' : 'expiring_soon')
          : 'no_cookie',
        lastUpdated: stats.mtime.toISOString(),
      });
    } catch (fileError: any) {
      if (fileError.code === 'ENOENT') {
        return NextResponse.json({
          online: false,
          status: 'no_cookie',
          cookieAge: null,
          hoursUntilExpiry: 0,
          minutesUntilExpiry: 0,
          lastUpdated: null,
        });
      }
      throw fileError;
    }
  } catch (error: any) {
    return NextResponse.json(
      {
        online: false,
        status: 'error',
        error: error.message,
      },
      { status: 500 }
    );
  }
}
