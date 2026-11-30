export type MediaFileType = 'image' | 'audio' | 'video' | 'document';

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  type: MediaFileType;
  size: number;
  uploadedAt: string;
  folder?: string;
  storagePath?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export function getFileType(fileNameOrMime: string): MediaFileType {
  if (!fileNameOrMime) return 'document';
  const str = fileNameOrMime.toLowerCase();
  if (str.startsWith('image/')) return 'image';
  if (str.startsWith('audio/')) return 'audio';
  if (str.startsWith('video/')) return 'video';
  const extension = str.split('.').pop() || '';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'].includes(extension)) return 'image';
  if (['mp3', 'wav', 'm4a', 'aac', 'ogg', 'flac', 'wma', 'm4r', 'amr', '3gp'].includes(extension)) return 'audio';
  if (['mp4', 'mov', 'avi', 'wmv', 'flv', 'mkv', 'webm'].includes(extension)) return 'video';
  return 'document';
}

export function normalizeMediaFile(dbFile: any): MediaFile {
  let actualType = dbFile.type as MediaFileType;
  if (!actualType || actualType === 'document' || (actualType as any) === 'raw' || (actualType as any) === 'file') {
    actualType = getFileType(dbFile.name || dbFile.title || dbFile.url);
  }
  return {
    id: dbFile.id,
    name: dbFile.name || dbFile.title || 'Untitled',
    url: dbFile.url || dbFile.videoUrl || '',
    type: actualType,
    size: dbFile.size || 0,
    folder: dbFile.folder || 'uncategorized',
    uploadedAt: dbFile.createdAt || new Date().toISOString(),
    storagePath: dbFile.publicId || '',
    createdAt: new Date(dbFile.createdAt || Date.now()),
    updatedAt: new Date(dbFile.updatedAt || Date.now()),
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatMediaDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDownloadUrl(url: string, fileName: string): string {
  if (url.includes('cloudinary.com')) {
    const parts = url.split('/upload/');
    if (parts.length === 2) {
      const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
      return `${parts[0]}/upload/fl_attachment:${sanitizedName}/${parts[1]}`;
    }
  }
  return url;
}

