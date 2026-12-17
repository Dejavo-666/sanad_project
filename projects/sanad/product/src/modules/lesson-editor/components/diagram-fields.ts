import type { DiagramSpec } from '@/lib/diagram-spec';

export type DiagramEditableField = {
  path: string;
  kind: 'label' | 'note' | 'reason' | 'edgeLabel';
  value: string;
  segments: Array<string | number>;
};

function cloneSpec(spec: DiagramSpec): DiagramSpec {
  return JSON.parse(JSON.stringify(spec)) as DiagramSpec;
}

function collectNodeLike(
  spec: Exclude<DiagramSpec, { type: 'compare' }>,
  prefix: string,
  output: DiagramEditableField[],
): void {
  const pushItem = (collection: string, items: Array<{ id: string; label: string }>) => {
    items.forEach((item, index) => {
      output.push({
        path: `${prefix}${collection}[${index}].label`,
        kind: 'label',
        value: item.label,
        segments: [...(prefix ? prefix.split('.').filter(Boolean) : []), collection, index, 'label'],
      });
    });
  };
  switch (spec.type) {
    case 'flow':
      pushItem('nodes', spec.nodes);
      spec.edges.forEach((edge, index) => {
        if (edge.label !== undefined) {
          output.push({
            path: `${prefix}edges[${index}].label`,
            kind: 'edgeLabel',
            value: edge.label,
            segments: [...(prefix ? prefix.split('.').filter(Boolean) : []), 'edges', index, 'label'],
          });
        }
      });
      break;
    case 'assembly':
      pushItem('parts', spec.parts);
      break;
    case 'section':
      pushItem('layers', spec.layers);
      break;
    case 'dimension':
      pushItem('sides', spec.sides);
      break;
    case 'sequence':
      pushItem('boxes', spec.boxes);
      break;
  }
  for (const [id, note] of Object.entries(spec.notes ?? {})) {
    output.push({
      path: `${prefix}notes.${id}`,
      kind: 'note',
      value: note,
      segments: [...(prefix ? prefix.split('.').filter(Boolean) : []), 'notes', id],
    });
  }
}

export function collectDiagramEditableFields(spec: DiagramSpec): DiagramEditableField[] {
  const output: DiagramEditableField[] = [];
  if (spec.type === 'compare') {
    output.push({
      path: 'reason',
      kind: 'reason',
      value: spec.reason,
      segments: ['reason'],
    });
    collectNodeLike(spec.right, 'right.', output);
    collectNodeLike(spec.wrong, 'wrong.', output);
    for (const [id, note] of Object.entries(spec.notes ?? {})) {
      output.push({
        path: `notes.${id}`,
        kind: 'note',
        value: note,
        segments: ['notes', id],
      });
    }
  } else {
    collectNodeLike(spec, '', output);
  }
  return output;
}

export function updateDiagramField(
  spec: DiagramSpec,
  segments: ReadonlyArray<string | number>,
  value: string,
): DiagramSpec {
  const copy = cloneSpec(spec);
  let current: unknown = copy;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index];
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) return copy;
      current = current[segment];
    } else if (typeof current === 'object' && current !== null) {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return copy;
    }
  }
  const last = segments[segments.length - 1];
  if (typeof last === 'number') {
    if (Array.isArray(current)) current[last] = value;
  } else if (typeof current === 'object' && current !== null) {
    (current as Record<string, unknown>)[last] = value;
  }
  return copy;
}

export function diagramFieldValue(spec: DiagramSpec, path: string): string {
  return collectDiagramEditableFields(spec).find((field) => field.path === path)?.value ?? '';
}
