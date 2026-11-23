/**
 * Extracts a Conductor's Guide document URL from a song object.
 * Checks explicit `conductorDocUrl`, `audioUrls._conductorDocUrl`, or any
 * http(s) URL embedded inside `solfas` / `conductorGuide` / `solfa`.
 */
export function getConductorDocUrl(song: any): string | null {
  if (!song || typeof song !== 'object') return null;

  const explicit =
    song.conductorDocUrl ||
    song.audioUrls?._conductorDocUrl ||
    song.audio_urls?._conductorDocUrl ||
    '';

  if (typeof explicit === 'string' && explicit.trim().startsWith('http')) {
    return explicit.trim();
  }

  const candidateText =
    song.conductorGuide ||
    song.solfas ||
    song.solfa ||
    '';

  if (typeof candidateText === 'string' && candidateText.includes('http')) {
    const match = candidateText.match(/https?:\/\/[^\s"'<>]+/i);
    if (match && match[0]) {
      return match[0].replace(/[.,;)\]]+$/, '');
    }
  }

  return null;
}

/**
 * Converts a document URL into an embeddable preview URL suitable for an in-app <iframe>.
 */
export function getEmbeddableDocPreviewUrl(rawUrl: string): string {
  const cleanUrl = (rawUrl || '').trim();
  if (!cleanUrl) return '';

  // Convert Google Docs / Sheets / Slides / Drive /edit or /view links to /preview for clean iframe embedding
  if (
    cleanUrl.includes('docs.google.com/') ||
    cleanUrl.includes('drive.google.com/')
  ) {
    return cleanUrl.replace(/\/(edit|view)(\?.*|#.*|$)/i, '/preview');
  }

  const lower = cleanUrl.split('?')[0].toLowerCase();
  const isOfficeDoc =
    lower.endsWith('.doc') ||
    lower.endsWith('.docx') ||
    lower.endsWith('.ppt') ||
    lower.endsWith('.pptx') ||
    lower.endsWith('.xls') ||
    lower.endsWith('.xlsx');

  if (isOfficeDoc) {
    return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(cleanUrl)}`;
  }

  return cleanUrl;
}

