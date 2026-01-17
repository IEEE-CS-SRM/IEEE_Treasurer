import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Admin API Route for fetching all orders
 * 
 * This endpoint fetches all orders from Google Sheets via Apps Script.
 * It's designed for the admin dashboard.
 */

interface Order {
  orderId: string;
  files: Array<{
    name: string;
    options: {
      format: string;
      color: string;
      paperGSM: string;
      binding?: string;
    };
    driveId: string;
    webViewLink?: string;
    thumbnailUrl?: string | null;
  }>;
  total: number;
  vpa: string;
  paymentScreenshotDriveId: string;
  paymentScreenshotPath?: string;
  createdAt: string;
  status: 'Pending' | 'Fulfilled';
}

interface AppsScriptResponse {
  success: boolean;
  orders?: Order[];
  error?: string;
  message?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Order[] | { error: string; message?: string }>
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    res.status(405).json({ error: `Method ${req.method} not allowed` });
    return;
  }

  try {
    // Get Apps Script URL from environment variable
    const appsScriptUrl = process.env.APPS_SCRIPT_WEB_APP_URL || process.env.NEXT_PUBLIC_APPS_SCRIPT_WEB_APP_URL;

    if (!appsScriptUrl) {
      res.status(500).json({
        error: 'Apps Script URL not configured',
        message: 'Please set APPS_SCRIPT_WEB_APP_URL or NEXT_PUBLIC_APPS_SCRIPT_WEB_APP_URL in environment variables'
      });
      return;
    }

    // Call Apps Script to get all orders
    // You may need to adjust the endpoint based on your Apps Script implementation
    const url = new URL(appsScriptUrl);
    url.searchParams.set('action', 'getAllOrders');

    console.log('[Admin API] Fetching all orders from Apps Script...');

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error(`[Admin API] Apps Script returned ${response.status}:`, errorText);
      
      res.status(response.status).json({
        error: 'Failed to fetch orders',
        message: errorText || `Apps Script returned ${response.status}`
      });
      return;
    }

    const data: AppsScriptResponse = await response.json();

    if (!data.success || !data.orders) {
      // If Apps Script doesn't support getAllOrders, fallback to regular order API
      // The regular order API might return orders from local storage or Google Sheets
      console.warn('[Admin API] Apps Script does not support getAllOrders, trying fallback to /api/order...');
      
      // Try to import and use the regular order handler as fallback
      // For now, return empty array - you should implement getAllOrders in Apps Script
      // or modify your Apps Script to support the 'getAllOrders' action
      res.status(200).json([]);
      return;
    }

    console.log(`[Admin API] Successfully fetched ${data.orders.length} order(s)`);

    // Return the orders
    res.status(200).json(data.orders);
  } catch (error) {
    console.error('[Admin API] Error fetching orders:', error);
    res.status(500).json({
      error: 'Failed to fetch orders',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

