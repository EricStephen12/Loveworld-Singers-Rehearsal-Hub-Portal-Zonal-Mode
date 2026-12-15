/**
 * Lyrics Utility Functions
 * Handles robust decoding, sanitization, paste cleaning, and formatting
 * for song lyrics across the editor, storage, and Lyrics Cast mode.
 */

/**
 * Decodes HTML entities (e.g., &lt; -> <, &amp; -> &)
 * Recursively decodes to handle double-escaped entities like &amp;lt;
 */
export function decodeHtmlEntities(str: string): string {
  if (!str) return '';
  let prev = '';
  let curr = str;
  let count = 0;
  
  while (curr !== prev && count < 5) {
    prev = curr;
    curr = curr
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
    count++;
  }
  return curr;
}

/**
 * Checks if a string contains HTML tags
 */
export function containsHtmlTags(str: string): boolean {
  if (!str) return false;
  return /<\/?(p|div|br|b|strong|span|h[1-6]|em|i|u|ul|ol|li)[^>]*>/i.test(str);
}

/**
 * Checks if a string contains escaped HTML tags (e.g. &lt;p&gt;)
 */
export function containsEscapedHtmlTags(str: string): boolean {
  if (!str) return false;
  return /&lt;\/?[a-z][\s\S]*?&gt;/i.test(str);
}

/**
 * Common song section names for auto-formatting
 */
const SECTION_REGEX = /^(?:\[?(VERSE(?:\s*\d+)?|CHORUS(?:\s*\d+)?|BRIDGE(?:\s*\d+)?|INTRO|OUTRO|HOOK|PRE-?CHORUS|VAMP|REFRAIN|LEAD(?:\s*VOCALS?)?|ALL|CHOIR|SOLO|INTERLUDE|ENDING)\]?:?)$/i;

/**
 * Sanitizes and cleans pasted content for rich text lyrics editor.
 * Ensures external junk, Word XML, CSS styles, and raw HTML tags are converted
 * into clean, semantic lyrics HTML with <p> and <b>.
 */
export function sanitizePastedLyrics(htmlContent?: string | null, plainText?: string | null): string {
  // If plainText is provided and contains literal HTML tags or escaped HTML tags,
  // we want to treat it as HTML content so it gets decoded and parsed as real elements,
  // preventing raw tags like `<p>` from being displayed.
  let raw = '';
  
  if (plainText && (containsHtmlTags(plainText) || containsEscapedHtmlTags(plainText))) {
    raw = decodeHtmlEntities(plainText);
  } else if (htmlContent && htmlContent.trim()) {
    raw = decodeHtmlEntities(htmlContent);
  } else if (plainText) {
    // Pure plain text: format newlines into paragraphs
    return formatPlainTextToLyricsHtml(plainText);
  }

  if (!raw.trim()) return '';

  if (typeof document === 'undefined') {
    return formatPlainTextToLyricsHtml(raw);
  }

  return cleanLyricsDom(raw);
}

/**
 * Formats plain text lines into clean HTML paragraphs
 */
export function formatPlainTextToLyricsHtml(text: string): string {
  if (!text) return '';
  
  // Normalize line breaks and trim leading/trailing blank lines
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/^\n+|\n+$/g, '');
  if (!normalized.trim()) return '';

  const rawLines = normalized.split('\n');
  const result: string[] = [];
  let consecutiveBlanks = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) {
      // Preserve intentional blank spacer lines between stanzas (up to 2 consecutive)
      if (result.length > 0 && consecutiveBlanks < 2) {
        result.push('<p><br></p>');
        consecutiveBlanks++;
      }
      continue;
    }

    consecutiveBlanks = 0;
    if (SECTION_REGEX.test(line)) {
      const match = line.match(SECTION_REGEX);
      const label = match ? match[1].toUpperCase() : line;
      result.push(`<p><b>${label}</b></p>`);
    } else {
      result.push(`<p>${escapeHtml(line)}</p>`);
    }
  }

  // Trim any trailing blank spacer paragraphs
  while (result.length > 0 && result[result.length - 1] === '<p><br></p>') {
    result.pop();
  }

  return result.join('');
}

/**
 * Prepares and normalizes lyrics for Lyric Cast Mode and display views.
 * Decodes any escaped HTML code, extracts clean paragraphs, and ensures section labels
 * are bolded for section pills.
 */
export function prepareLyricsForDisplay(rawLyrics?: string | null): string {
  if (!rawLyrics || !rawLyrics.trim()) return '';

  let cleaned = rawLyrics.trim();

  // Decode escaped HTML tags if present (e.g. &lt;p&gt; -> <p>)
  if (containsEscapedHtmlTags(cleaned)) {
    cleaned = decodeHtmlEntities(cleaned);
  }

  if (typeof document === 'undefined') {
    return cleaned;
  }

  return cleanLyricsDom(cleaned);
}

