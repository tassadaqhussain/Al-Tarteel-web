/**
 * Allowlist HTML sanitizer for email content. It never passes input markup
 * through: output is rebuilt from tokens, so only the tags, attributes and
 * style properties listed here can appear, and all other "<" are escaped.
 */

const TAGS = new Set([
  'a', 'b', 'blockquote', 'br', 'center', 'div', 'em', 'font', 'h1', 'h2', 'h3', 'h4', 'hr', 'i', 'img', 'li', 'ol',
  'p', 's', 'span', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
]);
const VOID = new Set(['br', 'hr', 'img']);
/** Elements removed together with everything inside them. */
const DROP = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'template', 'noscript', 'title', 'textarea', 'xmp',
  'frame', 'frameset', 'applet', 'form', 'select', 'noembed', 'plaintext',
]);

const GLOBAL_ATTRS = ['style', 'dir', 'align', 'title'];
const TAG_ATTRS: Record<string, string[]> = {
  a: ['href'],
  img: ['src', 'alt', 'width', 'height'],
  table: ['width', 'cellpadding', 'cellspacing', 'border', 'bgcolor', 'role'],
  td: ['width', 'colspan', 'rowspan', 'bgcolor', 'valign'],
  th: ['width', 'colspan', 'rowspan', 'bgcolor', 'valign'],
  font: ['color', 'size', 'face'],
};

const STYLE_PROPS = new Set([
  'background-color', 'border', 'border-bottom', 'border-collapse', 'border-color', 'border-left', 'border-radius',
  'border-right', 'border-style', 'border-top', 'border-width', 'color', 'direction', 'display', 'font-family',
  'font-size', 'font-style', 'font-weight', 'height', 'letter-spacing', 'line-height', 'margin', 'margin-bottom',
  'margin-left', 'margin-right', 'margin-top', 'max-width', 'padding', 'padding-bottom', 'padding-left',
  'padding-right', 'padding-top', 'text-align', 'text-decoration', 'text-transform', 'vertical-align', 'width',
]);

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', colon: ':', tab: '\t', newline: '\n' };

export function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (whole, body: string) => {
    if (body[0] !== '#') return ENTITIES[body.toLowerCase()] ?? whole;
    const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
  });
}

const escapeAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (v: string) =>
  v.replace(/&(?!(#\d+|#x[0-9a-f]+|[a-z]+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** http(s), mailto, tel, or a personalization variable. Everything else is rejected. */
export function safeUrl(raw: string, { image = false } = {}): string | null {
  // Browsers ignore control characters and whitespace inside a scheme.
  const value = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!value || value.length > 1000) return null;
  if (/^\{\{\s*[a-z_]+\s*\}\}([/?#][^\s"<>]*)?$/i.test(value)) return value;
  if (/[\s"<>\\]/.test(value.replace(/\{\{[^{}]*\}\}/g, ''))) return null;
  if (/^https?:\/\/[^/]/i.test(value)) return value;
  if (!image && /^(mailto|tel):/i.test(value)) return value;
  return null;
}

function safeStyle(raw: string): string {
  return raw
    .split(';')
    .map((decl) => {
      const at = decl.indexOf(':');
      if (at < 0) return '';
      const prop = decl.slice(0, at).trim().toLowerCase();
      const value = decl.slice(at + 1).replace(/!important/gi, '').trim();
      if (!STYLE_PROPS.has(prop) || !value || value.length > 200) return '';
      if (!/^[#a-z0-9\s.,%()'"-]+$/i.test(value) || /url\s*\(|expression|image/i.test(value)) return '';
      return `${prop}:${value.replace(/"/g, "'")}`;
    })
    .filter(Boolean)
    .join(';');
}

function attributes(tag: string, source: string): string {
  const allowed = new Set([...GLOBAL_ATTRS, ...(TAG_ATTRS[tag] ?? [])]);
  const seen = new Set<string>();
  let out = '';
  const re = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    const name = m[1].toLowerCase();
    if (!allowed.has(name) || seen.has(name)) continue;
    seen.add(name);
    let value = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
    if (name === 'href' || name === 'src') {
      const url = safeUrl(value, { image: name === 'src' });
      if (!url) continue;
      value = url;
    } else if (name === 'style') {
      value = safeStyle(value);
      if (!value) continue;
    } else if (name === 'dir') {
      if (!/^(ltr|rtl|auto)$/i.test(value)) continue;
    } else if (value.length > 300) {
      continue;
    }
    out += ` ${name}="${escapeAttr(value)}"`;
  }
  return out;
}

export function sanitizeHtml(input: string): string {
  const html = String(input ?? '').slice(0, 100_000).replace(/\u0000/g, '');
  const token = /<!--[\s\S]*?(?:-->|$)|<!\[?[^>]*>?|<\/?[a-z][^>"']*(?:(?:"[^"]*"|'[^']*')[^>"']*)*>|<|[^<]+/gi;
  const open: string[] = [];
  let dropping: string | null = null;
  let out = '';
  for (let m = token.exec(html); m; m = token.exec(html)) {
    const piece = m[0];
    const tag = /^<(\/?)([a-z][a-z0-9:-]*)([\s\S]*?)\/?>$/i.exec(piece);
    if (dropping) {
      if (tag && tag[1] && tag[2].toLowerCase() === dropping) dropping = null;
      continue;
    }
    if (piece.startsWith('<!')) continue;
    if (!tag) {
      out += escapeText(piece);
      continue;
    }
    const [, closing, rawName, rest] = tag;
    const name = rawName.toLowerCase();
    if (DROP.has(name)) {
      if (!closing && !piece.endsWith('/>')) dropping = name;
      continue;
    }
    if (!TAGS.has(name)) continue;
    if (closing) {
      const at = open.lastIndexOf(name);
      if (at < 0) continue;
      while (open.length > at) out += `</${open.pop()}>`;
      continue;
    }
    out += `<${name}${attributes(name, rest)}>`;
    if (!VOID.has(name)) open.push(name);
  }
  while (open.length) out += `</${open.pop()}>`;
  return out;
}

export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, url: string, label: string) => `${label} (${url})`)
      .replace(/<li[^>]*>/gi, '• ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|h[1-4]|li|div|tr|blockquote)>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/ /g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
