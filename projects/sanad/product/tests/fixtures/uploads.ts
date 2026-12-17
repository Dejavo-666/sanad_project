import zlib from 'node:zlib';
import sharp from 'sharp';

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = (CRC32_TABLE[(c ^ (bytes[i] ?? 0)) & 0xff] ?? 0) ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type: string, data: Buffer): Buffer {
  const typeBytes = Buffer.from(type, 'ascii');
  const lenBytes = Buffer.alloc(4);
  lenBytes.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crcBytes = Buffer.alloc(4);
  crcBytes.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBytes, typeBytes, data, crcBytes]);
}

export async function createJpegWithGpsAndOrientation(): Promise<Buffer> {
  const base = await sharp({
    create: {
      width: 80,
      height: 40,
      channels: 3,
      background: { r: 11, g: 85, b: 99 },
    },
  })
    .jpeg({ quality: 90 })
    .toBuffer();

  const withExif = await sharp(base)
    .withExif({
      IFD0: {
        Make: 'SanadTestCam',
        Model: 'Workshop-GPS-1',
      },
      IFD3: {
        GPSLatitudeRef: 'N',
        GPSLatitude: '31/1 57/1 0/1',
        GPSLongitudeRef: 'E',
        GPSLongitude: '35/1 55/1 0/1',
      },
    })
    .jpeg({ quality: 90 })
    .toBuffer();

  return sharp(withExif)
    .withMetadata({ orientation: 6 })
    .jpeg({ quality: 90 })
    .toBuffer();
}

export async function createSmallJpeg(
  width = 120,
  height = 90,
  color: { r: number; g: number; b: number } = { r: 194, g: 65, b: 12 },
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: color,
    },
  })
    .jpeg({ quality: 85 })
    .toBuffer();
}

export async function createTransparentPng(
  width = 64,
  height = 64,
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 11, g: 85, b: 99, alpha: 0.5 },
    },
  })
    .png()
    .toBuffer();
}

export async function createOpaquePng(
  width = 64,
  height = 64,
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 20, g: 33, b: 43 },
    },
  })
    .png()
    .toBuffer();
}

export async function createWebpImage(
  width = 64,
  height = 48,
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 27, g: 122, b: 67 },
    },
  })
    .webp({ quality: 80 })
    .toBuffer();
}

export function createMinimalGif(): Buffer {
  // Valid 1x1 GIF89a
  return Buffer.from([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x80, 0x00,
    0x00, 0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0x2c, 0x00, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44, 0x01, 0x00, 0x3b,
  ]);
}

export function createOversizedDimensionPng(
  width = 10_000,
  height = 10_000,
): Buffer {
  const signature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // RGB color type
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  const ihdr = makePngChunk('IHDR', ihdrData);
  const idat = makePngChunk('IDAT', zlib.deflateSync(Buffer.alloc(30_001)));
  const iend = makePngChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([signature, ihdr, idat, iend]);
}

export function createOversizedJpegPayload(
  sizeBytes = 21 * 1024 * 1024,
): Buffer {
  const buf = Buffer.alloc(sizeBytes);
  // JPEG SOI + APP0 marker so sniffing identifies image/jpeg
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xe0;
  return buf;
}

