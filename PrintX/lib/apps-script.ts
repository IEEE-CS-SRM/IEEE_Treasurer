type UploadBufferInput = {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  size: number;
};

type OrderData = {
  orderId?: string;
  total?: number;
  vpa?: string;
};

export async function uploadBuffersToDriveViaAppsScript(
  files: UploadBufferInput[],
  _orderData: OrderData
): Promise<Array<{ fileId: string }>> {
  // Placeholder: return fake Drive file IDs for server uploads
  return files.map((_, idx) => ({ fileId: `apps_script_placeholder_${Date.now()}_${idx}` }));
}

export async function uploadBatchToDriveViaAppsScript(
  files: Array<{ file: File }>,
  _orderData: Record<string, unknown>,
  _onProgress?: (p: { uploaded: number; total: number; chunk: number; totalChunks: number }) => void
): Promise<Array<{ fileId: string }>> {
  // Placeholder: simulate successful client-side uploads
  return files.map((_, idx) => ({ fileId: `apps_script_client_placeholder_${Date.now()}_${idx}` }));
}


