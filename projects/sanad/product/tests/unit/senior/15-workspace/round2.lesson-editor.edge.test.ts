import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { listMissingPictures } from '@/modules/lesson-editor/service';

describe('senior workspace round 2 lesson-editor regression', () => {
  it('keeps filteredMissingPictures as the full filtered count when results span pages', async () => {
    const db = await createTestDb();
    const all = await listMissingPictures({
      db,
      locale: 'en',
      field: 'automotive',
      pageSize: 200,
    });
    expect(all.items.length).toBeGreaterThan(50);

    const firstPage = await listMissingPictures({
      db,
      locale: 'en',
      field: 'automotive',
      pageSize: 50,
      page: 1,
    });
    expect(firstPage.items).toHaveLength(50);
    expect(firstPage.filteredMissingPictures).toBe(all.items.length);
  });

  it('does not change filteredMissingPictures when only the page number changes', async () => {
    const db = await createTestDb();
    const firstPage = await listMissingPictures({
      db,
      locale: 'en',
      field: 'automotive',
      pageSize: 50,
      page: 1,
    });
    const secondPage = await listMissingPictures({
      db,
      locale: 'en',
      field: 'automotive',
      pageSize: 50,
      page: 2,
    });

    expect(secondPage.items.length).toBeGreaterThan(0);
    expect(secondPage.items.length).toBeLessThan(50);
    expect(secondPage.filteredMissingPictures).toBe(
      firstPage.filteredMissingPictures,
    );
  });
});