export function createHeicFixture(): Buffer {
  const buf = Buffer.alloc(24);
  buf.writeUInt32BE(24, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write('heic', 8, 'ascii');
  buf.writeUInt32BE(0, 12);
  buf.write('mif1', 16, 'ascii');
  buf.write('heic', 20, 'ascii');
  return buf;
}

export function createMinimalPdf(pageCount = 2): Buffer {
  const parts: string[] = ['%PDF-1.4\n'];
  const offsets: number[] = [];
  let cursor = Buffer.byteLength(parts[0] ?? '', 'latin1');

  const addObject = (num: number, body: string) => {
    offsets.push(cursor);
    const chunk = `${num} 0 obj\n${body}\nendobj\n`;
    parts.push(chunk);
    cursor += Buffer.byteLength(chunk, 'latin1');
  };

  addObject(1, '<< /Type /Catalog /Pages 2 0 R >>');

  const kidRefs: string[] = [];
  for (let i = 0; i < pageCount; i += 1) {
    kidRefs.push(`${3 + i} 0 R`);
  }
  addObject(
    2,
    `<< /Type /Pages /Kids [${kidRefs.join(' ')}] /Count ${pageCount} >>`,
  );

  for (let i = 0; i < pageCount; i += 1) {
    addObject(
      3 + i,
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>',
    );
  }

  const xrefOffset = cursor;
  const totalObjects = 2 + pageCount;
  const xrefLines = [
    `xref\n0 ${totalObjects + 1}\n`,
    '0000000000 65535 f \n',
    ...offsets.map((off) => `${String(off).padStart(10, '0')} 00000 n \n`),
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\n`,
    `startxref\n${xrefOffset}\n%%EOF\n`,
  ];
  parts.push(...xrefLines);

  return Buffer.from(parts.join(''), 'latin1');
}

export function createPasswordProtectedPdf(): Buffer {
  const parts: string[] = ['%PDF-1.4\n'];
  const offsets: number[] = [];
  let cursor = Buffer.byteLength(parts[0] ?? '', 'latin1');

  const addObject = (num: number, body: string) => {
    offsets.push(cursor);
    const chunk = `${num} 0 obj\n${body}\nendobj\n`;
    parts.push(chunk);
    cursor += Buffer.byteLength(chunk, 'latin1');
  };

  addObject(1, '<< /Type /Catalog /Pages 2 0 R >>');
  addObject(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  addObject(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>');
  addObject(
    4,
    '<< /Filter /Standard /V 1 /R 2 /Length 40 /O <0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20> /U <2122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f40> /P -4 >>',
  );

  const xrefOffset = cursor;
  const xrefLines = [
    'xref\n0 5\n',
    '0000000000 65535 f \n',
    ...offsets.map((off) => `${String(off).padStart(10, '0')} 00000 n \n`),
    'trailer\n<< /Size 5 /Root 1 0 R /Encrypt 4 0 R /ID [<00112233445566778899aabbccddeeff> <00112233445566778899aabbccddeeff>] >>\n',
    `startxref\n${xrefOffset}\n%%EOF\n`,
  ];
  parts.push(...xrefLines);

  return Buffer.from(parts.join(''), 'latin1');
}

export function createBrokenPdf(): Buffer {
  return Buffer.from('%PDF-1.4\nnot-a-valid-pdf-stream-at-all\n%%EOF\n', 'utf8');
}

export function createWavFixture(payloadBytes = 1024): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + payloadBytes, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(8000, 24); // sample rate
  header.writeUInt32LE(8000, 28); // byte rate
  header.writeUInt16LE(1, 32); // block align
  header.writeUInt16LE(8, 34); // bits per sample
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(payloadBytes, 40);

  const payload = Buffer.alloc(payloadBytes);
  for (let i = 0; i < payloadBytes; i += 1) {
    payload[i] = i % 256;
  }

  return Buffer.concat([header, payload]);
}

export function createMp3Id3Fixture(): Buffer {
  return Buffer.from([
    0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xff, 0xfb,
    0x90, 0x00, 0x00, 0x00,
  ]);
}

export function createMp3FrameFixture(): Buffer {
  return Buffer.from([0xff, 0xfb, 0x90, 0x00, 0x00, 0x00, 0x00, 0x00]);
}

export function createOggFixture(): Buffer {
  return Buffer.from([
    0x4f, 0x67, 0x67, 0x53, 0x00, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
  ]);
}

export function createWebmFixture(): Buffer {
  return Buffer.concat([
    Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0x42, 0x82, 0x84]),
    Buffer.from('webm', 'ascii'),
    Buffer.from([0x42, 0x87, 0x81, 0x02]),
  ]);
}

export function createMp4Fixture(): Buffer {
  const buf = Buffer.alloc(24);
  buf.writeUInt32BE(24, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write('isom', 8, 'ascii');
  buf.writeUInt32BE(512, 12);
  buf.write('isom', 16, 'ascii');
  buf.write('mp42', 20, 'ascii');
  return buf;
}

export function createMovFixture(): Buffer {
  const buf = Buffer.alloc(20);
  buf.writeUInt32BE(20, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write('qt  ', 8, 'ascii');
  buf.writeUInt32BE(0, 12);
  buf.write('qt  ', 16, 'ascii');
  return buf;
}

export function createM4aFixture(): Buffer {
  const buf = Buffer.alloc(20);
  buf.writeUInt32BE(20, 0);
  buf.write('ftyp', 4, 'ascii');
  buf.write('M4A ', 8, 'ascii');
  buf.writeUInt32BE(0, 12);
  buf.write('M4A ', 16, 'ascii');
  return buf;
}

export function createHtmlDisguisedPayload(): Buffer {
  return Buffer.from(
    '<!DOCTYPE html><html><body><script>alert("xss")</script></body></html>',
    'utf8',
  );
}

export function createSvgPayload(): Buffer {
  return Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    'utf8',
  );
}
