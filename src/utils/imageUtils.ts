export interface CompressedImageResult {
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
}

/**
 * Compresses and resizes an image client-side using HTMLCanvasElement.
 * Keeps photos cozy, sharp enough for scrapbook viewing, and compact for IndexedDB.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.78,
): Promise<CompressedImageResult> {
  // Some Android gallery/camera providers leave file.type empty even for valid images
  if (file.type && !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file.');
  }

  const imgUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(imgUrl);
    let { width, height } = img;

    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not process image on this device.');
    }

    // Warm cream background in case transparent PNG is converted to JPEG
    ctx.fillStyle = '#FAF6F0';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    // Extra safety pass if still > ~450 KB
    if (dataUrl.length > 620_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.62);
    }

    const base64Length = dataUrl.split(',')[1]?.length ?? 0;
    const sizeBytes = Math.round((base64Length * 3) / 4);

    return {
      dataUrl,
      mimeType: 'image/jpeg',
      sizeBytes,
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode the selected image.'));
    img.src = src;
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
