// Server-side video duration reader for MP4 (mvhd box) and WebM (EBML Duration).
// Pure byte parsing, usable in tests without binary fixtures.

export const MAX_VIDEO_DURATION_SECONDS = 60.0;

export type VideoDurationFailure = 'unknown_length' | 'too_long';
export type VideoDurationResult =
  | { ok: true; durationS: number }
  | { ok: false; reason: VideoDurationFailure };

function toBytes(input: Buffer | Uint8Array): Uint8Array {
  return input instanceof Uint8Array ? input : new Uint8Array(input);
}

function readU32(bytes: Uint8Array, offset: number): number | null {
  if (offset < 0 || offset + 4 > bytes.length) return null;
  return (
    bytes[offset]! * 0x1000000 +
    ((bytes[offset + 1]! << 16) |
      (bytes[offset + 2]! << 8) |
      bytes[offset + 3]!)
  );
}

function readU64(bytes: Uint8Array, offset: number): bigint | null {
  if (offset < 0 || offset + 8 > bytes.length) return null;
  let value = 0n;
  for (let i = 0; i < 8; i += 1) {
    value = (value << 8n) | BigInt(bytes[offset + i]!);
  }
  return value;
}

function readAscii(bytes: Uint8Array, offset: number, length: number): string | null {
  if (offset < 0 || offset + length > bytes.length) return null;
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += String.fromCharCode(bytes[offset + i]!);
  }
  return out;
}

type IsoBox = {
  type: string;
  contentStart: number;
  contentEnd: number;
  end: number;
};

function readIsoBox(bytes: Uint8Array, offset: number, limit: number): IsoBox | null {
  if (offset + 8 > limit) return null;
  const size32 = readU32(bytes, offset);
  const type = readAscii(bytes, offset + 4, 4);
  if (size32 === null || type === null) return null;
  let headerSize = 8;
  let size = size32;
  if (size32 === 1) {
    const size64 = readU64(bytes, offset + 8);
    if (size64 === null || size64 <= 0n || size64 > BigInt(Number.MAX_SAFE_INTEGER)) {
      return null;
    }
    size = Number(size64);
    headerSize = 16;
  } else if (size32 === 0) {
    size = limit - offset;
  }
  if (size < headerSize) return null;
  const end = offset + size;
  if (end > limit) {
    // A declared box that runs past the file is truncated; still expose the
    // readable part so an earlier complete mvhd can be parsed, otherwise fail.
    return {
      type,
      contentStart: offset + headerSize,
      contentEnd: limit,
      end: limit,
    };
  }
  return {
    type,
    contentStart: offset + headerSize,
    contentEnd: end,
    end,
  };
}

function parseMvhd(bytes: Uint8Array, box: IsoBox): number | null {
  const start = box.contentStart;
  if (start >= box.contentEnd) return null;
  const version = bytes[start]!;
  let timeScale: number | null;
  let duration: bigint | null;
  if (version === 0) {
    if (start + 20 > box.contentEnd) return null;
    timeScale = readU32(bytes, start + 12);
    const duration32 = readU32(bytes, start + 16);
    duration = duration32 === null ? null : BigInt(duration32);
  } else if (version === 1) {
    if (start + 32 > box.contentEnd) return null;
    timeScale = readU32(bytes, start + 20);
    duration = readU64(bytes, start + 24);
  } else {
    return null;
  }
  if (timeScale === null || timeScale <= 0 || duration === null) return null;
  if (duration <= 0n) return null;
  const seconds = Number(duration) / timeScale;
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return seconds;
}

export function parseMp4DurationSeconds(input: Buffer | Uint8Array): number | null {
  const bytes = toBytes(input);
  let offset = 0;
  let guard = 0;
  while (offset + 8 <= bytes.length && guard < 10000) {
    guard += 1;
    const box = readIsoBox(bytes, offset, bytes.length);
    if (!box) return null;
    if (box.type === 'moov') {
      let childOffset = box.contentStart;
      let childGuard = 0;
      while (childOffset + 8 <= box.contentEnd && childGuard < 10000) {
        childGuard += 1;
        const child = readIsoBox(bytes, childOffset, box.contentEnd);
        if (!child) return null;
        if (child.type === 'mvhd') {
          return parseMvhd(bytes, child);
        }
        if (child.end <= childOffset) return null;
        childOffset = child.end;
      }
      return null;
    }
    if (box.end <= offset) return null;
    offset = box.end;
  }
  return null;
}

type EbmlElement = {
  id: number;
  dataStart: number;
  dataEnd: number;
  next: number;
  unknownSize: boolean;
};

function readVint(bytes: Uint8Array, offset: number, keepMarker: boolean): {
  value: number;
  length: number;
  allOnes: boolean;
} | null {
  if (offset >= bytes.length) return null;
  const first = bytes[offset]!;
  if (first === 0) return null;
  let length = 1;
  let mask = 0x80;
  while (length <= 8 && (first & mask) === 0) {
    mask >>= 1;
    length += 1;
  }
  if (length > 8 || offset + length > bytes.length) return null;
  let value = keepMarker ? first : first & (mask - 1);
  let allOnes = keepMarker ? false : (first & (mask - 1)) === mask - 1;
  for (let i = 1; i < length; i += 1) {
    const byte = bytes[offset + i]!;
    if (!allOnes || !keepMarker) {
      if (value > Math.floor(Number.MAX_SAFE_INTEGER / 256)) {
        if (allOnes && byte === 0xff) continue;
        return null;
      }
    }
    value = value * 256 + byte;
    if (byte !== 0xff) allOnes = false;
  }
  if (allOnes && !keepMarker) {
    return { value: 0, length, allOnes: true };
  }
  if (!Number.isSafeInteger(value)) return null;
  return { value, length, allOnes };
}

