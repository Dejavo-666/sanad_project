import type { DiagramSpec } from '@/lib/diagram-spec';

export type DiagramListItem = { id: string; label: string; note?: string };

/**
 * One list of a diagram shown as text until task 16 draws it. A `compare`
 * diagram gives two lists, marked right and wrong; every other type gives one.
 */
export type DiagramListSection = {
  side?: 'right' | 'wrong';
  items: DiagramListItem[];
};

export type DiagramList = {
  sections: DiagramListSection[];
  /** The `compare` reason, shown below the two lists. */
  reason?: string;
};

type SingleDiagram = Exclude<DiagramSpec, { type: 'compare' }>;

function singleItems(spec: SingleDiagram, parentNotes?: Record<string, string>): DiagramListItem[] {
  const items: Array<{ id: string; label: string; note?: string }> =
    spec.type === 'flow'
      ? spec.nodes
      : spec.type === 'assembly'
        ? spec.parts
        : spec.type === 'section'
          ? spec.layers
          : spec.type === 'dimension'
            ? spec.sides
            : spec.boxes;
  return items.map((item) => {
    const note = spec.notes?.[item.id] ?? parentNotes?.[item.id] ?? item.note;
    return note ? { id: item.id, label: item.label, note } : { id: item.id, label: item.label };
  });
}

/** Labels and notes of a diagram, in its own order, for the plain-list view. */
export function diagramList(spec: DiagramSpec): DiagramList {
  if (spec.type !== 'compare') return { sections: [{ items: singleItems(spec) }] };
  return {
    sections: [
      { side: 'right', items: singleItems(spec.right, spec.notes) },
      { side: 'wrong', items: singleItems(spec.wrong, spec.notes) },
    ],
    reason: spec.reason,
  };
}
