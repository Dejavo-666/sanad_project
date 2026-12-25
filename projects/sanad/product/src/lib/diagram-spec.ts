import { z } from '@/lib/zod';

/**
 * Pure diagram data shared by lesson files, scripts and the visual renderer.
 * Task 16 draws this contract; it must not change its shape. Lesson content
 * additionally rejects `dimension`, including dimensions nested in `compare`.
 */
const idSchema = z.string().trim().min(1);
const labelSchema = z.string().trim().min(1).max(40);
const noteSchema = z.string();
const notesSchema = z.record(idSchema, noteSchema).optional();

const nodeSchema = z
  .object({
    id: idSchema,
    label: labelSchema,
    icon: z.string().optional(),
    kind: z.enum(['source', 'part', 'control', 'sensor', 'outlet']),
  })
  .strict();

const partSchema = z
  .object({
    id: idSchema,
    label: labelSchema,
    shape: z.enum(['cylinder', 'ring', 'plate', 'bolt', 'box', 'seal', 'pipe']),
    note: noteSchema.optional(),
  })
  .strict();

const flowSchema = z
  .object({
    type: z.literal('flow'),
    direction: z.enum(['horizontal', 'vertical']),
    nodes: z.array(nodeSchema).min(2).max(12),
    edges: z.array(
      z
        .object({
          from: idSchema,
          to: idSchema,
          label: labelSchema.optional(),
          kind: z.enum(['water', 'power', 'air', 'fuel', 'signal', 'mechanical']),
        })
        .strict(),
    ),
    notes: notesSchema,
  })
  .strict();

const assemblySchema = z
  .object({
    type: z.literal('assembly'),
    axis: z.enum(['horizontal', 'vertical']),
    parts: z.array(partSchema).min(2).max(10),
    notes: notesSchema,
  })
  .strict();

const sectionSchema = z
  .object({
    type: z.literal('section'),
    direction: z.enum(['top_to_bottom', 'left_to_right']),
    layers: z.array(
      z
        .object({
          id: idSchema,
          label: labelSchema,
          thickness: z.enum(['thin', 'medium', 'thick']),
        })
        .strict(),
    ).min(2).max(10),
    notes: notesSchema,
  })
  .strict();

const dimensionSchema = z
  .object({
    type: z.literal('dimension'),
    shape: z.enum(['rectangle', 'triangle', 'circle', 'cylinder', 'l_shape']),
    sides: z.array(
      z
        .object({
          id: idSchema,
          label: labelSchema,
          value: z.number().finite(),
          unit: z.string().trim().min(1),
          source: z
            .object({
              kind: z.enum(['fact', 'measurement', 'calculation']),
              id: idSchema,
            })
            .strict(),
          // Optional: which side of a rectangle or L shape this measures, so
          // its marker points at the real side. Without it, list order is used.
          edge: z.enum(['top', 'right', 'bottom', 'left']).optional(),
        })
        .strict(),
    ).min(1).max(6),
    notes: notesSchema,
  })
  .strict();

const sequenceSchema = z
  .object({
    type: z.literal('sequence'),
    boxes: z.array(
      z.object({ id: idSchema, label: labelSchema }).strict(),
    ).min(3).max(6),
    notes: notesSchema,
  })
  .strict();

const nonCompareDiagramSchema = z.discriminatedUnion('type', [
  flowSchema,
  assemblySchema,
  sectionSchema,
  dimensionSchema,
  sequenceSchema,
]);

const compareSchema = z
  .object({
    type: z.literal('compare'),
    right: nonCompareDiagramSchema,
    wrong: nonCompareDiagramSchema,
    reason: z.string().trim().min(1).max(200),
    notes: notesSchema,
  })
  .strict();

type DiagramInput = z.input<typeof nonCompareDiagramSchema> | z.input<typeof compareSchema>;
type IssueContext = z.RefinementCtx;

function itemIds(spec: Exclude<DiagramInput, { type: 'compare' }>): string[] {
  switch (spec.type) {
    case 'flow': return spec.nodes.map((item) => item.id);
    case 'assembly': return spec.parts.map((item) => item.id);
    case 'section': return spec.layers.map((item) => item.id);
    case 'dimension': return spec.sides.map((item) => item.id);
    case 'sequence': return spec.boxes.map((item) => item.id);
  }
}

function collectionPath(spec: Exclude<DiagramInput, { type: 'compare' }>): string {
  switch (spec.type) {
    case 'flow': return 'nodes';
    case 'assembly': return 'parts';
    case 'section': return 'layers';
    case 'dimension': return 'sides';
    case 'sequence': return 'boxes';
  }
}

function validateIdsAndNotes(
  ids: string[],
  notes: Record<string, string> | undefined,
  pathPrefix: Array<string | number>,
  collection: string,
  ctx: IssueContext,
): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) {
      ctx.addIssue({
        code: 'custom',
        message: `Duplicate diagram id "${id}".`,
        path: [...pathPrefix, collection],
      });
    }
    seen.add(id);
  }
  for (const id of Object.keys(notes ?? {})) {
    if (!seen.has(id)) {
      ctx.addIssue({
        code: 'custom',
        message: `Diagram note references unknown id "${id}".`,
        path: [...pathPrefix, 'notes', id],
      });
    }
  }
}

function validateSingleDiagram(
  spec: Exclude<DiagramInput, { type: 'compare' }>,
  pathPrefix: Array<string | number>,
  ctx: IssueContext,
): void {
  const ids = itemIds(spec);
  validateIdsAndNotes(ids, spec.notes, pathPrefix, collectionPath(spec), ctx);
  if (spec.type === 'flow') {
    const known = new Set(ids);
    for (const [index, edge] of spec.edges.entries()) {
      for (const key of ['from', 'to'] as const) {
        if (!known.has(edge[key])) {
          ctx.addIssue({
            code: 'custom',
            message: `Diagram edge references unknown id "${edge[key]}".`,
            path: [...pathPrefix, 'edges', index, key],
          });
        }
      }
    }
  }
}

export const diagramSpecSchema = z
  .discriminatedUnion('type', [
    flowSchema,
    assemblySchema,
    sectionSchema,
    dimensionSchema,
    compareSchema,
    sequenceSchema,
  ])
  .superRefine((spec, ctx) => {
    if (spec.type !== 'compare') {
      validateSingleDiagram(spec, [], ctx);
      return;
    }
    validateSingleDiagram(spec.right, ['right'], ctx);
    validateSingleDiagram(spec.wrong, ['wrong'], ctx);
    validateIdsAndNotes(
      [...itemIds(spec.right), ...itemIds(spec.wrong)],
      spec.notes,
      [],
      'right',
      ctx,
    );
  });

export type DiagramSpec = z.infer<typeof diagramSpecSchema>;
export type DiagramNode = z.infer<typeof nodeSchema>;
export type DiagramPart = z.infer<typeof partSchema>;