function readEbmlElement(
  bytes: Uint8Array,
  offset: number,
  limit: number,
): EbmlElement | null {
  const idInfo = readVint(bytes, offset, true);
  if (!idInfo) return null;
  const sizeInfo = readVint(bytes, offset + idInfo.length, false);
  if (!sizeInfo) return null;
  const dataStart = offset + idInfo.length + sizeInfo.length;
  if (dataStart > limit) return null;
  const unknownSize = sizeInfo.allOnes;
  const dataEnd = unknownSize
    ? limit
    : Math.min(limit, dataStart + sizeInfo.value);
  return {
    id: idInfo.value,
    dataStart,
    dataEnd,
    next: unknownSize ? limit : dataEnd,
    unknownSize,
  };
}

function readUintBE(bytes: Uint8Array, start: number, end: number): number | null {
  const length = end - start;
  if (length <= 0 || length > 8) return null;
  let value = 0;
  for (let i = start; i < end; i += 1) {
    value = value * 256 + bytes[i]!;
  }
  return Number.isSafeInteger(value) ? value : null;
}

function readFloat(bytes: Uint8Array, start: number, end: number): number | null {
  const length = end - start;
  if (length === 4) {
    const view = new DataView(bytes.buffer, bytes.byteOffset + start, 4);
    return view.getFloat32(0, false);
  }
  if (length === 8) {
    const view = new DataView(bytes.buffer, bytes.byteOffset + start, 8);
    return view.getFloat64(0, false);
  }
  return null;
}

const EBML_ID_SEGMENT = 0x18538067;
const EBML_ID_INFO = 0x1549a966;
const EBML_ID_TIMESTAMP_SCALE = 0x2ad7b1;
const EBML_ID_DURATION = 0x4489;

function parseInfo(bytes: Uint8Array, start: number, end: number, unknownSize: boolean): number | null {
  let offset = start;
  let timestampScale = 1_000_000;
  let duration: number | null = null;
  let guard = 0;
  while (offset < end && guard < 10000) {
    guard += 1;
    const element = readEbmlElement(bytes, offset, end);
    if (!element) break;
    if (element.id === EBML_ID_TIMESTAMP_SCALE) {
      const scale = readUintBE(bytes, element.dataStart, element.dataEnd);
      if (scale !== null && scale > 0) timestampScale = scale;
    } else if (element.id === EBML_ID_DURATION) {
      duration = readFloat(bytes, element.dataStart, element.dataEnd);
    }
    if (element.next <= offset) break;
    offset = element.next;
    if (unknownSize && offset >= end) break;
  }
  if (duration === null || !Number.isFinite(duration) || duration <= 0) {
    return null;
  }
  const seconds = (duration * timestampScale) / 1_000_000_000;
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return seconds;
}

export function parseWebmDurationSeconds(input: Buffer | Uint8Array): number | null {
  const bytes = toBytes(input);
  let offset = 0;
  let guard = 0;
  while (offset < bytes.length && guard < 10000) {
    guard += 1;
    const element = readEbmlElement(bytes, offset, bytes.length);
    if (!element) return null;
    if (element.id === EBML_ID_SEGMENT) {
      let childOffset = element.dataStart;
      let childGuard = 0;
      while (childOffset < element.dataEnd && childGuard < 10000) {
        childGuard += 1;
        const child = readEbmlElement(bytes, childOffset, element.dataEnd);
        if (!child) return null;
        if (child.id === EBML_ID_INFO) {
          return parseInfo(bytes, child.dataStart, child.dataEnd, child.unknownSize);
        }
        if (child.next <= childOffset) return null;
        childOffset = child.next;
      }
      return null;
    }
    if (element.next <= offset) return null;
    offset = element.next;
  }
  return null;
}

function detectFormat(bytes: Uint8Array, format?: string): 'mp4' | 'webm' | null {
  const label = (format ?? '').toLowerCase();
  if (label.includes('webm')) return 'webm';
  if (label.includes('mp4') || label.includes('quicktime') || label.includes('mov')) {
    return 'mp4';
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return 'webm';
  }
  if (bytes.length >= 8 && readAscii(bytes, 4, 4) === 'ftyp') {
    return 'mp4';
  }
  return null;
}

export function parseVideoDuration(
  input: Buffer | Uint8Array,
  format?: string,
): number | null {
  const bytes = toBytes(input);
  const kind = detectFormat(bytes, format);
  if (kind === 'webm') return parseWebmDurationSeconds(bytes);
  if (kind === 'mp4') return parseMp4DurationSeconds(bytes);
  return null;
}

export function validateVideoDuration(
  input: Buffer | Uint8Array,
  format?: string,
): VideoDurationResult {
  const seconds = parseVideoDuration(input, format);
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) {
    return { ok: false, reason: 'unknown_length' };
  }
  if (seconds > MAX_VIDEO_DURATION_SECONDS) {
    return { ok: false, reason: 'too_long' };
  }
  return { ok: true, durationS: seconds };
}

export const readVideoDurationSeconds = parseVideoDuration;
export const parseVideoDurationSeconds = parseVideoDuration;
export const getVideoDurationSeconds = parseVideoDuration;
