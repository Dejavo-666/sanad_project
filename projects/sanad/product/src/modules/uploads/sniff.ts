import 'server-only';
import { AppError } from '@/lib/errors';
import type { UploadIntent, UploadKind } from './types';

export type SniffedFormat =
  | 'jpeg'
  | 'png'
  | 'webp'
  | 'gif'
  | 'heic'
  | 'pdf'
  | 'wav'
  | 'mp3'
  | 'ogg'
  | 'webm'
  | 'mp4'
  | 'mov'
  | 'm4a';

export type SniffedFile = {
  kind: UploadKind;
  mime: string;
  ext: string;
  format: SniffedFormat;
};

export type SniffOptions = {
  intent?: UploadIntent;
};

const HEIC_MAJOR_BRANDS = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'hevm',
  'hevs',
]);

const HEIF_CONTAINER_BRANDS = new Set(['mif1', 'msf1']);

const M4A_BRANDS = new Set(['M4A ', 'M4B ']);

const MP4_BRANDS = new Set([
  'isom',
  'iso2',
  'iso3',
  'iso4',
  'iso5',
  'iso6',
  'mp41',
  'mp42',
  'avc1',
  'M4V ',
  '3gp4',
  '3gp5',
  '3gp6',
  'dash',
  'msnv',
  'mp71',
]);

function matchesBytes(
  bytes: Uint8Array,
  offset: number,
  expected: readonly number[],
): boolean {
  if (bytes.length < offset + expected.length) {
    return false;
  }
  for (let i = 0; i < expected.length; i += 1) {
    if (bytes[offset + i] !== expected[i]) {
      return false;
    }
  }
  return true;
}

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  if (bytes.length < start + length) {
    return '';
  }
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += String.fromCharCode(bytes[start + i] ?? 0);
  }
  return result;
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  if (bytes.length < offset + 4) {
    return 0;
  }
  return (
    ((bytes[offset] ?? 0) * 0x1000000) +
    (((bytes[offset + 1] ?? 0) << 16) |
      ((bytes[offset + 2] ?? 0) << 8) |
      (bytes[offset + 3] ?? 0))
  );
}

function containsAsciiToken(
  bytes: Uint8Array,
  start: number,
  end: number,
  token: string,
): boolean {
  const limit = Math.min(bytes.length, end);
  if (limit - start < token.length) {
    return false;
  }
  for (let i = start; i <= limit - token.length; i += 1) {
    let match = true;
    for (let j = 0; j < token.length; j += 1) {
      if (bytes[i + j] !== token.charCodeAt(j)) {
        match = false;
        break;
      }
    }
    if (match) {
      return true;
    }
  }
  return false;
}

function isMp3Header(bytes: Uint8Array): boolean {
  // ID3v2 tag header: "ID3", version < 0xFF, synchsafe size bytes (bit 7 == 0)
  if (
    bytes.length >= 10 &&
    bytes[0] === 0x49 &&
    bytes[1] === 0x44 &&
    bytes[2] === 0x33 &&
    (bytes[3] ?? 0xff) < 0xff &&
    (bytes[4] ?? 0xff) < 0xff &&
    ((bytes[6] ?? 0x80) & 0x80) === 0 &&
    ((bytes[7] ?? 0x80) & 0x80) === 0 &&
    ((bytes[8] ?? 0x80) & 0x80) === 0 &&
    ((bytes[9] ?? 0x80) & 0x80) === 0
  ) {
    return true;
  }

  // Raw MPEG Audio frame sync (11 set bits + valid version, layer, bitrate, sample rate)
  if (bytes.length >= 4 && bytes[0] === 0xff && ((bytes[1] ?? 0) & 0xe0) === 0xe0) {
    const versionBits = ((bytes[1] ?? 0) >> 3) & 0x03;
    const layerBits = ((bytes[1] ?? 0) >> 1) & 0x03;
    const bitrateBits = ((bytes[2] ?? 0) >> 4) & 0x0f;
    const sampleRateBits = ((bytes[2] ?? 0) >> 2) & 0x03;

    if (
      versionBits !== 0x01 &&
      layerBits !== 0x00 &&
      bitrateBits !== 0x00 &&
      bitrateBits !== 0x0f &&
      sampleRateBits !== 0x03
    ) {
      return true;
    }
  }

  return false;
}

