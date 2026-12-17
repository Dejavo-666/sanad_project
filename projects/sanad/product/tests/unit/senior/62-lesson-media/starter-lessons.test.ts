import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LessonContent } from '@/modules/academy/types';

const lessonsRoot = path.join(process.cwd(), 'content', 'academy', 'lessons');

function jsonFiles(dir: string): string[] {
  const output: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) output.push(...jsonFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.json')) output.push(full);
  }
  return output;
}

function readLesson(file: string): LessonContent {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
}

function picturePlaces(content: LessonContent): string[] {
  const places: string[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      places.push(`image:${blockIndex}`);
    } else if (block.type === 'steps' || block.type === 'order') {
      const steps = (block.pictures ?? [])
        .map((stepPicture) => stepPicture.step)
        .sort((a, b) => a - b);
      for (const step of steps) {
        places.push(`${block.type}:${blockIndex}:${step}`);
      }
    }
  });
  return places;
}

function pictureCount(content: LessonContent): number {
  return picturePlaces(content).length;
}

describe('senior starter lesson picture slots', () => {
  it('has 2 to 4 picture slots in every starter lesson file', () => {
    const files = jsonFiles(lessonsRoot);
    expect(files.length).toBeGreaterThanOrEqual(20);
    for (const file of files) {
      const content = readLesson(file);
      const count = pictureCount(content);
      expect(count, path.relative(process.cwd(), file)).toBeGreaterThanOrEqual(2);
      expect(count, path.relative(process.cwd(), file)).toBeLessThanOrEqual(4);
    }
  });

  it('keeps picture places identical between English and Arabic starter lessons', () => {
    const englishFiles = jsonFiles(lessonsRoot).filter((file) =>
      file.endsWith('.en.json'),
    );
    expect(englishFiles.length).toBeGreaterThan(0);
    for (const englishFile of englishFiles) {
      const arabicFile = englishFile.replace(/\.en\.json$/, '.ar.json');
      expect(fs.existsSync(arabicFile), arabicFile).toBe(true);
      const english = readLesson(englishFile);
      const arabic = readLesson(arabicFile);
      expect(picturePlaces(arabic), path.basename(englishFile)).toEqual(
        picturePlaces(english),
      );
    }
  });

  it('leaves every starter picture slot without uploadId or credit', () => {
    for (const file of jsonFiles(lessonsRoot)) {
      const content = readLesson(file);
      content.blocks.forEach((block, blockIndex) => {
        if (block.type === 'image') {
          expect(block.picture.uploadId, `${file} block ${blockIndex}`).toBeUndefined();
          expect(block.picture.credit, `${file} block ${blockIndex}`).toBeUndefined();
        } else if (block.type === 'steps' || block.type === 'order') {
          (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
            expect(
              stepPicture.picture.uploadId,
              `${file} block ${blockIndex} picture ${pictureIndex}`,
            ).toBeUndefined();
            expect(
              stepPicture.picture.credit,
              `${file} block ${blockIndex} picture ${pictureIndex}`,
            ).toBeUndefined();
          });
        }
      });
    }
  });
});
