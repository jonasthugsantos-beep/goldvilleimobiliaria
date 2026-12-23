import { put } from '@vercel/blob';

const FALLBACK_BLOB_TOKEN = 'vercel_blob_rw_SgNAy9Ymf4TxrU5m_TXI7k0fHzE00wAz7xjK6fPvBZRQtG9';

export const config = {
  api: {
    bodyParser: false,
  },
};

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
    const token = process.env.BLOB_READ_WRITE_TOKEN || FALLBACK_BLOB_TOKEN;
    const host = req.headers?.host || 'localhost';
    const protocol = req.headers?.['x-forwarded-proto'] || 'https';
    const fullUrl = `${protocol}://${host}${req.url || '/api/upload'}`;

    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const rawBody = Buffer.concat(chunks);

    const webRequest = new Request(fullUrl, {
      method: 'POST',
      headers: req.headers as Record<string, string>,
      body: rawBody,
    });

    const formData = await webRequest.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    const cleanName = (file.name || 'upload.webp')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]/g, '_');
    const isVideo = file.type?.startsWith('video/');
    const isImage = file.type?.startsWith('image/');
    const folder = isVideo ? 'videos' : isImage ? 'fotos' : 'anexos';
    const filename = `goldville-imoveis/${folder}/${Date.now()}-${cleanName}`;

    const arrayBuffer = await file.arrayBuffer();
    const blob = await put(filename, Buffer.from(arrayBuffer), {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.type || (isVideo ? 'video/mp4' : isImage ? 'image/webp' : 'application/octet-stream'),
      token,
    });

    return res.status(200).json({
      success: true,
      url: blob.url,
      pathname: blob.pathname,
      storeId: process.env.BLOB_STORE_ID || 'store_SgNAy9Ymf4TxrU5m',
      provider: 'vercel-blob',
      fileType: isVideo ? 'video' : isImage ? 'image' : 'document',
      size: file.size,
    });
  } catch (error: any) {
    console.error('Vercel serverless /api/upload error:', error);
    return res.status(500).json({ error: error?.message || 'Falha no upload para Vercel Blob' });
  }
}
