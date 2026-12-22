import { describe, expect, it } from 'vitest';
import {
  parseMp4DurationSeconds,
  parseVideoDuration,
  parseWebmDurationSeconds,
  validateVideoDuration,
} from '@/modules/community/video-duration';

function box(type: string, content: Buffer): Buffer {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(8 + content.length, 0);
  header.write(type, 4, 'ascii');
  return Buffer.concat([header, content]);
}

function ftyp(): Buffer {
  const content = Buffer.alloc(16);
  content.write('isom', 0, 'ascii');
  content.writeUInt32BE(512, 4);
  content.write('isom', 8, 'ascii');
  content.write('mp42', 12, 'ascii');
  return box('ftyp', content);
}

function mvhd(seconds: number, version: 0 | 1 = 0): Buffer {
  if (version === 0) {
    const content = Buffer.alloc(24);
    content[0] = 0;
    content.writeUInt32BE(1000, 12);
    content.writeUInt32BE(seconds * 1000, 16);
    return box('mvhd', content);
  }
  const content = Buffer.alloc(36);
  content[0] = 1;
  content.writeUInt32BE(1000, 20);
  content.writeBigUInt64BE(BigInt(seconds * 1000), 24);
  return box('mvhd', content);
}

function mp4(seconds: number, version: 0 | 1 = 0): Buffer {
  return Buffer.concat([ftyp(), box('moov', mvhd(seconds, version)), box('mdat', Buffer.alloc(16))]);
}

function vintSize(value: number, length = 4): Buffer {
  const out = Buffer.alloc(length);
  let remaining = value;
  for (let i = length - 1; i >= 1; i -= 1) {
    out[i] = remaining & 0xff;
    remaining = Math.floor(remaining / 256);
  }
  out[0] = (1 << (8 - length)) | remaining;
  return out;
}

function unknownSize(length = 8): Buffer {
  const out = Buffer.alloc(length, 0xff);
  out[0] = (1 << (9 - length)) - 1;
  return out;
}

function uintElement(id: number[], value: number): Buffer {
  const bytes: number[] = [];
  let remaining = value;
  do {
    bytes.unshift(remaining & 0xff);
    remaining = Math.floor(remaining / 256);
  } while (remaining > 0);
  return Buffer.concat([
    Buffer.from(id),
    vintSize(bytes.length, 1),
    Buffer.from(bytes),
  ]);
}

function floatElement(id: number[], value: number): Buffer {
  const raw = Buffer.alloc(4);
  raw.writeFloatBE(value, 0);
  return Buffer.concat([Buffer.from(id), vintSize(4, 1), raw]);
}

function webm(options: {
  seconds?: number;
  noDuration?: boolean;
  timestampScale?: number;
  unknownSegment?: boolean;
}): Buffer {
  const ebmlHeader = Buffer.concat([
    Buffer.from([0x1a, 0x45, 0xdf, 0xa3]),
    vintSize(4, 1),
    Buffer.from('webm', 'ascii'),
  ]);
  const infoChildren: Buffer[] = [];
  if (options.timestampScale !== undefined) {
    infoChildren.push(
      uintElement([0x2a, 0xd7, 0xb1], options.timestampScale),
    );
  }
  if (!options.noDuration) {
    infoChildren.push(floatElement([0x44, 0x89], (options.seconds ?? 0) * 1000));
  }
  const infoContent = Buffer.concat(infoChildren);
  const info = Buffer.concat([
    Buffer.from([0x15, 0x49, 0xa9, 0x66]),
    vintSize(infoContent.length, 1),
    infoContent,
  ]);
  const segmentHeader = Buffer.from([0x18, 0x53, 0x80, 0x67]);
  const segmentSize = options.unknownSegment
    ? unknownSize(8)
    : vintSize(info.length, 4);
  const segment = Buffer.concat([segmentHeader, segmentSize, info]);
  return Buffer.concat([ebmlHeader, segment]);
}

describe('video duration parsing', () => {
  it('reads MP4 mvhd v0 and v1 and rejects over 60 seconds', () => {
    expect(parseMp4DurationSeconds(mp4(30))).toBeCloseTo(30, 3);
    expect(parseMp4DurationSeconds(mp4(60))).toBeCloseTo(60, 3);
    expect(parseMp4DurationSeconds(mp4(61, 1))).toBeCloseTo(61, 3);
    expect(validateVideoDuration(mp4(30), 'mp4')).toEqual({
      ok: true,
      durationS: 30,
    });
    expect(validateVideoDuration(mp4(60), 'mp4')).toEqual({
      ok: true,
      durationS: 60,
    });
    expect(validateVideoDuration(mp4(61), 'mp4')).toEqual({
      ok: false,
      reason: 'too_long',
    });
    expect(validateVideoDuration(mp4(61, 1), 'mp4')).toEqual({
      ok: false,
      reason: 'too_long',
    });
    const noMvhd = Buffer.concat([ftyp(), box('moov', Buffer.alloc(16))]);
    expect(parseMp4DurationSeconds(noMvhd)).toBeNull();
    expect(validateVideoDuration(noMvhd, 'mp4')).toEqual({
      ok: false,
      reason: 'unknown_length',
    });
    expect(validateVideoDuration(mp4(30).subarray(0, 40), 'mp4')).toEqual({
      ok: false,
      reason: 'unknown_length',
    });
  });

  it('reads WebM EBML duration with Info, unknown-size Segment and missing Duration', () => {
    expect(parseWebmDurationSeconds(webm({ seconds: 30 }))).toBeCloseTo(30, 2);
    expect(parseWebmDurationSeconds(webm({ seconds: 60 }))).toBeCloseTo(60, 2);
    expect(parseWebmDurationSeconds(webm({ seconds: 61 }))).toBeCloseTo(61, 2);
    expect(
      parseWebmDurationSeconds(
        webm({ seconds: 30, timestampScale: 2_000_000 }),
      ),
    ).toBeCloseTo(60, 2);
    expect(
      validateVideoDuration(webm({ seconds: 61 }), 'webm'),
    ).toEqual({ ok: false, reason: 'too_long' });
    expect(
      validateVideoDuration(webm({ noDuration: true }), 'webm'),
    ).toEqual({ ok: false, reason: 'unknown_length' });
    expect(
      parseWebmDurationSeconds(webm({ seconds: 30, unknownSegment: true })),
    ).toBeCloseTo(30, 2);
    expect(parseVideoDuration(webm({ seconds: 25 }))).toBeCloseTo(25, 2);
    expect(parseVideoDuration(mp4(25))).toBeCloseTo(25, 2);
    expect(
      validateVideoDuration(webm({ seconds: 20 }).subarray(0, 20), 'webm'),
    ).toEqual({ ok: false, reason: 'unknown_length' });
  });
});
