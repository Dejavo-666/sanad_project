import { describe, expect, it } from 'vitest';
import { lessonPictureViewerImage } from '@/modules/academy/lesson-picture-viewer';
import type { Picture } from '@/modules/academy/types';

const basePicture: Picture = {
  brief: 'Close view of a dry hand pointing at a coolant reservoir on a cold engine.',
  alt: 'Hand pointing at the coolant reservoir.',
  uploadId: 'upload-123',
  credit: 'ai_illustration',
};

describe('lesson picture viewer image', () => {
  it('returns the full-size upload image with caption and credit on separate lines', () => {
    const image = lessonPictureViewerImage(
      basePicture,
      'Checking the coolant level',
      'AI illustration',
    );
    expect(image).toEqual({
      id: 'upload-123',
      src: '/api/uploads/upload-123',
      alt: 'Hand pointing at the coolant reservoir.',
      caption: 'Checking the coolant level\nAI illustration',
    });
  });

  it('keeps caption-only and credit-only combinations clear', () => {
    expect(lessonPictureViewerImage(basePicture, 'Only a caption', null)).toEqual({
      id: 'upload-123',
      src: '/api/uploads/upload-123',
      alt: 'Hand pointing at the coolant reservoir.',
      caption: 'Only a caption',
    });
    expect(lessonPictureViewerImage(basePicture, '', 'AI illustration')).toEqual({
      id: 'upload-123',
      src: '/api/uploads/upload-123',
      alt: 'Hand pointing at the coolant reservoir.',
      caption: 'AI illustration',
    });
    expect(lessonPictureViewerImage(basePicture, undefined, null)).toEqual({
      id: 'upload-123',
      src: '/api/uploads/upload-123',
      alt: 'Hand pointing at the coolant reservoir.',
    });
  });

  it('keeps the Arabic credit label and returns null for an empty slot', () => {
    const arabic = lessonPictureViewerImage(
      basePicture,
      'فحص مستوى سائل التبريد',
      'رسم توضيحي بالذكاء الاصطناعي',
    );
    expect(arabic?.caption).toBe(
      'فحص مستوى سائل التبريد\nرسم توضيحي بالذكاء الاصطناعي',
    );
    expect(
      lessonPictureViewerImage({ brief: basePicture.brief, alt: basePicture.alt }, 'Caption', 'AI illustration'),
    ).toBeNull();
    expect(
      lessonPictureViewerImage({ ...basePicture, uploadId: '   ' }, 'Caption', 'AI illustration'),
    ).toBeNull();
  });
});
