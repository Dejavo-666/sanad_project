import { createTestDb, type Db } from '@/db/client';
import { resetStorageForTests, setStorageForTests, type Storage } from '@/server/storage';
import { makeTempStorage } from '../../community/helpers';

export async function withCommunityDb(
  run: (fixture: { db: Db; storage: Storage; dir: string }) => Promise<void>,
): Promise<void> {
  const db = await createTestDb();
  const temp = await makeTempStorage();
  setStorageForTests(temp.storage);
  try {
    await run({ db, storage: temp.storage, dir: temp.dir });
  } finally {
    resetStorageForTests();
    await temp.cleanup();
  }
}

function isoBox(type: string, content: Buffer, force64 = false): Buffer {
  if (force64) {
    const header = Buffer.alloc(16);
    header.writeUInt32BE(1, 0);
    header.write(type, 4, 'ascii');
    header.writeBigUInt64BE(BigInt(16 + content.length), 8);
    return Buffer.concat([header, content]);
  }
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
  return isoBox('ftyp', content);
}

function mvhd(seconds: number, version: 0 | 1): Buffer {
  if (version === 0) {
    const content = Buffer.alloc(24);
    content[0] = 0;
    content.writeUInt32BE(1000, 12);
    content.writeUInt32BE(Math.round(seconds * 1000), 16);
    return isoBox('mvhd', content);
  }
  const content = Buffer.alloc(36);
  content[0] = 1;
  content.writeUInt32BE(1000, 20);
  content.writeBigUInt64BE(BigInt(Math.round(seconds * 1000)), 24);
  return isoBox('mvhd', content);
}

export function makeMp4(
  seconds: number,
  options: {
    version?: 0 | 1;
    box64?: boolean;
    includeMdatFirst?: boolean;
    noMvhd?: boolean;
  } = {},
): Buffer {
  const mvhdBox = mvhd(seconds, options.version ?? 0);
  const moov = options.noMvhd
    ? isoBox('moov', Buffer.alloc(16))
    : isoBox('moov', mvhdBox, options.box64 === true);
  const mdat = isoBox('mdat', Buffer.alloc(16));
  return options.includeMdatFirst
    ? Buffer.concat([ftyp(), mdat, moov])
    : Buffer.concat([ftyp(), moov, mdat]);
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

function floatElement(id: number[], value: number, bytes: 4 | 8): Buffer {
  const raw = Buffer.alloc(bytes);
  if (bytes === 4) {
    raw.writeFloatBE(value, 0);
  } else {
    raw.writeDoubleBE(value, 0);
  }
  return Buffer.concat([Buffer.from(id), vintSize(bytes, 1), raw]);
}

export function makeWebm(
  options: {
    seconds?: number;
    noDuration?: boolean;
    timestampScale?: number;
    unknownSegment?: boolean;
    floatBytes?: 4 | 8;
    rawDuration?: Buffer;
    voidBeforeInfo?: boolean;
  } = {},
): Buffer {
  const ebmlHeader = Buffer.concat([
    Buffer.from([0x1a, 0x45, 0xdf, 0xa3]),
    vintSize(4, 1),
    Buffer.from('webm', 'ascii'),
  ]);
  const infoChildren: Buffer[] = [];
  if (options.timestampScale !== undefined) {
    infoChildren.push(uintElement([0x2a, 0xd7, 0xb1], options.timestampScale));
  }
  if (!options.noDuration) {
    infoChildren.push(
      options.rawDuration
        ? Buffer.concat([
            Buffer.from([0x44, 0x89]),
            vintSize(options.rawDuration.length, 1),
            options.rawDuration,
          ])
        : floatElement(
            [0x44, 0x89],
            (options.seconds ?? 0) * 1000,
            options.floatBytes ?? 4,
          ),
    );
  }
  const infoContent = Buffer.concat(infoChildren);
  const info = Buffer.concat([
    Buffer.from([0x15, 0x49, 0xa9, 0x66]),
    vintSize(infoContent.length, 1),
    infoContent,
  ]);
  const voidElement = Buffer.concat([
    Buffer.from([0xec]),
    vintSize(2, 1),
    Buffer.from([0x00, 0x00]),
  ]);
  const segmentContent = options.voidBeforeInfo
    ? Buffer.concat([voidElement, info])
    : info;
  const segmentHeader = Buffer.from([0x18, 0x53, 0x80, 0x67]);
  const segmentSize = options.unknownSegment
    ? unknownSize(8)
    : vintSize(segmentContent.length, 4);
  const segment = Buffer.concat([segmentHeader, segmentSize, segmentContent]);
  return Buffer.concat([ebmlHeader, segment]);
}

export function makeRawFloatBytes(value: number, bytes: 4 | 8): Buffer {
  const raw = Buffer.alloc(bytes);
  if (bytes === 4) {
    raw.writeFloatBE(value, 0);
  } else {
    raw.writeDoubleBE(value, 0);
  }
  return raw;
}