/**
 * Cleans lyrics before persisting/saving to the database.
 * Ensures the database always stores clean, normalized HTML.
 */
export function cleanLyricsForSave(rawLyrics?: string | null): string {
  if (!rawLyrics || !rawLyrics.trim()) return '';
  return prepareLyricsForDisplay(rawLyrics);
}

/**
 * Helper to escape pure text
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Core DOM cleaning logic for lyrics HTML
 */
function cleanLyricsDom(html: string): string {
  const container = document.createElement('div');
  container.innerHTML = html;

  // 1. Remove dangerous or unwanted tags along with their contents
  const unwanted = container.querySelectorAll(
    'script, style, link, meta, xml, iframe, form, input, button, object, embed, svg, canvas'
  );
  unwanted.forEach(el => el.remove());

  // 2. Check if text nodes inside container contain literal HTML tags like <p> or <div> or <br>
  // This occurs when HTML was pasted or saved as a literal string or escaped code.
  const hasLiteralTagsInText = (node: Node): boolean => {
    if (node.nodeType === 3) {
      return /<\/?(p|div|br|b|strong|span|h[1-6]|em|i)[^>]*>/i.test(node.textContent || '');
    }
    for (let i = 0; i < node.childNodes.length; i++) {
      if (hasLiteralTagsInText(node.childNodes[i])) return true;
    }
    return false;
  };

  if (hasLiteralTagsInText(container)) {
    // Re-parse the text content as HTML to turn literal strings into real DOM nodes
    container.innerHTML = container.textContent || '';
    const unwanted2 = container.querySelectorAll(
      'script, style, link, meta, xml, iframe, form, input, button, object, embed, svg, canvas'
    );
    unwanted2.forEach(el => el.remove());
  }

  // 3. Strip all attributes (styles, classes, event handlers, IDs) from all elements
  const allElements = container.querySelectorAll('*');
  allElements.forEach(el => {
    while (el.attributes.length > 0) {
      el.removeAttribute(el.attributes[0].name);
    }
  });

  // 4. Convert block containers (div, h1-h6) into semantic <p> paragraphs
  const blockTags = container.querySelectorAll('div, h1, h2, h3, h4, h5, h6');
  blockTags.forEach(el => {
    const p = document.createElement('p');
    p.innerHTML = el.innerHTML;
    el.parentNode?.replaceChild(p, el);
  });

  // 5. Unwrap any unnecessary span elements
  const spans = container.querySelectorAll('span');
  spans.forEach(span => {
    const parent = span.parentNode;
    if (parent) {
      while (span.firstChild) {
        parent.insertBefore(span.firstChild, span);
      }
      span.remove();
    }
  });

  // 6. If no <p> tags exist (e.g. content only had text or <br>s), convert to <p> elements
  // while preserving intentional blank lines (<br><br> or \n\n) as <p><br></p>.
  const existingParas = container.querySelectorAll('p');
  if (existingParas.length === 0) {
    const withNewlines = container.innerHTML.replace(/<br\s*\/?>/gi, '\n');
    const lines = withNewlines.split(/\r?\n/);
    container.innerHTML = '';
    for (const line of lines) {
      const trimmed = line.replace(/\u00a0|&nbsp;/gi, ' ').trim();
      const p = document.createElement('p');
      p.innerHTML = trimmed || '<br>';
      container.appendChild(p);
    }
  }

  // 7. Standardize bold section labels (VERSE 1, CHORUS, BRIDGE, etc.) and preserve
  // intentional blank spacer paragraphs (<p><br></p>) between content stanzas.
  const paras = Array.from(container.querySelectorAll('p'));
  const isSpacerPara = (p: HTMLParagraphElement): boolean => {
    const rawText = (p.textContent || '').replace(/\u00a0/g, ' ').trim();
    return rawText.length === 0;
  };

  // Trim leading empty paragraphs
  while (paras.length > 0 && isSpacerPara(paras[0])) {
    paras[0].remove();
    paras.shift();
  }
  // Trim trailing empty paragraphs
  while (paras.length > 0 && isSpacerPara(paras[paras.length - 1])) {
    paras[paras.length - 1].remove();
    paras.pop();
  }

  let consecutiveSpacers = 0;
  paras.forEach(p => {
    const rawText = (p.textContent || '').replace(/\u00a0/g, ' ').trim();
    if (!rawText) {
      consecutiveSpacers++;
      if (consecutiveSpacers > 2) {
        p.remove();
      } else {
        // Normalize spacer paragraph to <p><br></p> so both frontend and EditSongModal render the blank line
        p.innerHTML = '<br>';
      }
      return;
    }

    consecutiveSpacers = 0;
    if (SECTION_REGEX.test(rawText)) {
      const match = rawText.match(SECTION_REGEX);
      const cleanLabel = match ? match[1].toUpperCase() : rawText.toUpperCase();
      p.innerHTML = `<b>${cleanLabel}</b>`;
    }
  });

  return container.innerHTML;
}
