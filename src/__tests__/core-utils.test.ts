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
