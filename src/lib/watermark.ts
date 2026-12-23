import goldvilleLogoAsset from '../assets/images/goldville_logo_1798036424667.jpg';

/**
 * High-precision watermark & visually-lossless compression engine.
 * - Compresses all photos/images into compact WebP (with JPEG fallback) keeping crisp visual quality.
 * - Preserves alpha transparency for logos/PNGs and keeps SVGs/GIFs untouched.
 * - Stamps the official Gold Ville Imóveis logo cleanly on property photos when enabled.
 */

export interface WatermarkOptions {
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'center';
  opacity?: number;
  scale?: number; // percentage of image width, e.g. 0.22 (22%)
  includeText?: boolean;
  maxDimension?: number; // Max width or height (e.g. 1920 Full HD retina crisp)
  quality?: number; // Starting visually-lossless quality (0.86)
  targetMaxBytes?: number; // Target max file size (default 480KB)
  preserveTransparency?: boolean;
}

function canvasToFile(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
  fileName: string
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Falha ao codificar imagem comprimida.'));
          return;
        }
        const actualMime = blob.type || mimeType;
        const ext = actualMime === 'image/webp' ? 'webp' : actualMime === 'image/png' ? 'png' : 'jpg';
        const baseName = fileName.replace(/\.[^/.]+$/, '');
        resolve(
          new File([blob], `${baseName}.${ext}`, {
            type: actualMime,
            lastModified: Date.now(),
          })
        );
      },
      mimeType,
      quality
    );
  });
}

async function encodeOptimizedCanvas(
  canvas: HTMLCanvasElement,
  originalName: string,
  startQuality: number,
  targetMaxBytes: number,
  preserveTransparency: boolean
): Promise<File> {
  // Prefer WebP (smaller size + full transparency support + crisp quality)
  const preferredMime = 'image/webp';
  let candidate = await canvasToFile(canvas, preferredMime, startQuality, originalName);

  // Fallback if browser doesn't support WebP canvas encoding
  if (candidate.type !== 'image/webp') {
    const fallbackMime = preserveTransparency ? 'image/png' : 'image/jpeg';
    candidate = await canvasToFile(canvas, fallbackMime, startQuality, originalName);
  }

  // Adaptive quality step-down ONLY if file is still larger than targetMaxBytes
  const qualitySteps = [Math.min(startQuality - 0.06, 0.8), 0.75, 0.7];
  for (const q of qualitySteps) {
    if (candidate.size <= targetMaxBytes || candidate.type === 'image/png') {
      break;
    }
    const nextCandidate = await canvasToFile(canvas, candidate.type, q, originalName);
    if (nextCandidate.size < candidate.size) {
      candidate = nextCandidate;
    }
  }

  return candidate;
}

/**
 * Compresses an image to compact size without perceptible quality loss,
 * and stamps the official golden luxury logo as watermark.
 */
