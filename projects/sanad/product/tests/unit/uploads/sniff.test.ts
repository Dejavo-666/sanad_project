import { describe, expect, it } from 'vitest';
import { sniffFileType, sniffFileTypeOrThrow } from '@/modules/uploads/sniff';
import {
  createHeicFixture,
  createHtmlDisguisedPayload,
  createM4aFixture,
  createMinimalGif,
  createMinimalPdf,
  createMovFixture,
  createMp3FrameFixture,
  createMp3Id3Fixture,
  createMp4Fixture,
  createOggFixture,
  createOpaquePng,
  createSmallJpeg,
  createSvgPayload,
  createWavFixture,
  createWebmFixture,
  createWebpImage,
} from '../../fixtures/uploads';

describe('sniffFileType', () => {
  it('detects all supported image, document, audio, and video formats from bytes', async () => {
    expect(sniffFileType(await createSmallJpeg())).toMatchObject({
      kind: 'image',
      mime: 'image/jpeg',
      format: 'jpeg',
    });
    expect(sniffFileType(await createOpaquePng())).toMatchObject({
      kind: 'image',
      mime: 'image/png',
      format: 'png',
    });
    expect(sniffFileType(await createWebpImage())).toMatchObject({
      kind: 'image',
      mime: 'image/webp',
      format: 'webp',
    });
    expect(sniffFileType(createMinimalGif())).toMatchObject({
      kind: 'image',
      mime: 'image/gif',
      format: 'gif',
    });
    expect(sniffFileType(createHeicFixture())).toMatchObject({
      kind: 'image',
      mime: 'image/heic',
      format: 'heic',
    });
    expect(sniffFileType(createMinimalPdf(1))).toMatchObject({
      kind: 'document',
      mime: 'application/pdf',
      format: 'pdf',
    });
    expect(sniffFileType(createWavFixture(64))).toMatchObject({
      kind: 'audio',
      mime: 'audio/wav',
      format: 'wav',
    });
    expect(sniffFileType(createMp3Id3Fixture())).toMatchObject({
      kind: 'audio',
      mime: 'audio/mpeg',
      format: 'mp3',
    });
    expect(sniffFileType(createMp3FrameFixture())).toMatchObject({
      kind: 'audio',
      mime: 'audio/mpeg',
      format: 'mp3',
    });
    expect(sniffFileType(createOggFixture())).toMatchObject({
      kind: 'audio',
      mime: 'audio/ogg',
      format: 'ogg',
    });
    expect(sniffFileType(createM4aFixture())).toMatchObject({
      kind: 'audio',
      mime: 'audio/mp4',
      format: 'm4a',
    });
    expect(sniffFileType(createMovFixture())).toMatchObject({
      kind: 'video',
      mime: 'video/quicktime',
      format: 'mov',
    });
  });

  it('uses intent=audio for WebM and MP4 containers', () => {
    const webm = createWebmFixture();
    expect(sniffFileType(webm)).toMatchObject({
      kind: 'video',
      mime: 'video/webm',
    });
    expect(sniffFileType(webm, { intent: 'audio' })).toMatchObject({
      kind: 'audio',
      mime: 'audio/webm',
    });

    const mp4 = createMp4Fixture();
    expect(sniffFileType(mp4)).toMatchObject({
      kind: 'video',
      mime: 'video/mp4',
    });
    expect(sniffFileType(mp4, { intent: 'audio' })).toMatchObject({
      kind: 'audio',
      mime: 'audio/mp4',
    });
  });

  it('rejects HTML, SVG, plain text, and unknown binary with unsupported_type', () => {
    const unsupported = [
      createHtmlDisguisedPayload(),
      createSvgPayload(),
      Buffer.from('Hello plain text', 'utf8'),
      Buffer.from([0x00, 0x01, 0x02, 0x03, 0x04, 0x05]),
      Buffer.alloc(0),
    ];

    for (const payload of unsupported) {
      expect(sniffFileType(payload)).toBeNull();
      let thrown: unknown = null;
      try {
        sniffFileTypeOrThrow(payload);
      } catch (error) {
        thrown = error;
      }
      expect(thrown).toMatchObject({
        code: 'unsupported_type',
        status: 415,
      });
    }
  });
});
