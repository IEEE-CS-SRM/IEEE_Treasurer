import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

// Increase timeout for this route (max 300 seconds for Vercel Pro, adjust for self-hosted)
export const maxDuration = 300; // 5 minutes
export const dynamic = 'force-dynamic';

interface ValidationResult {
  ieee_number: string;
  name_initials: string | null;
  membership_status: string | null;
  member_grade: string | null;
  standards_association_member: string | null;
  society_memberships: string | null;
  error: string | null;
}

class IEEEMembershipValidator {
  private baseUrl: string;
  private cookie: string;
  public delay: number;

  constructor(cookie: string, delay: number = 1) {
    this.baseUrl = 'https://services24.ieee.org/membership-validator.html';
    this.cookie = cookie;
    this.delay = delay;
  }

  private checkSessionExpiry($: cheerio.CheerioAPI): boolean {
    const html = $.html();
    return !html.includes('Membership validation status');
  }

  private extractFieldValue($: cheerio.CheerioAPI, labelText: string): string | null {
    let foundElem: any = null;
    
    $('strong').each((_, elem) => {
      const $elem = $(elem);
      const text = $elem.text();
      if (text && text.includes(labelText)) {
        foundElem = elem;
        return false;
      }
    });
    
    if (!foundElem) return null;
    
    const labelElement = $(foundElem);
    if (labelElement.length === 0) return null;

    let parent = labelElement;
    if (!labelElement.is('strong')) {
      parent = labelElement.parent();
    }
    if (parent.length === 0) return null;

    const nextSibling = parent.next();
    if (nextSibling.length > 0) {
      if (nextSibling.is('span')) {
        let value = nextSibling.text().trim();
        
        if (labelText === 'First and last name initials') {
          const spans: string[] = [value];
          let current = nextSibling;
          let nextSpan = current.next();
          while (nextSpan.length > 0 && nextSpan.is('span')) {
            const spanText = nextSpan.text().trim();
            if (spanText) spans.push(spanText);
            current = nextSpan;
            nextSpan = current.next();
          }
          if (spans.length > 1) {
            return spans.join('. ') + '.';
          }
          if (spans.length === 1 && value) {
            return value + '.';
          }
        }
        
        if (value) return value;
      } else {
        const value = nextSibling.text().trim();
        if (value && !value.includes(labelText)) return value;
      }
    }

    const fullText = parent.text();
    const colonIndex = fullText.indexOf(':');
    if (colonIndex !== -1) {
      const value = fullText.substring(colonIndex + 1).trim();
      if (value) return value;
    }

    let sibling = parent.next();
    while (sibling.length > 0) {
      const text = sibling.text().trim();
      if (text && !text.includes(labelText) && text.length > 0) {
        return text;
      }
      sibling = sibling.next();
    }

    return null;
  }

  private extractNameInitials($: cheerio.CheerioAPI): string | null {
    return this.extractFieldValue($, 'First and last name initials');
  }

  private extractMembershipStatus($: cheerio.CheerioAPI): string | null {
    return this.extractFieldValue($, 'Membership status');
  }

  private extractMemberGrade($: cheerio.CheerioAPI): string | null {
    return this.extractFieldValue($, 'IEEE member grade');
  }

  private extractStandardsAssociation($: cheerio.CheerioAPI): string | null {
    return this.extractFieldValue($, 'Standards Association Member');
  }

