import { describe, expect, it } from 'vitest';
import type { Block, DiagramSpec, LessonContent } from '@/modules/academy/types';
import { diffBlocks, diffLessonContents } from '@/modules/lesson-editor/diff';
import {
  appendBlockInBothLanguages,
  columnsToLocalizedObjectives,
  EDITOR_ADDABLE_BLOCK_TYPES,
  findPictureInContent,
  parsePictureSlot,
  setPictureInContent,
} from '@/modules/lesson-editor/types';
import {
  collectDiagramEditableFields,
  diagramFieldValue,
  updateDiagramField,
} from '@/modules/lesson-editor/components/diagram-fields';

function sampleContent(blocks: Block[]): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro: 'Intro',
    blocks,
    keyPoints: ['Point'],
    exercise: { title: 'Exercise', steps: ['Step'], doneWhen: 'Done', safety: [] },
    quiz: [],
  };
}

describe('senior lesson editor pure helpers', () => {
  it('parses canonical and content-style picture slots, including order blocks', () => {
    expect(parsePictureSlot('image:0')).toEqual({
      kind: 'image',
      blockIndex: 0,
      step: null,
      pictureIndex: null,
    });
    expect(parsePictureSlot('steps:4:2')).toEqual({
      kind: 'step',
      blockIndex: 4,
      step: 2,
      pictureIndex: null,
    });
    expect(parsePictureSlot('order:4:1')).toEqual({
      kind: 'step',
      blockIndex: 4,
      step: 1,
      pictureIndex: null,
    });
    expect(parsePictureSlot('blocks[4].pictures[1].picture')).toEqual({
      kind: 'step',
      blockIndex: 4,
      step: null,
      pictureIndex: 1,
    });
    expect(parsePictureSlot('blocks[2].picture')).toEqual({
      kind: 'image',
      blockIndex: 2,
      step: null,
      pictureIndex: null,
    });
  });

  it('returns null for null, non-string, negative and malformed picture slots', () => {
    expect(parsePictureSlot(null as unknown as string)).toBeNull();
    expect(parsePictureSlot(undefined as unknown as string)).toBeNull();
    expect(parsePictureSlot(12 as unknown as string)).toBeNull();
    expect(parsePictureSlot('image:-1')).toBeNull();
    expect(parsePictureSlot('steps:0:-1')).toBeNull();
    expect(parsePictureSlot('blocks[-1].picture')).toBeNull();
    expect(parsePictureSlot('https://example.com/image.png')).toBeNull();
    expect(parsePictureSlot({ blockIndex: -1 })).toBeNull();
    expect(parsePictureSlot({ blockIndex: 1.5 })).toBeNull();
  });

  it('parses a path-only picture slot object when blockIndex is absent', () => {
    expect(
      parsePictureSlot({ path: 'blocks[3].pictures[0].picture' } as unknown as {
        blockIndex: number;
      }),
    ).toEqual({
      kind: 'step',
      blockIndex: 3,
      step: null,
      pictureIndex: 0,
    });
  });

  it('updates a step picture by step number even when the two languages store pictures in different orders', () => {
    const content = sampleContent([
      {
        type: 'order',
        heading: 'Order',
        items: ['First', 'Second'],
        pictures: [
          { step: 1, picture: { brief: 'Second step brief long enough.', alt: 'Second' } },
          { step: 0, picture: { brief: 'First step brief long enough.', alt: 'First' } },
        ],
      },
    ]);
    const parsed = parsePictureSlot('steps:0:0');
    expect(parsed).not.toBeNull();
    if (!parsed) return;

    const updated = setPictureInContent(content, parsed, (picture) => ({
      ...picture,
      uploadId: 'upload-1',
      credit: 'photo',
    }));
    expect(updated).not.toBeNull();
    if (!updated) return;
    const found = findPictureInContent(updated, parsed);
    expect(found?.step).toBe(0);
    expect(found?.picture.uploadId).toBe('upload-1');
    expect(found?.picture.credit).toBe('photo');
    expect(content.blocks[0]).toMatchObject({
      pictures: [
        { step: 1, picture: { brief: 'Second step brief long enough.' } },
        { step: 0, picture: { brief: 'First step brief long enough.' } },
      ],
    });
  });

  it('returns null when updating a picture slot on the wrong block type or missing picture', () => {
    const content = sampleContent([
      { type: 'text', heading: 'Text', body: 'Body' },
    ]);
    expect(setPictureInContent(content, { kind: 'image', blockIndex: 0, step: null, pictureIndex: null }, (p) => p)).toBeNull();
    expect(findPictureInContent(content, { kind: 'step', blockIndex: 0, step: 0, pictureIndex: null })).toBeNull();
    expect(findPictureInContent(content, { kind: 'image', blockIndex: 9, step: null, pictureIndex: null })).toBeNull();
  });

  it('adds an empty block of every addable type to both languages without sharing references', () => {
    const baseContent = {
      en: sampleContent([{ type: 'text', heading: 'Existing', body: 'Body' }]),
      ar: sampleContent([{ type: 'text', heading: 'Existing AR', body: 'Body AR' }]),
    };
    for (const type of EDITOR_ADDABLE_BLOCK_TYPES) {
      const next = appendBlockInBothLanguages(baseContent, type);
      expect(next.en.blocks).toHaveLength(2);
      expect(next.ar.blocks).toHaveLength(2);
      const enBlock = next.en.blocks[1];
      const arBlock = next.ar.blocks[1];
      expect(enBlock?.type).toBe(type);
      expect(arBlock?.type).toBe(type);
      expect(enBlock).not.toBe(arBlock);
    }
  });

  it('builds localized objectives with empty strings for the shorter language column', () => {
    expect(
      columnsToLocalizedObjectives({
        en: ['First', 'Second'],
        ar: ['الأول'],
      }),
    ).toEqual([
      { en: 'First', ar: 'الأول' },
      { en: 'Second', ar: '' },
    ]);
  });

  it('marks added, removed, changed and unchanged blocks and reports type changes clearly', () => {
    const unchangedBlock: Block = { type: 'text', heading: 'Same', body: 'Same body.' };
    const previous: Block[] = [
      unchangedBlock,
      { type: 'text', heading: 'Edited', body: 'Old body.' },
      { type: 'warning', body: 'Removed warning.' },
    ];
    const current: Block[] = [
      unchangedBlock,
      { type: 'text', heading: 'Edited', body: 'New body.' },
      {
        type: 'image',
        heading: 'Extra picture',
        picture: { brief: 'A long enough picture brief.', alt: 'Picture alt.' },
        caption: '',
      },
    ];
    const diff = diffLessonContents(sampleContent(previous), sampleContent(current));
    expect(diff.same).toBe(false);
    expect(diff.summary.added).toBe(1);
    expect(diff.summary.removed).toBe(1);
    expect(diff.summary.changed).toBe(1);
    expect(diff.summary.unchanged).toBe(1);
    expect(diff.changed[0]?.changes[0]).toMatchObject({
      before: 'Old body.',
      after: 'New body.',
    });
    expect(diff.unchanged[0]?.status).toBe('unchanged');
  });

  it('reports a changed block type at the same index as a removal plus an addition', () => {
    const previous: Block[] = [{ type: 'text', heading: 'Old', body: 'Old body.' }];
    const current: Block[] = [
      { type: 'warning', body: 'New warning.' },
    ];
    const diff = diffBlocks(previous, current);
    expect(diff).toHaveLength(2);
    expect(diff[0]?.status).toBe('removed');
    expect(diff[0]?.typeChanged).toBe(true);
    expect(diff[1]?.status).toBe('added');
    expect(diff[1]?.typeChanged).toBe(true);
  });

  it('treats a missing previous or current content as all-added or all-removed blocks', () => {
    const content = sampleContent([
      { type: 'text', heading: 'First', body: 'Body.' },
      { type: 'warning', body: 'Careful.' },
    ]);
    const fromNull = diffLessonContents(null, content);
    expect(fromNull.added).toHaveLength(2);
    expect(fromNull.removed).toHaveLength(0);
    expect(fromNull.same).toBe(false);

    const toNull = diffLessonContents(content, null);
    expect(toNull.removed).toHaveLength(2);
    expect(toNull.added).toHaveLength(0);
    expect(toNull.same).toBe(false);

    const bothNull = diffLessonContents(null, null);
    expect(bothNull.same).toBe(true);
    expect(bothNull.blocks).toHaveLength(0);
  });

  it('lists diagram labels and notes, allows editing labels, and keeps the diagram shape unchanged', () => {
    const flow: DiagramSpec = {
      type: 'flow',
      direction: 'horizontal',
      nodes: [
        { id: 'a', label: 'Start', kind: 'source' },
        { id: 'b', label: 'Finish', kind: 'outlet' },
      ],
      edges: [{ from: 'a', to: 'b', kind: 'water', label: 'Flow' }],
      notes: { a: 'First note' },
    };
    const fields = collectDiagramEditableFields(flow);
    const paths = fields.map((field) => field.path);
    expect(paths).toContain('nodes[0].label');
    expect(paths).toContain('edges[0].label');
    expect(paths).toContain('notes.a');
    expect(paths).not.toContain('nodes[0].id');
    expect(diagramFieldValue(flow, 'edges[0].label')).toBe('Flow');

    const nodeField = fields.find((field) => field.path === 'nodes[1].label');
    expect(nodeField).toBeDefined();
    if (!nodeField) return;
    const updated = updateDiagramField(flow, nodeField.segments, 'End');
    if (updated.type !== 'flow') throw new Error('Flow changed shape.');
    expect(updated.nodes[1]?.label).toBe('End');
    expect(updated.nodes[1]?.id).toBe('b');
    expect(updated.nodes[1]?.kind).toBe('outlet');
    expect(updated.direction).toBe('horizontal');
    expect(flow.nodes[1]?.label).toBe('Finish');
  });

  it('lists both sides and the reason of a compare diagram and updates each one independently', () => {
    const compare: DiagramSpec = {
      type: 'compare',
      right: {
        type: 'sequence',
        boxes: [
          { id: 'r1', label: 'Right one' },
          { id: 'r2', label: 'Right two' },
          { id: 'r3', label: 'Right three' },
        ],
      },
      wrong: {
        type: 'sequence',
        boxes: [
          { id: 'w1', label: 'Wrong one' },
          { id: 'w2', label: 'Wrong two' },
          { id: 'w3', label: 'Wrong three' },
        ],
        notes: { w1: 'Wrong first note' },
      },
      reason: 'Order matters.',
      notes: { r1: 'Top note' },
    };
    const fields = collectDiagramEditableFields(compare);
    const paths = fields.map((field) => field.path);
    expect(paths).toContain('reason');
    expect(paths).toContain('right.boxes[0].label');
    expect(paths).toContain('wrong.boxes[0].label');
    expect(paths).toContain('wrong.notes.w1');
    expect(paths).toContain('notes.r1');

    const reasonField = fields.find((field) => field.path === 'reason');
    const wrongNoteField = fields.find((field) => field.path === 'wrong.notes.w1');
    if (!reasonField || !wrongNoteField) throw new Error('Compare fields missing.');
    let updated = updateDiagramField(compare, reasonField.segments, 'New reason.');
    updated = updateDiagramField(updated, wrongNoteField.segments, 'Updated wrong note.');
    if (updated.type !== 'compare') throw new Error('Compare changed shape.');
    expect(updated.reason).toBe('New reason.');
    expect(updated.wrong.type === 'sequence' ? updated.wrong.notes?.w1 : undefined).toBe(
      'Updated wrong note.',
    );
    expect(updated.right.type === 'sequence' ? updated.right.boxes[0]?.label : undefined).toBe(
      'Right one',
    );
  });
});