function sniffIsoBmff(
  bytes: Uint8Array,
  intent?: UploadIntent,
): SniffedFile | null {
  if (bytes.length < 12 || readAscii(bytes, 4, 4) !== 'ftyp') {
    return null;
  }

  const declaredBoxSize = readUint32BE(bytes, 0);
  const boxEnd =
    declaredBoxSize >= 12
      ? Math.min(bytes.length, declaredBoxSize, 128)
      : Math.min(bytes.length, 64);

  const majorBrand = readAscii(bytes, 8, 4);
  const compatibleBrands: string[] = [];
  for (let offset = 16; offset + 4 <= boxEnd; offset += 4) {
    compatibleBrands.push(readAscii(bytes, offset, 4));
  }

  if (HEIC_MAJOR_BRANDS.has(majorBrand)) {
    return {
      kind: 'image',
      mime: 'image/heic',
      ext: 'heic',
      format: 'heic',
    };
  }

  if (HEIF_CONTAINER_BRANDS.has(majorBrand)) {
    const hasAvif = compatibleBrands.includes('avif') || compatibleBrands.includes('avis');
    const hasHeic = compatibleBrands.some((b) => HEIC_MAJOR_BRANDS.has(b));
    if (hasHeic || !hasAvif) {
      return {
        kind: 'image',
        mime: 'image/heic',
        ext: 'heic',
        format: 'heic',
      };
    }
    return null;
  }

  if (compatibleBrands.some((b) => HEIC_MAJOR_BRANDS.has(b))) {
    return {
      kind: 'image',
      mime: 'image/heic',
      ext: 'heic',
      format: 'heic',
    };
  }

  if (M4A_BRANDS.has(majorBrand)) {
    return {
      kind: 'audio',
      mime: 'audio/mp4',
      ext: 'm4a',
      format: 'm4a',
    };
  }

  if (majorBrand === 'qt  ') {
    if (intent === 'audio') {
      return {
        kind: 'audio',
        mime: 'audio/mp4',
        ext: 'm4a',
        format: 'mp4',
      };
    }
    return {
      kind: 'video',
      mime: 'video/quicktime',
      ext: 'mov',
      format: 'mov',
    };
  }

  if (
    MP4_BRANDS.has(majorBrand) ||
    compatibleBrands.some((b) => MP4_BRANDS.has(b))
  ) {
    if (intent === 'audio') {
      return {
        kind: 'audio',
        mime: 'audio/mp4',
        ext: 'm4a',
        format: 'mp4',
      };
    }
    return {
      kind: 'video',
      mime: 'video/mp4',
      ext: 'mp4',
      format: 'mp4',
    };
  }

  if (compatibleBrands.some((b) => M4A_BRANDS.has(b))) {
    return {
      kind: 'audio',
      mime: 'audio/mp4',
      ext: 'm4a',
      format: 'm4a',
    };
  }

  return null;
}

export function sniffFileType(
  bytes: Uint8Array,
  options: SniffOptions = {},
): SniffedFile | null {
  if (bytes.length < 4) {
    return null;
  }

  // JPEG: FF D8 FF
  if (matchesBytes(bytes, 0, [0xff, 0xd8, 0xff])) {
    return {
      kind: 'image',
      mime: 'image/jpeg',
      ext: 'jpg',
      format: 'jpeg',
    };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    matchesBytes(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  ) {
    return {
      kind: 'image',
      mime: 'image/png',
      ext: 'png',
      format: 'png',
    };
  }

  // GIF: GIF87a or GIF89a
  if (
    matchesBytes(bytes, 0, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    matchesBytes(bytes, 0, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return {
      kind: 'image',
      mime: 'image/gif',
      ext: 'gif',
      format: 'gif',
    };
  }

  // RIFF containers: WebP and WAV
  if (matchesBytes(bytes, 0, [0x52, 0x49, 0x46, 0x46]) && bytes.length >= 12) {
    if (matchesBytes(bytes, 8, [0x57, 0x45, 0x42, 0x50])) {
      return {
        kind: 'image',
        mime: 'image/webp',
        ext: 'webp',
        format: 'webp',
      };
    }
    if (matchesBytes(bytes, 8, [0x57, 0x41, 0x56, 0x45])) {
      return {
        kind: 'audio',
        mime: 'audio/wav',
        ext: 'wav',
        format: 'wav',
      };
    }
  }

  // PDF: %PDF-
  if (matchesBytes(bytes, 0, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return {
      kind: 'document',
      mime: 'application/pdf',
      ext: 'pdf',
      format: 'pdf',
    };
  }

  // OGG: OggS
  if (matchesBytes(bytes, 0, [0x4f, 0x67, 0x67, 0x53])) {
    return {
      kind: 'audio',
      mime: 'audio/ogg',
      ext: 'ogg',
      format: 'ogg',
    };
  }

  // WebM (EBML header 1A 45 DF A3 with DocType "webm")
  if (
    matchesBytes(bytes, 0, [0x1a, 0x45, 0xdf, 0xa3]) &&
    containsAsciiToken(bytes, 4, 64, 'webm')
  ) {
    if (options.intent === 'audio') {
      return {
        kind: 'audio',
        mime: 'audio/webm',
        ext: 'webm',
        format: 'webm',
      };
    }
    return {
      kind: 'video',
      mime: 'video/webm',
      ext: 'webm',
      format: 'webm',
    };
  }

  // ISO BMFF: HEIC/HEIF, M4A, MOV, MP4
  const isoMatch = sniffIsoBmff(bytes, options.intent);
  if (isoMatch) {
    return isoMatch;
  }

  // MP3: ID3v2 or MPEG frame sync
  if (isMp3Header(bytes)) {
    return {
      kind: 'audio',
      mime: 'audio/mpeg',
      ext: 'mp3',
      format: 'mp3',
    };
  }

  return null;
}

export function sniffFileTypeOrThrow(
  bytes: Uint8Array,
  options: SniffOptions = {},
): SniffedFile {
  const detected = sniffFileType(bytes, options);
  if (!detected) {
    throw new AppError('unsupported_type', 415);
  }
  return detected;
}
