import { describe, expect, it } from 'vitest';
import { createUpload } from '@/modules/uploads/service';
import {
  createPost,
  parseMp4DurationSeconds,
  parseWebmDurationSeconds,
  uploadCommunityVideo,
  validateVideoDuration,
} from '@/modules/community/service';
import { createSmallJpeg } from '../../../fixtures/uploads';
import {
  createTestImageUpload,
  seedProfile,
  seedUser,
} from '../../community/helpers';
import {
  makeMp4,
  makeRawFloatBytes,
  makeWebm,
  withCommunityDb,
} from './helpers';

describe('senior community video duration parsing', () => {
  it('reads MP4 mvhd versions and 64-bit box sizes and refuses unknown or overlong files', () => {
    expect(parseMp4DurationSeconds(makeMp4(30))).toBeCloseTo(30, 3);
    expect(parseMp4DurationSeconds(makeMp4(30, { version: 1 }))).toBeCloseTo(30, 3);
    expect(parseMp4DurationSeconds(makeMp4(30, { box64: true }))).toBeCloseTo(30, 3);
    expect(parseMp4DurationSeconds(makeMp4(30, { includeMdatFirst: true }))).toBeCloseTo(30, 3);
    expect(validateVideoDuration(makeMp4(30), 'mp4')).toEqual({ ok: true, durationS: 30 });
    expect(validateVideoDuration(makeMp4(60), 'mp4')).toEqual({ ok: true, durationS: 60 });
    expect(validateVideoDuration(makeMp4(61), 'mp4')).toEqual({
      ok: false,
      reason: 'too_long',
    });
    expect(validateVideoDuration(makeMp4(61, { version: 1 }), 'mp4')).toEqual({
      ok: false,
      reason: 'too_long',
    });
    expect(validateVideoDuration(makeMp4(0), 'mp4')).toEqual({
      ok: false,
      reason: 'unknown_length',
    });
    expect(parseMp4DurationSeconds(makeMp4(30, { noMvhd: true }))).toBeNull();
    expect(parseMp4DurationSeconds(makeMp4(30).subarray(0, 40))).toBeNull();
    expect(parseMp4DurationSeconds(Buffer.from([0, 1, 2, 3]))).toBeNull();
  });

  it('reads WebM Duration in 4 or 8 bytes, honours TimestampScale and rejects bad values', () => {
    expect(parseWebmDurationSeconds(makeWebm({ seconds: 30 }))).toBeCloseTo(30, 2);
    expect(parseWebmDurationSeconds(makeWebm({ seconds: 30, floatBytes: 8 }))).toBeCloseTo(30, 2);
    expect(
      parseWebmDurationSeconds(makeWebm({ seconds: 30, timestampScale: 2_000_000 })),
    ).toBeCloseTo(60, 2);
    expect(
      parseWebmDurationSeconds(makeWebm({ seconds: 30, unknownSegment: true })),
    ).toBeCloseTo(30, 2);
    expect(
      parseWebmDurationSeconds(makeWebm({ seconds: 30, voidBeforeInfo: true })),
    ).toBeCloseTo(30, 2);
    expect(validateVideoDuration(makeWebm({ seconds: 60 }), 'webm')).toEqual({
      ok: true,
      durationS: 60,
    });
    expect(validateVideoDuration(makeWebm({ seconds: 61 }), 'webm')).toEqual({
      ok: false,
      reason: 'too_long',
    });
    expect(validateVideoDuration(makeWebm({ noDuration: true }), 'webm')).toEqual({
      ok: false,
      reason: 'unknown_length',
    });
    expect(validateVideoDuration(makeWebm({ seconds: 0 }), 'webm')).toEqual({
      ok: false,
      reason: 'unknown_length',
    });
    for (const raw of [
      makeRawFloatBytes(Number.NaN, 4),
      makeRawFloatBytes(-5, 4),
      makeRawFloatBytes(Number.POSITIVE_INFINITY, 8),
    ]) {
      expect(validateVideoDuration(makeWebm({ rawDuration: raw }), 'webm')).toEqual({
        ok: false,
        reason: 'unknown_length',
      });
    }
    expect(parseWebmDurationSeconds(makeWebm({ seconds: 20 }).subarray(0, 20))).toBeNull();
  });
});

