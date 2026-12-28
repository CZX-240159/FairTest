/**
 * Google Drive & Image URL Processing Utility
 * Solves Google Drive cross-origin resource policy (CORP / CORS) blocks
 * by using Google's direct CDN endpoint (lh3.googleusercontent.com/d/FILE_ID)
 * which provides full cross-origin header support (access-control-allow-origin: *).
 */

export interface ImageUrlInfo {
  originalUrl: string;
  directUrl: string;
  cdnUrl: string;
  isGoogleDrive: boolean;
  fileId?: string;
}

export function parseGoogleDriveFileId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // Pattern 1: https://drive.google.com/file/d/FILE_ID/view...
  const fileDMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch && fileDMatch[1]) {
    return fileDMatch[1];
  }

  // Pattern 2: https://drive.google.com/uc?export=view&id=FILE_ID or id=FILE_ID
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch && idParamMatch[1]) {
    return idParamMatch[1];
  }

  // Pattern 3: https://drive.google.com/open?id=FILE_ID
  const openIdMatch = trimmed.match(/\/open\?id=([a-zA-Z0-9_-]+)/);
  if (openIdMatch && openIdMatch[1]) {
    return openIdMatch[1];
  }

  // Pattern 4: https://lh3.googleusercontent.com/d/FILE_ID
  const lh3Match = trimmed.match(/googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match && lh3Match[1]) {
    return lh3Match[1];
  }

  // Pattern 5: Bare Google Drive ID string
  if (/^[a-zA-Z0-9_-]{25,45}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Normalizes any image URL.
 * For Google Drive links, generates:
 * 1. cdnUrl: https://lh3.googleusercontent.com/d/FILE_ID (Primary - 100% CORS-friendly)
 * 2. directUrl: https://drive.google.com/uc?export=view&id=FILE_ID (Alternative)
 */
export function normalizeImageUrl(url: string): ImageUrlInfo {
  if (!url || typeof url !== 'string') {
    return { originalUrl: '', directUrl: '', cdnUrl: '', isGoogleDrive: false };
  }

  const trimmed = url.trim();
  const fileId = parseGoogleDriveFileId(trimmed);

  if (fileId && (trimmed.includes('drive.google.com') || trimmed.includes('googleusercontent.com') || !trimmed.startsWith('http'))) {
    const cdnUrl = `https://lh3.googleusercontent.com/d/${fileId}`;
    const directUrl = `https://drive.google.com/uc?export=view&id=${fileId}`;
    return {
      originalUrl: trimmed,
      directUrl: directUrl,
      cdnUrl: cdnUrl,
      isGoogleDrive: true,
      fileId: fileId,
    };
  }

  // Regular web image URL (Unsplash, Supabase Storage, CDN)
  return {
    originalUrl: trimmed,
    directUrl: trimmed,
    cdnUrl: trimmed,
    isGoogleDrive: false,
  };
}

/**
 * Returns the most reliable embeddable image URL (lh3.googleusercontent.com/d/FILE_ID for Drive)
 */
export function formatImageUrl(url: string): string {
  const info = normalizeImageUrl(url);
  return info.cdnUrl || info.directUrl;
}

export const getDirectImageUrl = formatImageUrl;
