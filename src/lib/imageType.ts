export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** The image type read from the file's first bytes; the browser-supplied type can't be trusted. */
export function imageExtension(bytes: Uint8Array) {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x89, 0x50, 0x4e, 0x47)) return 'png';
  if (starts(0xff, 0xd8, 0xff)) return 'jpg';
  // RIFF....WEBP
  if (starts(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') {
    return 'webp';
  }
  return null;
}