  private extractSocietyMemberships($: cheerio.CheerioAPI): string | null {
    let foundElem: any = null;
    $('strong').each((_, elem) => {
      const $elem = $(elem);
      const text = $elem.text();
      if (text && text.includes('Society membership')) {
        foundElem = elem;
        return false;
      }
    });
    
    if (!foundElem) return null;

    const labelElement = $(foundElem);
    const parent = labelElement.parent();
    if (parent.length === 0) return null;

    const societies: string[] = [];

    const listElem = parent.next('ul, ol');
    if (listElem.length > 0) {
      listElem.find('li').each((_, li) => {
        const text = $(li).text().trim();
        if (text && text.includes('IEEE')) {
          societies.push(text);
        }
      });
      if (societies.length > 0) {
        return societies.join(', ');
      }
    }

    parent.nextAll('ul, ol').first().find('li').each((_, li) => {
      const text = $(li).text().trim();
      if (text && text.includes('IEEE')) {
        if (!societies.includes(text)) {
          societies.push(text);
        }
      }
    });

    parent.nextAll('div, span, p, ul, ol').each((_, elem) => {
      const $elem = $(elem);
      if ($elem.is('ul, ol')) {
        $elem.find('li').each((_, li) => {
          const text = $(li).text().trim();
          if (text && text.includes('IEEE') && !societies.includes(text)) {
            societies.push(text);
          }
        });
      } else {
        const text = $elem.text().trim();
        if (text && text.includes('IEEE') && text.includes('Society') && !societies.includes(text)) {
          societies.push(text);
        }
      }
    });

    let current = parent.next();
    while (current.length > 0) {
      if (current.is('ul, ol')) {
        current.find('li').each((_, li) => {
          const text = $(li).text().trim();
          if (text && text.includes('IEEE') && text.includes('Society') && text.includes('Membership')) {
            if (!societies.includes(text)) {
              societies.push(text);
            }
          }
        });
      }
      current = current.next();
    }

    return societies.length > 0 ? societies.join(', ') : null;
  }

  async validateMember(memberNumber: string): Promise<ValidationResult> {
    const formData = new URLSearchParams();
    formData.append('customerId', memberNumber.trim());

    try {
      const response = await axios.post(this.baseUrl, formData.toString(), {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          Referer: 'https://services24.ieee.org/membership-validator.html',
          Origin: 'https://services24.ieee.org',
          Cookie: `PA.Global_Websession=${this.cookie}`,
        },
        timeout: 60000, // Increased to 60 seconds per request
      });

      const $ = cheerio.load(response.data);

      if (this.checkSessionExpiry($)) {
        return {
          ieee_number: memberNumber,
          name_initials: null,
          membership_status: null,
          member_grade: null,
          standards_association_member: null,
          society_memberships: null,
          error: 'Session expired: Membership validation status section not found',
        };
      }

      return {
        ieee_number: memberNumber,
        name_initials: this.extractNameInitials($),
        membership_status: this.extractMembershipStatus($),
        member_grade: this.extractMemberGrade($),
        standards_association_member: this.extractStandardsAssociation($),
        society_memberships: this.extractSocietyMemberships($),
        error: null,
      };
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        return {
          ieee_number: memberNumber,
          name_initials: null,
          membership_status: null,
          member_grade: null,
          standards_association_member: null,
          society_memberships: null,
          error: '404 Not Found - API endpoint not available',
        };
      }
      
      if (error.response && error.response.status === 401) {
        return {
          ieee_number: memberNumber,
          name_initials: null,
          membership_status: null,
          member_grade: null,
          standards_association_member: null,
          society_memberships: null,
          error: 'Session expired: 401 Unauthorized - Cookie is invalid or expired',
        };
      }
      
      if (error.response && error.response.status === 403) {
        return {
          ieee_number: memberNumber,
          name_initials: null,
          membership_status: null,
          member_grade: null,
          standards_association_member: null,
          society_memberships: null,
          error: 'Access denied: 403 Forbidden - Cookie may be invalid',
        };
      }
      
      return {
        ieee_number: memberNumber,
        name_initials: null,
        membership_status: null,
        member_grade: null,
        standards_association_member: null,
        society_memberships: null,
        error: `Error: ${error.message || 'Unknown error'}`,
      };
    }
  }

  async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