describe('senior community video uploads and posts', () => {
  it('uploads valid MP4 and WebM clips with a poster and refuses wrong, missing or long files', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-video@example.com', name: 'Rana Video' });
      const poster = await createSmallJpeg(80, 60);
      const mp4 = await uploadCommunityVideo(
        rana.id,
        {
          data: makeMp4(60),
          posterData: poster,
          originalName: 'leaking-mixer.mp4',
          mimeType: 'video/mp4',
        },
        { db, storage },
      );
      expect(mp4.durationS).toBe(60);
      expect(mp4.video.mime).toBe('video/mp4');
      expect(mp4.video.kind).toBe('video');
      expect(mp4.poster.kind).toBe('image');
      expect(mp4.videoUploadId).toBe(mp4.video.id);

      const webm = await uploadCommunityVideo(
        rana.id,
        {
          data: makeWebm({ seconds: 30 }),
          posterData: poster,
          originalName: 'shower-mixer.webm',
          mimeType: 'video/webm',
        },
        { db, storage },
      );
      expect(webm.durationS).toBeCloseTo(30, 2);
      expect(webm.video.mime).toBe('video/webm');

      await expect(
        uploadCommunityVideo(
          rana.id,
          {
            data: makeMp4(61),
            posterData: poster,
            originalName: 'too-long.mp4',
            mimeType: 'video/mp4',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
        details: { detail: 'too_long' },
      });
      await expect(
        uploadCommunityVideo(
          rana.id,
          {
            data: makeMp4(30),
            posterData: null,
            originalName: 'missing-poster.mp4',
            mimeType: 'video/mp4',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
        details: { detail: 'poster_needed' },
      });
      await expect(
        uploadCommunityVideo(
          rana.id,
          {
            data: makeMp4(30),
            posterData: poster,
            originalName: 'quicktime.mov',
            mimeType: 'video/quicktime',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'unsupported_type',
        status: 415,
        details: { detail: 'wrong_type' },
      });
      await expect(
        uploadCommunityVideo(
          rana.id,
          {
            data: Buffer.from('this is not a video file'),
            posterData: poster,
            originalName: 'notes.mp4',
            mimeType: 'video/mp4',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({ code: 'unsupported_type', status: 415 });
      await expect(
        uploadCommunityVideo(
          rana.id,
          {
            data: makeMp4(30, { noMvhd: true }),
            posterData: poster,
            originalName: 'no-duration.mp4',
            mimeType: 'video/mp4',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
        details: { detail: 'unknown_length' },
      });
    });
  });

  it('refuses to post a 61-second video whose stored upload duration was supplied as 30', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-bypass@example.com', name: 'Rana Bypass' });
      await seedProfile(db, rana.id, { handle: 'rana-bypass', displayName: 'Rana Fixes' });
      const video = await createUpload(
        {
          userId: rana.id,
          data: makeMp4(61),
          originalName: 'mixer-clip.mp4',
          durationS: 30,
        },
        { db, storage },
      );
      const posterUploadId = await createTestImageUpload(db, storage, rana.id);
      await expect(
        createPost(
          rana.id,
          {
            kind: 'video',
            title: 'Shows the leaking kitchen mixer valve',
            audience: 'everyone',
            videoDescription: 'A short clip showing the mixer valve leaking under the sink.',
            videoUploadId: video.id,
            posterUploadId,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'too_long' },
      });
    });
  });

  it('accepts a positive sub-second clip all the way through upload and posting', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-short@example.com', name: 'Rana Short' });
      await seedProfile(db, rana.id, { handle: 'rana-short', displayName: 'Rana Fixes' });
      const poster = await createSmallJpeg(80, 60);
      const uploaded = await uploadCommunityVideo(
        rana.id,
        {
          data: makeMp4(0.4),
          posterData: poster,
          originalName: 'quick-clip.mp4',
          mimeType: 'video/mp4',
        },
        { db, storage },
      );
      expect(uploaded.durationS).toBeCloseTo(0.4, 2);
      const created = await createPost(
        rana.id,
        {
          kind: 'video',
          title: 'Quick look at the new mixer cartridge',
          audience: 'everyone',
          videoDescription: 'A very short clip of the new mixer cartridge before fitting.',
          videoUploadId: uploaded.videoUploadId,
          posterUploadId: uploaded.posterUploadId,
        },
        { db, storage },
      );
      expect(created.status).toBe('pending');
      expect(created.kind).toBe('video');
      expect(created.videoDescription).toBe(
        'A very short clip of the new mixer cartridge before fitting.',
      );
      expect(created.media.map((item) => item.role).sort()).toEqual(['poster', 'video']);
    });
  });

  it('requires the uploader to own the video and poster and limits the video description', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-own@example.com', name: 'Rana Owner' });
      const omar = await seedUser(db, { email: 'omar-own@example.com', name: 'Omar Owner' });
      await seedProfile(db, rana.id, { handle: 'rana-own', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-own', displayName: 'Omar Fixes' });
      const poster = await createSmallJpeg(80, 60);
      const uploaded = await uploadCommunityVideo(
        rana.id,
        {
          data: makeMp4(30),
          posterData: poster,
          originalName: 'owned-clip.mp4',
          mimeType: 'video/mp4',
        },
        { db, storage },
      );
      await expect(
        createPost(
          omar.id,
          {
            kind: 'video',
            title: 'Using another person upload',
            audience: 'everyone',
            videoDescription: 'This should not be allowed for a different uploader.',
            videoUploadId: uploaded.videoUploadId,
            posterUploadId: uploaded.posterUploadId,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'video_required' },
      });
      await expect(
        createPost(
          rana.id,
          {
            kind: 'video',
            title: 'Too short description clip',
            audience: 'everyone',
            videoDescription: 'short',
            videoUploadId: uploaded.videoUploadId,
            posterUploadId: uploaded.posterUploadId,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'video_description_needed' },
      });
      await expect(
        createPost(
          rana.id,
          {
            kind: 'video',
            title: 'Too long description clip',
            audience: 'everyone',
            videoDescription: 'ش'.repeat(1001),
            videoUploadId: uploaded.videoUploadId,
            posterUploadId: uploaded.posterUploadId,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'video_description_needed' },
      });
      const imageUploadId = await createTestImageUpload(db, storage, rana.id);
      await expect(
        createPost(
          rana.id,
          {
            kind: 'video',
            title: 'Image file passed as the video',
            audience: 'everyone',
            videoDescription: 'A valid long description that is over ten characters.',
            videoUploadId: imageUploadId,
            posterUploadId: uploaded.posterUploadId,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'video_required' },
      });
    });
  });
});
