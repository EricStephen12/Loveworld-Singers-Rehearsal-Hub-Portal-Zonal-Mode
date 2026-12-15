import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractAdminScreens,
  mapAdminScreensToSections,
  canSeeAdminSection,
} from '../utils/admin-section-access.ts';
import {
  getFileType,
  normalizeMediaFile,
  formatFileSize,
  getDownloadUrl,
} from '../components/media/media-utils.ts';
import {
  getConductorDocUrl,
  getEmbeddableDocPreviewUrl,
} from '../utils/conductor-doc-preview.ts';
import {
  formatPlainTextToLyricsHtml,
  prepareLyricsForDisplay,
  cleanLyricsForSave,
} from '../utils/lyrics-utils.ts';
// @ts-expect-error jsdom does not ship @types/jsdom in devDependencies
import { JSDOM } from 'jsdom';

test('admin-section-access: extracts adminScreens from profile or user objects', () => {
  assert.deepEqual(extractAdminScreens({ adminScreens: ['master_library', 'media'] }), [
    'master_library',
    'media',
  ]);
  assert.deepEqual(extractAdminScreens({}, { admin_screens: ['programs'] }), ['programs']);
  assert.deepEqual(extractAdminScreens({}, {}), []);
});

test('admin-section-access: maps screen IDs to Web Admin sidebar sections cleanly', () => {
  assert.equal(mapAdminScreensToSections([]), null);
  assert.deepEqual(mapAdminScreensToSections(['master_library', 'media']), [
    'Master Library',
    'Media',
  ]);
  assert.deepEqual(mapAdminScreensToSections(['programs', 'schedule']), [
    'Pages',
    'Schedule Manager',
    'Calendar',
  ]);
});

test('admin-section-access: enforces section visibility for restricted vs unrestricted admins', () => {
  assert.equal(canSeeAdminSection('Dashboard', false, null), true);
  assert.equal(canSeeAdminSection('Master Library', true, ['Master Library', 'Media']), true);
  assert.equal(canSeeAdminSection('Media', true, ['Master Library', 'Media']), true);
  assert.equal(canSeeAdminSection('Members', true, ['Master Library', 'Media']), false);
  assert.equal(canSeeAdminSection('Churches & Subgroups', true, ['Sub-Groups']), true);
});

test('media-utils: detects file types from mime types and extensions', () => {
  assert.equal(getFileType('audio/mpeg'), 'audio');
  assert.equal(getFileType('song_soprano.mp3'), 'audio');
  assert.equal(getFileType('banner.webp'), 'image');
  assert.equal(getFileType('rehearsal.mp4'), 'video');
  assert.equal(getFileType('conductor_guide.pdf'), 'document');
});

test('media-utils: normalizes raw media records and formats file sizes', () => {
  const normalized = normalizeMediaFile({
    id: 'm1',
    title: 'Glory_Full.mp3',
    url: 'https://cdn.example.com/glory.mp3',
    type: 'raw',
    size: 2048,
  });
  assert.equal(normalized.type, 'audio');
  assert.equal(normalized.name, 'Glory_Full.mp3');
  assert.equal(formatFileSize(0), '0 Bytes');
  assert.equal(formatFileSize(1024 * 1024), '1 MB');
  assert.equal(
    getDownloadUrl('https://cdn.example.com/file.mp3', 'file.mp3'),
    'https://cdn.example.com/file.mp3'
  );
});

test('conductor-doc-preview: extracts conductor document URLs from explicit fields or text', () => {
  assert.equal(
    getConductorDocUrl({
      audioUrls: { _conductorDocUrl: 'https://docs.google.com/document/d/xyz/edit' },
    }),
    'https://docs.google.com/document/d/xyz/edit'
  );

  assert.equal(
    getConductorDocUrl({
      solfas: 'See guide at https://cdn.example.com/guide.pdf.',
    }),
    'https://cdn.example.com/guide.pdf'
  );

  assert.equal(getConductorDocUrl({ solfas: 'd r m f s' }), null);
});

test('conductor-doc-preview: converts Google Docs and Office links to embeddable preview URLs', () => {
  assert.equal(
    getEmbeddableDocPreviewUrl('https://docs.google.com/document/d/abc123/edit?usp=sharing'),
    'https://docs.google.com/document/d/abc123/preview'
  );

  assert.ok(
    getEmbeddableDocPreviewUrl('https://cdn.example.com/score.docx').startsWith(
      'https://docs.google.com/gview?embedded=true&url='
    )
  );

  assert.equal(
    getEmbeddableDocPreviewUrl('https://cdn.example.com/score.pdf'),
    'https://cdn.example.com/score.pdf'
  );
});

test('lyrics-utils: formatPlainTextToLyricsHtml preserves intentional blank spacer lines between stanzas', () => {
  const plain = '\nVerse 1\nGlory to God\n\nChorus\nHallelujah\n\n';
  assert.equal(
    formatPlainTextToLyricsHtml(plain),
    '<p><b>VERSE 1</b></p><p>Glory to God</p><p><br></p><p><b>CHORUS</b></p><p>Hallelujah</p>'
  );
});

test('lyrics-utils: cleanLyricsForSave and prepareLyricsForDisplay preserve blank lines in EditSongModal round-trips', () => {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const prevDoc = (globalThis as any).document;
  (globalThis as any).document = dom.window.document;
  try {
    // 1. Browser contentEditable Enter-twice output (<div><br></div>)
    const typedInEditor = '<div><b>VERSE 1</b></div><div>You are worthy</div><div><br></div><div><b>CHORUS</b></div><div>Forevermore</div>';
    const saved = cleanLyricsForSave(typedInEditor);
    assert.equal(
      saved,
      '<p><b>VERSE 1</b></p><p>You are worthy</p><p><br></p><p><b>CHORUS</b></p><p>Forevermore</p>'
    );

    // 2. Reopening EditSongModal runs prepareLyricsForDisplay — spacing must still be there!
    const reopened = prepareLyricsForDisplay(saved);
    assert.equal(reopened, saved);

    // 3. Raw <br><br> spacing without <p> tags also preserves the blank spacer line
    const brSeparated = 'Line one<br><br>Line two';
    assert.equal(
      prepareLyricsForDisplay(brSeparated),
      '<p>Line one</p><p><br></p><p>Line two</p>'
    );
  } finally {
    (globalThis as any).document = prevDoc;
  }
});
