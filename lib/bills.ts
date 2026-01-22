/**
 * Maps expense amounts to bill file paths based on filenames
 * Logic: If 1 image exists, use image. If 2+ images exist, use PDF.
 * File names contain amounts, so we match by exact amount
 */
export function getBillUrl(amount: number): string | null {
  // Amount-based matching - filenames contain amounts
  // For amounts with single images, use the image directly
  // For amounts with multiple images, use PDF (created from combining images)
  const amountMap: { [key: number]: string } = {
    // Single images - use image directly
    72: 'bills/Print A4 72.jpeg',
    100: 'bills/100.jpeg',
    240: 'bills/Certificates 240.jpeg',
    395: 'bills/Uber Reciept 395.pdf', // Already PDF
    400: 'bills/Uber Reciepts 400.pdf', // Already PDF
    960: 'bills/Posters 960.jpeg',
    1310: 'bills/IEEE Lanyards 1310.jpeg',
    5600: 'bills/Certificate Frames 5600.jpeg',
    1650: 'bills/WebSite Domain 1650.pdf', // Already PDF
    1916: 'bills/WebSite Hosting 1916.pdf', // Already PDF
    2263: 'bills/Mics/3 bills total 2263.pdf', // Already PDF
    
    // Single images converted from HEIC - use JPEG
    90: 'bills/Bill 90.jpeg', // Converted from 90.heic (single image)
    200: 'bills/Bill 200.jpeg', // Converted from 200.heic (single image)
    500: 'bills/Bill 500.jpeg', // Converted from 500.heic (single image)
    
    // Multiple images - use PDF (created from combining images)
    900: 'bills/Inauguration Momentos 900.pdf', // PDF (has 2 images: 900.jpeg and 900 2.jpeg)
    2925: 'bills/Lanyards 2925.pdf', // PDF (created from 2 WhatsApp images)
  }

  // Exact amount match
  if (amountMap[amount]) {
    return `/${amountMap[amount]}`
  }

  return null
}