async function refreshCookieIfNeeded(): Promise<string | null> {
  try {
    const username = process.env.IEEE_USERNAME;
    const password = process.env.IEEE_PASSWORD;

    if (!username || !password) {
      console.log('IEEE credentials not found in environment variables');
      return null;
    }

    // Import refresh cookie function directly to avoid fetch loop
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const { readFile } = await import('fs/promises');
    const { join } = await import('path');
    
    const execAsync = promisify(exec);
    const cookieFile = join(process.cwd(), 'ieee_cookie.txt');
    const loginScript = join(process.cwd(), 'scripts', 'ieee_login.py');
    
    const pythonPath = process.env.PYTHON_PATH || 'python3';
    const command = `${pythonPath} "${loginScript}"`;
    
    const env = {
      ...process.env,
      IEEE_USERNAME: username,
      IEEE_PASSWORD: password,
    };

    await execAsync(command, {
      env,
      timeout: 300000,
      cwd: join(process.cwd(), 'scripts'),
      maxBuffer: 10 * 1024 * 1024,
    });

    const cookie = await readFile(cookieFile, 'utf-8');
    console.log('Cookie auto-refreshed successfully');
    return cookie.trim();
  } catch (error) {
    console.error('Failed to auto-refresh cookie:', error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { cookie, membershipIds, batchStart = 0, batchSize = 50, requestDelay = 0 } = body;

    // If no cookie provided, try to get from file or refresh
    if (!cookie) {
      try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const cookieFile = path.join(process.cwd(), 'ieee_cookie.txt');
        cookie = await fs.readFile(cookieFile, 'utf-8');
        cookie = cookie.trim();
      } catch (fileError) {
        // Try to refresh cookie automatically
        const refreshedCookie = await refreshCookieIfNeeded();
        if (refreshedCookie) {
          cookie = refreshedCookie;
        } else {
          return NextResponse.json({ 
            error: 'Cookie is required and could not be auto-refreshed. Please provide a cookie or set IEEE_USERNAME and IEEE_PASSWORD environment variables.' 
          }, { status: 400 });
        }
      }
    }

    if (!membershipIds || !Array.isArray(membershipIds) || membershipIds.length === 0) {
      return NextResponse.json({ error: 'Membership IDs are required' }, { status: 400 });
    }

    const delay = Math.max(0, Math.min(5000, parseInt(String(requestDelay)) || 0));
    const actualBatchSize = Math.max(1, Math.min(50, parseInt(String(batchSize)) || 10));

    const validator = new IEEEMembershipValidator(cookie, delay);
    const results: ValidationResult[] = [];

    const startIdx = batchStart;
    const endIdx = Math.min(startIdx + actualBatchSize, membershipIds.length);
    const batch = membershipIds.slice(startIdx, endIdx);

    // Process requests with a small delay between each to avoid overwhelming the service
    // This helps prevent timeouts and rate limiting
    const batchResults: ValidationResult[] = [];
    for (let i = 0; i < batch.length; i++) {
      const memberId = batch[i];
      try {
        const result = await validator.validateMember(memberId);
        batchResults.push(result);
        
        // Add delay between requests (except for the last one)
        if (i < batch.length - 1 && delay > 0) {
          await validator.sleep(delay);
        }
      } catch (error: any) {
        batchResults.push({
          ieee_number: memberId,
          name_initials: null,
          membership_status: null,
          member_grade: null,
          standards_association_member: null,
          society_memberships: null,
          error: `Error: ${error.message || 'Unknown error'}`,
        });
      }
    }
    
    // Check for session expiry errors
    const hasSessionError = batchResults.some(
      (result) =>
        result.error &&
        (result.error.includes('Session expired') ||
          result.error.includes('401') ||
          result.error.includes('403') ||
          result.error.includes('Unauthorized') ||
          result.error.includes('Forbidden'))
    );

    // If session expired, try to auto-refresh cookie and retry once
    if (hasSessionError) {
      console.log('Session expired detected, attempting auto-refresh...');
      const refreshedCookie = await refreshCookieIfNeeded();
      
      if (refreshedCookie) {
        console.log('Retrying with refreshed cookie...');
        const retryValidator = new IEEEMembershipValidator(refreshedCookie, delay);
        const retryResults: ValidationResult[] = [];
        for (let i = 0; i < batch.length; i++) {
          const memberId = batch[i];
          try {
            const result = await retryValidator.validateMember(memberId);
            retryResults.push(result);
            
            // Add delay between requests (except for the last one)
            if (i < batch.length - 1 && delay > 0) {
              await retryValidator.sleep(delay);
            }
          } catch (error: any) {
            retryResults.push({
              ieee_number: memberId,
              name_initials: null,
              membership_status: null,
              member_grade: null,
              standards_association_member: null,
              society_memberships: null,
              error: `Error: ${error.message || 'Unknown error'}`,
            });
          }
        }
        results.push(...retryResults);
      } else {
        // If refresh failed, return original results with error
        results.push(...batchResults);
      }
    } else {
      results.push(...batchResults);
    }

    return NextResponse.json({ 
      results,
      batchStart: startIdx,
      batchEnd: endIdx,
      total: membershipIds.length,
      hasMore: endIdx < membershipIds.length,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