export async function applyWatermark(
  imageSource: File | Blob | string,
  logoUrl: string = goldvilleLogoAsset,
  options: WatermarkOptions = {}
): Promise<File> {
  const {
    position = 'bottom-right',
    opacity = 0.88,
    scale = 0.22,
    includeText = true,
    maxDimension = 1920,
    quality = 0.86,
    targetMaxBytes = 480 * 1024,
    preserveTransparency = false,
  } = options;

  const isFile = imageSource instanceof File;
  const originalType = isFile ? imageSource.type : '';
  const originalName = isFile ? imageSource.name : `photo-${Date.now()}.webp`;

  // Preserve vector SVG or animated GIF untouched when no watermark is requested
  if (isFile && opacity === 0 && (originalType === 'image/svg+xml' || originalType === 'image/gif')) {
    return imageSource;
  }

  return new Promise((resolve, reject) => {
    const baseImg = new Image();
    baseImg.crossOrigin = 'anonymous';

    let objectUrlToRevoke: string | null = null;
    if (typeof imageSource === 'string') {
      baseImg.src = imageSource;
    } else {
      objectUrlToRevoke = URL.createObjectURL(imageSource);
      baseImg.src = objectUrlToRevoke;
    }

    baseImg.onload = async () => {
      try {
        const origWidth = baseImg.naturalWidth || baseImg.width || 1280;
        const origHeight = baseImg.naturalHeight || baseImg.height || 720;

        let targetWidth = origWidth;
        let targetHeight = origHeight;

        if (origWidth > maxDimension || origHeight > maxDimension) {
          if (origWidth >= origHeight) {
            targetWidth = maxDimension;
            targetHeight = Math.round((origHeight / origWidth) * maxDimension);
          } else {
            targetHeight = maxDimension;
            targetWidth = Math.round((origWidth / origHeight) * maxDimension);
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context not available');
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Clear background cleanly (transparent if preserving transparency, dark plate only if forced JPEG)
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(baseImg, 0, 0, targetWidth, targetHeight);

        const shouldStampWatermark = Boolean(logoUrl && opacity > 0 && scale > 0);

        if (shouldStampWatermark) {
          const logoImg = new Image();
          logoImg.crossOrigin = 'anonymous';

          await new Promise<void>((resolveLogo) => {
            logoImg.onload = () => resolveLogo();
            logoImg.onerror = () => {
              logoImg.src = `/api/proxy-image?url=${encodeURIComponent(logoUrl)}`;
              logoImg.onload = () => resolveLogo();
              logoImg.onerror = () => resolveLogo();
            };
            logoImg.src = logoUrl;
          });

          if (logoImg.complete && logoImg.naturalWidth > 0) {
            ctx.save();
            ctx.globalAlpha = opacity;

            const targetLogoWidth = Math.max(140, Math.min(canvas.width * scale, 380));
            const logoAspect = (logoImg.naturalHeight || 1) / (logoImg.naturalWidth || 1);
            const targetLogoHeight = targetLogoWidth * logoAspect;
            const margin = Math.max(20, Math.round(canvas.width * 0.025));

            let x = canvas.width - targetLogoWidth - margin;
            let y = canvas.height - targetLogoHeight - margin;

            if (position === 'bottom-left') {
              x = margin;
              y = canvas.height - targetLogoHeight - margin;
            } else if (position === 'top-right') {
              x = canvas.width - targetLogoWidth - margin;
              y = margin;
            } else if (position === 'center') {
              x = (canvas.width - targetLogoWidth) / 2;
              y = (canvas.height - targetLogoHeight) / 2;
            }

            ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
            ctx.shadowBlur = 12;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;

            ctx.drawImage(logoImg, x, y, targetLogoWidth, targetLogoHeight);

            if (includeText) {
              ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
              ctx.shadowBlur = 6;
              ctx.fillStyle = '#fef3c7';
              const fontSize = Math.max(11, Math.round(targetLogoWidth * 0.075));
              ctx.font = `600 ${fontSize}px "Cinzel", Georgia, serif`;
              ctx.textAlign = 'right';
              ctx.fillText(
                'Gold Ville Imóveis • @goldvilleimoveis',
                x + targetLogoWidth,
                y + targetLogoHeight + fontSize + 4
              );
            }

            ctx.restore();
          }
        }

        const outBaseName = shouldStampWatermark
          ? originalName.replace(/\.[^/.]+$/, '') + '-goldville'
          : originalName.replace(/\.[^/.]+$/, '');

        const compressedFile = await encodeOptimizedCanvas(
          canvas,
          outBaseName,
          quality,
          targetMaxBytes,
          preserveTransparency
        );

        if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);

        // If no watermark was requested and original file is already smaller & already web-friendly, keep smaller one
        if (
          !shouldStampWatermark &&
          isFile &&
          imageSource.size <= compressedFile.size &&
          imageSource.size <= targetMaxBytes &&
          ['image/webp', 'image/jpeg', 'image/png'].includes(imageSource.type)
        ) {
          resolve(imageSource);
          return;
        }

        resolve(compressedFile);
      } catch (err) {
        if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
        reject(err);
      }
    };

    baseImg.onerror = () => {
      if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
      reject(new Error('Falha ao carregar imagem para compressão.'));
    };
  });
}

/**
 * Standalone visually-lossless image compression without watermark (preserves transparency for PNG/WebP logos).
 */
export async function compressImage(
  imageSource: File | Blob | string,
  maxDimension: number = 1920,
  quality: number = 0.86
): Promise<File> {
  return applyWatermark(imageSource, '', {
    scale: 0,
    opacity: 0,
    includeText: false,
    maxDimension,
    quality,
    targetMaxBytes: 420 * 1024,
    preserveTransparency: true,
  });
}
