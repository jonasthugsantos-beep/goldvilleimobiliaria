import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';

const FALLBACK_BLOB_TOKEN = 'vercel_blob_rw_SgNAy9Ymf4TxrU5m_TXI7k0fHzE00wAz7xjK6fPvBZRQtG9';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as HandleUploadBody;
    const token = process.env.BLOB_READ_WRITE_TOKEN || FALLBACK_BLOB_TOKEN;

    const jsonResponse = await handleUpload({
      body,
      request: req,
      token,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'image/*',
          'video/*',
          'application/*',
          'text/*',
        ],
        maximumSizeInBytes: 500 * 1024 * 1024, // 500MB for videos, high-res photos & PDFs
        addRandomSuffix: true,
      }),
    });

    return res.status(200).json(jsonResponse);
  } catch (error: any) {
    console.error('Vercel Blob handleUpload error:', error);
    return res.status(400).json({ error: error?.message || 'Erro ao gerar token de upload Vercel Blob' });
  }
}
