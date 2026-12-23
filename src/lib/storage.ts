import { upload } from '@vercel/blob/client';
import { applyWatermark, compressImage } from './watermark';

const SERVERLESS_BODY_SAFE_LIMIT = 3.8 * 1024 * 1024; // 3.8MB safe threshold under Vercel 4.5MB limit

function sanitizeFileName(name: string): string {
  return (name || 'arquivo')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_');
}

async function uploadViaServerEndpoint(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.error || `Erro HTTP ${res.status} ao enviar para /api/upload`);
  }

  const data = await res.json();
  if (!data?.url) {
    throw new Error('Servidor não retornou URL válida do Vercel Blob.');
  }
  return data.url;
}

async function uploadViaDirectClientBlob(file: File): Promise<string> {
  const cleanName = sanitizeFileName(file.name);
  const isVideo = file.type?.startsWith('video/');
  const isImage = file.type?.startsWith('image/');
  const folder = isVideo ? 'videos' : isImage ? 'fotos' : 'anexos';
  const pathname = `goldville-imoveis/${folder}/${Date.now()}-${cleanName}`;

  const blob = await upload(pathname, file, {
    access: 'public',
    handleUploadUrl: '/api/blob-token',
    contentType: file.type || (isVideo ? 'video/mp4' : isImage ? 'image/webp' : 'application/octet-stream'),
    multipart: file.size > SERVERLESS_BODY_SAFE_LIMIT,
  });

  if (!blob?.url) {
    throw new Error('Vercel Blob não retornou URL válida após upload direto.');
  }
  return blob.url;
}

/**
 * Uploads any file (compressed image, video, PDF, or attachment) to Vercel Blob (store_SgNAy9Ymf4TxrU5m).
 * Automatically compresses images before uploading if passed directly via uploadToBlob.
 */
export async function uploadToBlob(file: File, options?: { skipImageCompression?: boolean }): Promise<string> {
  let fileToUpload = file;

  // Automatically compress any image even if caller invoked uploadToBlob directly
  if (!options?.skipImageCompression && file.type?.startsWith('image/')) {
    try {
      fileToUpload = await compressImage(file);
    } catch (compErr) {
      console.warn('Compressão automática ignorada para arquivo:', compErr);
      fileToUpload = file;
    }
  }

  // Strategy A: Files <= 3.8MB (nearly all compressed photos, logos, small PDFs)
  // Prefer /api/upload (server-side put() — zero browser CORS worries), fallback to direct client upload
  if (fileToUpload.size <= SERVERLESS_BODY_SAFE_LIMIT) {
    try {
      return await uploadViaServerEndpoint(fileToUpload);
    } catch (serverErr) {
      console.warn('Fallback para upload direto Vercel Blob client:', serverErr);
      try {
        return await uploadViaDirectClientBlob(fileToUpload);
      } catch (clientErr: any) {
        throw new Error(
          clientErr?.message ||
            `Falha ao enviar "${fileToUpload.name}" para o Vercel Blob.`
        );
      }
    }
  }

  // Strategy B: Files > 3.8MB (high-res videos, heavy PDFs up to 500MB)
  // Prefer direct browser-to-Vercel-Blob multipart upload via /api/blob-token
  try {
    return await uploadViaDirectClientBlob(fileToUpload);
  } catch (clientErr) {
    console.warn('Fallback para /api/upload após falha no client token:', clientErr);
    return await uploadViaServerEndpoint(fileToUpload);
  }
}

/**
 * Upload video file (MP4, WebM, MOV) directly to Vercel Blob.
 */
export async function uploadVideoToBlob(file: File): Promise<string> {
  return uploadToBlob(file, { skipImageCompression: true });
}

/**
 * Upload document or attachment (PDF, memorial, planta baixa, ZIP) — compresses automatically if image.
 */
export async function uploadDocumentToBlob(file: File): Promise<string> {
  return uploadToBlob(file);
}

/**
 * Upload image with automatic visually-lossless compression (and optional golden logo watermark).
 */
export async function uploadImage(
  file: File,
  logoUrl?: string,
  autoWatermark: boolean = false
): Promise<string> {
  let fileToUpload = file;

  if (file.type?.startsWith('image/')) {
    try {
      if (autoWatermark) {
        fileToUpload = await applyWatermark(file, logoUrl);
      } else {
        fileToUpload = await compressImage(file);
      }
    } catch (wmError) {
      console.warn('Aviso de compressão/marca d’água (enviando otimização padrão):', wmError);
      try {
        fileToUpload = await compressImage(file);
      } catch {
        fileToUpload = file;
      }
    }
  }

  return uploadToBlob(fileToUpload, { skipImageCompression: true });
}

/**
 * Upload multiple files to Vercel Blob with automatic compression and watermark on images.
 */
export async function uploadMultipleImages(
  files: File[],
  logoUrl?: string,
  autoWatermark: boolean = true,
  onProgress?: (index: number, total: number, message: string) => void
): Promise<string[]> {
  const urls: string[] = [];
  const total = files.length;

  for (let i = 0; i < total; i++) {
    const file = files[i];
    const isVideo = file.type?.startsWith('video/');
    const isImage = file.type?.startsWith('image/');

    const label = isVideo
      ? `Enviando vídeo ${i + 1} de ${total} para Vercel Blob...`
      : isImage
      ? autoWatermark
        ? `Comprimindo e aplicando marca d'água oficial na foto ${i + 1} de ${total}...`
        : `Comprimindo imagem ${i + 1} de ${total} com qualidade preservada...`
      : `Enviando anexo ${i + 1} de ${total} para Vercel Blob...`;

    if (onProgress) onProgress(i, total, label);

    const url = isVideo
      ? await uploadVideoToBlob(file)
      : isImage
      ? await uploadImage(file, logoUrl, autoWatermark)
      : await uploadDocumentToBlob(file);

    urls.push(url);

    if (onProgress) onProgress(i + 1, total, `${i + 1} de ${total} concluídos`);
  }

  return urls;
}
