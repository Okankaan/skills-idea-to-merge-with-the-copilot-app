const slugCharacters = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const storedSlugPattern = /^mona-[0-9a-zA-Z]{4,8}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/\//, '')}`;

  try {
    const url = new URL(candidate);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function generateSlug() {
  const bytes = new Uint8Array(6);

  try {
    globalThis.crypto.getRandomValues(bytes);
  } catch {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  const suffix = Array.from(bytes, (byte) => slugCharacters[byte % slugCharacters.length]).join('');
  return `mona-${suffix}`;
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.length === 0) return [];

  let parsed;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return [];

    const url = normalizeUrl(entry.url);
    if (!url || typeof entry.slug !== 'string' || !storedSlugPattern.test(entry.slug)) {
      return [];
    }

    return [{ url, slug: entry.slug }];
  });
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}
