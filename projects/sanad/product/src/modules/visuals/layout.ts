// Pure diagram layout and text measurement. Usable in browser and server tests.
import type { DiagramSpec } from '@/lib/diagram-spec';

export type LayoutRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type LayoutPoint = {
  x: number;
  y: number;
};

export type LayoutLabel = {
  id: string;
  text: string;
  lines: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  rect: LayoutRect;
  bbox: LayoutRect;
  fontSize: number;
  lineHeight: number;
  anchor: 'start' | 'middle' | 'end';
  role?: string;
  nodeId?: string;
  edgeIndex?: number;
};

export type LayoutShape = {
  id: string;
  category: 'node' | 'part' | 'layer' | 'box' | 'form' | 'panel';
  shape: string;
  rect: LayoutRect;
  index?: number;
  side?: 'right' | 'wrong';
  label?: LayoutLabel;
};

export type LayoutEdge = {
  index: number;
  from?: string;
  to?: string;
  kind: string;
  label?: string;
  labelLayout?: LayoutLabel;
  path: string;
  start: LayoutPoint;
  end: LayoutPoint;
};

export type DiagramLayout = {
  type: DiagramSpec['type'];
  width: number;
  height: number;
  viewBox: string;
  labels: LayoutLabel[];
  shapes: LayoutShape[];
  edges: LayoutEdge[];
  markers: Array<{ index: number; x: number; y: number }>;
  axis?: 'horizontal' | 'vertical';
  direction?: string;
};

export type DiagramLayoutOptions = {
  locale?: string;
  labels?: {
    right?: string;
    wrong?: string;
    reason?: string;
  };
};

type SingleDiagram = Exclude<DiagramSpec, { type: 'compare' }>;

const MARGIN = 24;
const DEFAULT_FONT_SIZE = 14;
const NODE_PAD_X = 14;
const NODE_PAD_Y = 10;
const NODE_MIN_WIDTH = 92;
const NODE_MIN_HEIGHT = 46;
const NODE_MAX_LABEL_WIDTH = 160;
const NODE_GAP = 24;
const LAYER_GAP = 64;
const EDGE_LABEL_MAX_WIDTH = 120;
const EDGE_FONT_SIZE = 12;
const SECTION_LABEL_MAX_WIDTH = 170;
const ASSEMBLY_LABEL_MAX_WIDTH = 164;
const DIMENSION_SHAPE_WIDTH = 220;
const DIMENSION_SHAPE_HEIGHT = 150;
const DIMENSION_LABEL_MAX_WIDTH = 190;
const SEQUENCE_LABEL_MAX_WIDTH = 150;
const SEQUENCE_GAP = 38;
const COMPARE_GAP = 28;

function isArabicLocale(locale: string | undefined): boolean {
  return Boolean(locale && locale.toLowerCase().startsWith('ar'));
}

export function measureText(text: string, fontSize: number = DEFAULT_FONT_SIZE): number {
  if (!text) {
    return 0;
  }
  let width = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    let factor = 0.56;
    if (/\s/.test(char)) {
      factor = 0.3;
    } else if (code >= 0x0660 && code <= 0x0669) {
      factor = 0.58;
    } else if (code >= 0x06f0 && code <= 0x06f9) {
      factor = 0.58;
    } else if (code >= 0x0600 && code <= 0x06ff) {
      factor = 0.52;
    } else if (code >= 0x0750 && code <= 0x077f) {
      factor = 0.52;
    } else if (code >= 0x08a0 && code <= 0x08ff) {
      factor = 0.52;
    } else if (code >= 0xfb50 && code <= 0xfdff) {
      factor = 0.52;
    } else if (code >= 0xfe70 && code <= 0xfeff) {
      factor = 0.52;
    } else if (code >= 0x30 && code <= 0x39) {
      factor = 0.58;
    } else if (code >= 0x41 && code <= 0x5a) {
      factor = 0.64;
    } else if (code >= 0x61 && code <= 0x7a) {
      factor = 0.53;
    } else if (
      char === '.' ||
      char === ',' ||
      char === ':' ||
      char === ';' ||
      char === '!' ||
      char === "'" ||
      char === '|' ||
      char === '-' ||
      char === '/' ||
      char === '(' ||
      char === ')'
    ) {
      factor = 0.3;
    }
    width += fontSize * factor;
  }
  return Math.ceil(width * 100) / 100;
}

export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number = DEFAULT_FONT_SIZE,
): string[] {
  const safeWidth = Math.max(24, maxWidth);
  const paragraphs = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const lines: string[] = [];

  for (const rawParagraph of paragraphs) {
    const paragraph = rawParagraph.replace(/\s+/g, ' ').trim();
    if (!paragraph) {
      continue;
    }
    const words = paragraph.split(' ');
    let current = '';

    const pushCurrent = () => {
      if (current.length > 0) {
        lines.push(current);
        current = '';
      }
    };

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (measureText(candidate, fontSize) <= safeWidth) {
        current = candidate;
        continue;
      }
      pushCurrent();
      if (measureText(word, fontSize) <= safeWidth) {
        current = word;
        continue;
      }
      // Break a word that is wider than the line, one character at a time.
      let chunk = '';
      for (const char of word) {
        const next = chunk + char;
        if (chunk.length > 0 && measureText(next, fontSize) > safeWidth) {
          lines.push(chunk);
          chunk = char;
        } else {
          chunk = next;
        }
      }
      if (chunk.length > 0) {
        current = chunk;
      }
    }
    pushCurrent();
  }

  return lines.length > 0 ? lines : [''];
}

function lineHeightFor(fontSize: number, locale: string | undefined): number {
  return Math.round(fontSize * (isArabicLocale(locale) ? 1.5 : 1.35));
}

function makeLabel(input: {
  id: string;
  text: string;
  maxWidth: number;
  fontSize?: number;
  locale?: string;
  role?: string;
  nodeId?: string;
  edgeIndex?: number;
  anchor?: 'start' | 'middle' | 'end';
}): LayoutLabel {
  const fontSize = input.fontSize ?? DEFAULT_FONT_SIZE;
  const lineHeight = lineHeightFor(fontSize, input.locale);
  const lines = wrapText(input.text, input.maxWidth, fontSize);
  const width = Math.max(
    1,
    ...lines.map((line) => measureText(line, fontSize)),
  );
  const height = lines.length * lineHeight;
  return {
    id: input.id,
    text: input.text,
    lines,
    x: 0,
    y: 0,
    width,
    height,
    rect: { x: 0, y: 0, width, height },
    bbox: { x: 0, y: 0, width, height },
    fontSize,
    lineHeight,
    anchor: input.anchor ?? 'middle',
    role: input.role,
    nodeId: input.nodeId,
    edgeIndex: input.edgeIndex,
  };
}

function positionLabel(label: LayoutLabel, x: number, y: number): LayoutLabel {
  label.x = x;
  label.y = y;
  label.rect = { x, y, width: label.width, height: label.height };
  label.bbox = label.rect;
  return label;
}

export function rectsOverlap(a: LayoutRect, b: LayoutRect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export const rectanglesOverlap = rectsOverlap;

export function labelsOverlap(
  first: Pick<LayoutLabel, 'rect'>,
  second: Pick<LayoutLabel, 'rect'>,
): boolean {
  return rectsOverlap(first.rect, second.rect);
}

function labelText(label: string, note?: string): string {
  const trimmedNote = typeof note === 'string' ? note.trim() : '';
  return trimmedNote ? `${label}\n${trimmedNote}` : label;
}

function roundedRect(rect: LayoutRect): LayoutRect {
  return {
    x: Math.round(rect.x * 100) / 100,
    y: Math.round(rect.y * 100) / 100,
    width: Math.round(rect.width * 100) / 100,
    height: Math.round(rect.height * 100) / 100,
  };
}

function roundLabel(label: LayoutLabel): LayoutLabel {
  const rect = roundedRect(label.rect);
  return {
    ...label,
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    rect,
    bbox: rect,
  };
}

function translatePoint(point: LayoutPoint, dx: number, dy: number): LayoutPoint {
  return { x: point.x + dx, y: point.y + dy };
}

function translatePath(path: string, dx: number, dy: number): string {
  const numbers = path.match(/-?\d+(?:\.\d+)?/g);
  if (!numbers) {
    return path;
  }
  let index = 0;
  return path.replace(/-?\d+(?:\.\d+)?/g, (token) => {
    const value = Number(token);
    const shifted = index % 2 === 0 ? value + dx : value + dy;
    index += 1;
    return String(Math.round(shifted * 100) / 100);
  });
}

function translateLayout(
  layout: DiagramLayout,
  dx: number,
  dy: number,
): DiagramLayout {
  const labelById = new Map<string, LayoutLabel>();
  const labels = layout.labels.map((original) => {
    const moved = roundLabel({
      ...original,
      x: original.x + dx,
      y: original.y + dy,
      rect: {
        x: original.rect.x + dx,
        y: original.rect.y + dy,
        width: original.width,
        height: original.height,
      },
      bbox: {
        x: original.rect.x + dx,
        y: original.rect.y + dy,
        width: original.width,
        height: original.height,
      },
    });
    labelById.set(moved.id, moved);
    return moved;
  });
  const shapes = layout.shapes.map((shape) => ({
    ...shape,
    rect: {
      x: shape.rect.x + dx,
      y: shape.rect.y + dy,
      width: shape.rect.width,
      height: shape.rect.height,
    },
    label: shape.label ? labelById.get(shape.label.id) : undefined,
  }));
  const edges = layout.edges.map((edge) => ({
    ...edge,
    start: translatePoint(edge.start, dx, dy),
    end: translatePoint(edge.end, dx, dy),
    path: translatePath(edge.path, dx, dy),
    labelLayout: edge.labelLayout
      ? labelById.get(edge.labelLayout.id)
      : undefined,
  }));
  return {
    ...layout,
    labels,
    shapes,
    edges,
    markers: layout.markers.map((marker) => ({
      ...marker,
      x: marker.x + dx,
      y: marker.y + dy,
    })),
  };
}

function computeLayers(
  nodeIds: readonly string[],
  edges: ReadonlyArray<{ from: string; to: string }>,
): Map<string, number> {
  const layer = new Map<string, number>();
  for (const id of nodeIds) {
    layer.set(id, 0);
  }
  const known = new Set(nodeIds);
  const validEdges = edges.filter(
    (edge) => known.has(edge.from) && known.has(edge.to),
  );
  // Relax longest paths in topological order. Cap passes at node count so a
  // cycle (invalid data) still produces a finite deterministic layout.
  for (let pass = 0; pass < nodeIds.length; pass += 1) {
    let changed = false;
    for (const edge of validEdges) {
      const fromLayer = layer.get(edge.from) ?? 0;
      const toLayer = layer.get(edge.to) ?? 0;
      if (toLayer < fromLayer + 1 && fromLayer + 1 < nodeIds.length) {
        layer.set(edge.to, fromLayer + 1);
        changed = true;
      }
    }
    if (!changed) {
      break;
    }
  }
  return layer;
}

function edgePath(
  from: LayoutRect,
  to: LayoutRect,
  direction: 'horizontal' | 'vertical',
): { path: string; start: LayoutPoint; end: LayoutPoint } {
  if (direction === 'horizontal') {
    const forward = to.x + to.width / 2 >= from.x + from.width / 2;
    const start = {
      x: forward ? from.x + from.width : from.x,
      y: from.y + from.height / 2,
    };
    const end = {
      x: forward ? to.x : to.x + to.width,
      y: to.y + to.height / 2,
    };
    if (Math.abs(start.y - end.y) < 1) {
      return {
        start,
        end,
        path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      };
    }
    const dx = (end.x - start.x) / 2;
    return {
      start,
      end,
      path: `M ${start.x} ${start.y} C ${start.x + dx} ${start.y} ${end.x - dx} ${end.y} ${end.x} ${end.y}`,
    };
  }

  const forward = to.y + to.height / 2 >= from.y + from.height / 2;
  const start = {
    x: from.x + from.width / 2,
    y: forward ? from.y + from.height : from.y,
  };
  const end = {
    x: to.x + to.width / 2,
    y: forward ? to.y : to.y + to.height,
  };
  if (Math.abs(start.x - end.x) < 1) {
    return {
      start,
      end,
      path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
    };
  }
  const dy = (end.y - start.y) / 2;
  return {
    start,
    end,
    path: `M ${start.x} ${start.y} C ${start.x} ${start.y + dy} ${end.x} ${end.y - dy} ${end.x} ${end.y}`,
  };
}

function layoutFlow(
  spec: Extract<DiagramSpec, { type: 'flow' }>,
  locale: string | undefined,
): DiagramLayout {
  const rtl = isArabicLocale(locale) && spec.direction === 'horizontal';
  const horizontal = spec.direction === 'horizontal';
  const labels: LayoutLabel[] = [];
  const nodes = spec.nodes.map((node) => {
    const text = labelText(node.label, spec.notes?.[node.id]);
    const label = makeLabel({
      id: `node:${node.id}`,
      text,
      maxWidth: NODE_MAX_LABEL_WIDTH,
      locale,
      role: 'node',
      nodeId: node.id,
    });
    const width = Math.max(
      NODE_MIN_WIDTH,
      Math.ceil(label.width + NODE_PAD_X * 2),
    );
    const height = Math.max(
      NODE_MIN_HEIGHT,
      Math.ceil(label.height + NODE_PAD_Y * 2),
    );
    return {
      id: node.id,
      kind: node.kind,
      label,
      width,
      height,
    };
  });
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const layers = computeLayers(
    spec.nodes.map((node) => node.id),
    spec.edges,
  );
  const maxLayer = Math.max(0, ...Array.from(layers.values()));
  const layerGroups: string[][] = Array.from({ length: maxLayer + 1 }, () => []);
  for (const node of spec.nodes) {
    const layerIndex = layers.get(node.id) ?? 0;
    layerGroups[layerIndex]!.push(node.id);
  }

  const edgeLabels = spec.edges.map((edge, index) => {
    const text = edge.label?.trim() ?? '';
    if (!text) {
      return null;
    }
    return makeLabel({
      id: `edge:${index}`,
      text,
      maxWidth: EDGE_LABEL_MAX_WIDTH,
      fontSize: EDGE_FONT_SIZE,
      locale,
      role: 'edge',
      edgeIndex: index,
    });
  });

  const shapes: LayoutShape[] = [];

  if (horizontal) {
    const layerWidths = layerGroups.map((ids) =>
      Math.max(0, ...ids.map((id) => nodeById.get(id)?.width ?? 0)),
    );
    const layerHeights = layerGroups.map((ids) => {
      const heights = ids.map((id) => nodeById.get(id)?.height ?? 0);
      return (
        heights.reduce((sum, value) => sum + value, 0) +
        Math.max(0, ids.length - 1) * NODE_GAP
      );
    });
    const edgesBySourceLayer = layerGroups.map(() => [] as number[]);
    spec.edges.forEach((edge, index) => {
      if (!edge.label?.trim()) {
        return;
      }
      const sourceLayer = layers.get(edge.from);
      if (sourceLayer === undefined) {
        return;
      }
      edgesBySourceLayer[sourceLayer]!.push(index);
    });
    const edgeStacks = edgesBySourceLayer.map((edgeIndices) => {
      const items = edgeIndices
        .map((edgeIndex) => edgeLabels[edgeIndex])
        .filter((label): label is LayoutLabel => Boolean(label));
      const totalHeight =
        items.reduce((sum, label) => sum + label.height, 0) +
        Math.max(0, items.length - 1) * 8;
      const maxWidth = Math.max(0, ...items.map((label) => label.width));
      return { items, totalHeight, maxWidth };
    });
    const gapWidths = layerGroups.slice(0, -1).map((_, gapIndex) => {
      const stack = edgeStacks[gapIndex]!;
      return Math.max(
        LAYER_GAP,
        stack.maxWidth > 0 ? Math.ceil(stack.maxWidth + 36) : LAYER_GAP,
      );
    });
    const contentHeight = Math.max(
      ...layerHeights,
      ...edgeStacks.map((stack) => stack.totalHeight),
      0,
    );
    let cursorX = MARGIN;
    for (let layerIndex = 0; layerIndex < layerGroups.length; layerIndex += 1) {
      const ids = layerGroups[layerIndex]!;
      const columnWidth = layerWidths[layerIndex] ?? 0;
      let cursorY = MARGIN + (contentHeight - (layerHeights[layerIndex] ?? 0)) / 2;
      for (const id of ids) {
        const node = nodeById.get(id);
        if (!node) {
          continue;
        }
        const rect = roundedRect({
          x: cursorX + (columnWidth - node.width) / 2,
          y: cursorY,
          width: node.width,
          height: node.height,
        });
        const nodeLabel = roundLabel(
          positionLabel(
            node.label,
            rect.x + (rect.width - node.label.width) / 2,
            rect.y + (rect.height - node.label.height) / 2,
          ),
        );
        labels.push(nodeLabel);
        shapes.push({
          id: node.id,
          category: 'node',
          shape: node.kind,
          rect,
          label: nodeLabel,
          index: layerIndex,
        });
        cursorY += node.height + NODE_GAP;
      }
      cursorX += columnWidth;
      if (layerIndex < layerGroups.length - 1) {
        const gap = gapWidths[layerIndex] ?? LAYER_GAP;
        const stack = edgeStacks[layerIndex]!;
        let labelY = MARGIN + (contentHeight - stack.totalHeight) / 2;
        for (const label of stack.items) {
          const moved = roundLabel(
            positionLabel(
              label,
              cursorX + (gap - label.width) / 2,
              labelY,
            ),
          );
          labelY += label.height + 8;
          labels.push(moved);
        }
        cursorX += gap;
      }
    }
    // Outgoing labeled edges from the last layer still need a place to sit.
    const lastStack = edgeStacks[layerGroups.length - 1];
    const lastStackWidth = lastStack?.maxWidth ?? 0;
    const width = Math.max(
      cursorX + MARGIN,
      lastStackWidth > 0 ? lastStackWidth + MARGIN * 2 : 0,
    );
    if (lastStack && lastStack.items.length > 0) {
      let labelY = MARGIN + contentHeight + 12;
      for (const label of lastStack.items) {
        const moved = roundLabel(
          positionLabel(
            label,
            (width - label.width) / 2,
            labelY,
          ),
        );
        labelY += label.height + 8;
        labels.push(moved);
      }
    }
    const height = Math.max(
      contentHeight + MARGIN * 2,
      ...labels.map((label) => label.y + label.height + MARGIN),
    );
    if (rtl) {
      const mirroredLabels = new Map<string, LayoutLabel>();
      for (const label of labels) {
        const mirrored = roundLabel(
          positionLabel(
            label,
            width - label.x - label.width,
            label.y,
          ),
        );
        mirroredLabels.set(label.id, mirrored);
      }
      const mirroredShapes = shapes.map((shape) => ({
        ...shape,
        rect: roundedRect({
          x: width - shape.rect.x - shape.rect.width,
          y: shape.rect.y,
          width: shape.rect.width,
          height: shape.rect.height,
        }),
        label: shape.label ? mirroredLabels.get(shape.label.id) : undefined,
      }));
      const labelsAfter = Array.from(mirroredLabels.values());
      // Rebuild edges after mirroring so endpoints follow node shapes.
      const shapeById = new Map(mirroredShapes.map((shape) => [shape.id, shape]));
      const finalEdges: LayoutEdge[] = spec.edges.map((edge, index) => {
        const fromShape = shapeById.get(edge.from);
        const toShape = shapeById.get(edge.to);
        const geometry =
          fromShape && toShape
            ? edgePath(fromShape.rect, toShape.rect, 'horizontal')
            : {
                path: '',
                start: { x: 0, y: 0 },
                end: { x: 0, y: 0 },
              };
        const label = labelsAfter.find((item) => item.id === `edge:${index}`);
        return {
          index,
          from: edge.from,
          to: edge.to,
          kind: edge.kind,
          label: edge.label,
          labelLayout: label,
          ...geometry,
        };
      });
      return {
        type: 'flow',
        width,
        height,
        viewBox: `0 0 ${width} ${height}`,
        labels: labelsAfter,
        shapes: mirroredShapes,
        edges: finalEdges,
        markers: [],
        axis: 'horizontal',
        direction: spec.direction,
      };
    }
  } else {
    const rowHeights = layerGroups.map((ids) =>
      Math.max(0, ...ids.map((id) => nodeById.get(id)?.height ?? 0)),
    );
    const rowWidths = layerGroups.map((ids) => {
      const widths = ids.map((id) => nodeById.get(id)?.width ?? 0);
      return (
        widths.reduce((sum, value) => sum + value, 0) +
        Math.max(0, ids.length - 1) * NODE_GAP
      );
    });
    const edgesBySourceLayer = layerGroups.map(() => [] as number[]);
    spec.edges.forEach((edge, index) => {
      if (!edge.label?.trim()) {
        return;
      }
      const sourceLayer = layers.get(edge.from);
      if (sourceLayer === undefined) {
        return;
      }
      edgesBySourceLayer[sourceLayer]!.push(index);
    });
    const edgeStacks = edgesBySourceLayer.map((edgeIndices) => {
      const items = edgeIndices
        .map((edgeIndex) => edgeLabels[edgeIndex])
        .filter((label): label is LayoutLabel => Boolean(label));
      const totalWidth =
        items.reduce((sum, label) => sum + label.width, 0) +
        Math.max(0, items.length - 1) * 8;
      const maxHeight = Math.max(0, ...items.map((label) => label.height));
      return { items, totalWidth, maxHeight };
    });
    const gapHeights = layerGroups.slice(0, -1).map((_, gapIndex) => {
      const stack = edgeStacks[gapIndex]!;
      return Math.max(
        LAYER_GAP,
        stack.maxHeight > 0 ? Math.ceil(stack.maxHeight + 32) : LAYER_GAP,
      );
    });
    const contentWidth = Math.max(
      ...rowWidths,
      ...edgeStacks.map((stack) => stack.totalWidth),
      0,
    );
    let cursorY = MARGIN;
    for (let layerIndex = 0; layerIndex < layerGroups.length; layerIndex += 1) {
      const ids = layerGroups[layerIndex]!;
      const rowHeight = rowHeights[layerIndex] ?? 0;
      let cursorX = MARGIN + (contentWidth - (rowWidths[layerIndex] ?? 0)) / 2;
      for (const id of ids) {
        const node = nodeById.get(id);
        if (!node) {
          continue;
        }
        const rect = roundedRect({
          x: cursorX,
          y: cursorY + (rowHeight - node.height) / 2,
          width: node.width,
          height: node.height,
        });
        const nodeLabel = roundLabel(
          positionLabel(
            node.label,
            rect.x + (rect.width - node.label.width) / 2,
            rect.y + (rect.height - node.label.height) / 2,
          ),
        );
        labels.push(nodeLabel);
        shapes.push({
          id: node.id,
          category: 'node',
          shape: node.kind,
          rect,
          label: nodeLabel,
          index: layerIndex,
        });
        cursorX += node.width + NODE_GAP;
      }
      cursorY += rowHeight;
      if (layerIndex < layerGroups.length - 1) {
        const gap = gapHeights[layerIndex] ?? LAYER_GAP;
        const stack = edgeStacks[layerIndex]!;
        let labelX = MARGIN + (contentWidth - stack.totalWidth) / 2;
        for (const label of stack.items) {
          const moved = roundLabel(
            positionLabel(
              label,
              labelX,
              cursorY + (gap - label.height) / 2,
            ),
          );
          labelX += label.width + 8;
          labels.push(moved);
        }
        cursorY += gap;
      }
    }
    const lastStack = edgeStacks[layerGroups.length - 1];
    if (lastStack && lastStack.items.length > 0) {
      const gap = Math.max(
        LAYER_GAP,
        lastStack.maxHeight > 0 ? Math.ceil(lastStack.maxHeight + 32) : LAYER_GAP,
      );
      let labelX = MARGIN + (contentWidth - lastStack.totalWidth) / 2;
      for (const label of lastStack.items) {
        const moved = roundLabel(
          positionLabel(
            label,
            labelX,
            cursorY + (gap - label.height) / 2,
          ),
        );
        labelX += label.width + 8;
        labels.push(moved);
      }
      cursorY += gap;
    }
    const width = contentWidth + MARGIN * 2;
    const height = cursorY + MARGIN;
    const shapeById = new Map(shapes.map((shape) => [shape.id, shape]));
    const finalEdges: LayoutEdge[] = spec.edges.map((edge, index) => {
      const fromShape = shapeById.get(edge.from);
      const toShape = shapeById.get(edge.to);
      const geometry =
        fromShape && toShape
          ? edgePath(fromShape.rect, toShape.rect, 'vertical')
          : {
              path: '',
              start: { x: 0, y: 0 },
              end: { x: 0, y: 0 },
            };
      const label = labels.find((item) => item.id === `edge:${index}`);
      return {
        index,
        from: edge.from,
        to: edge.to,
        kind: edge.kind,
        label: edge.label,
        labelLayout: label,
        ...geometry,
      };
    });
    return {
      type: 'flow',
      width,
      height,
      viewBox: `0 0 ${width} ${height}`,
      labels,
      shapes,
      edges: finalEdges,
      markers: [],
      axis: 'vertical',
      direction: spec.direction,
    };
  }

  // Horizontal left-to-right path.
  const shapeById = new Map(shapes.map((shape) => [shape.id, shape]));
  const finalEdges: LayoutEdge[] = spec.edges.map((edge, index) => {
    const fromShape = shapeById.get(edge.from);
    const toShape = shapeById.get(edge.to);
    const geometry =
      fromShape && toShape
        ? edgePath(fromShape.rect, toShape.rect, 'horizontal')
        : {
            path: '',
            start: { x: 0, y: 0 },
            end: { x: 0, y: 0 },
          };
    const label = labels.find((item) => item.id === `edge:${index}`);
    return {
      index,
      from: edge.from,
      to: edge.to,
      kind: edge.kind,
      label: edge.label,
      labelLayout: label,
      ...geometry,
    };
  });
  const width = Math.max(
    MARGIN,
    ...shapes.map((shape) => shape.rect.x + shape.rect.width),
    ...labels.map((label) => label.x + label.width),
  ) + MARGIN;
  const height = Math.max(
    MARGIN,
    ...shapes.map((shape) => shape.rect.y + shape.rect.height),
    ...labels.map((label) => label.y + label.height),
  ) + MARGIN;
  return {
    type: 'flow',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    labels,
    shapes,
    edges: finalEdges,
    markers: [],
    axis: 'horizontal',
    direction: spec.direction,
  };
}

function partShapeSize(shape: string): { width: number; height: number } {
  switch (shape) {
    case 'cylinder':
      return { width: 72, height: 38 };
    case 'ring':
      return { width: 46, height: 46 };
    case 'plate':
      return { width: 74, height: 18 };
    case 'bolt':
      return { width: 66, height: 20 };
    case 'box':
      return { width: 58, height: 46 };
    case 'seal':
      return { width: 50, height: 50 };
    case 'pipe':
      return { width: 74, height: 26 };
    default:
      return { width: 58, height: 42 };
  }
}

function layoutAssembly(
  spec: Extract<DiagramSpec, { type: 'assembly' }>,
  locale: string | undefined,
): DiagramLayout {
  const horizontal = spec.axis === 'horizontal';
  const labels: LayoutLabel[] = [];
  const shapes: LayoutShape[] = [];
  const parts = spec.parts.map((part) => {
    const label = makeLabel({
      id: `part:${part.id}`,
      text: labelText(part.label, part.note ?? spec.notes?.[part.id]),
      maxWidth: ASSEMBLY_LABEL_MAX_WIDTH,
      locale,
      role: 'part',
      nodeId: part.id,
    });
    const size = partShapeSize(part.shape);
    return { part, label, size };
  });
  const maxShapeWidth = Math.max(0, ...parts.map((item) => item.size.width));
  const maxShapeHeight = Math.max(0, ...parts.map((item) => item.size.height));
  const maxLabelWidth = Math.max(0, ...parts.map((item) => item.label.width));
  const maxLabelHeight = Math.max(0, ...parts.map((item) => item.label.height));
  const shapeLabelGap = 12;
  const spacing = 32;

  if (horizontal) {
    const cellWidth = Math.max(maxShapeWidth, maxLabelWidth) + spacing;
    const cellHeight = maxShapeHeight + shapeLabelGap + maxLabelHeight;
    const width = MARGIN * 2 + cellWidth * parts.length;
    const height = MARGIN * 2 + cellHeight;
    parts.forEach((item, index) => {
      const cellX = MARGIN + index * cellWidth;
      const shapeRect = roundedRect({
        x: cellX + (cellWidth - item.size.width) / 2,
        y: MARGIN + (maxShapeHeight - item.size.height) / 2,
        width: item.size.width,
        height: item.size.height,
      });
      const labelX = cellX + (cellWidth - item.label.width) / 2;
      const labelY = MARGIN + maxShapeHeight + shapeLabelGap;
      const positioned = roundLabel(positionLabel(item.label, labelX, labelY));
      labels.push(positioned);
      shapes.push({
        id: item.part.id,
        category: 'part',
        shape: item.part.shape,
        rect: shapeRect,
        label: positioned,
        index,
      });
    });
    return {
      type: 'assembly',
      width,
      height,
      viewBox: `0 0 ${width} ${height}`,
      labels,
      shapes,
      edges: [],
      markers: [],
      axis: 'horizontal',
    };
  }

  const cellHeight = maxShapeHeight + shapeLabelGap + maxLabelHeight + spacing;
  const cellWidth = Math.max(maxShapeWidth, maxLabelWidth);
  const width = MARGIN * 2 + cellWidth;
  const height = MARGIN * 2 + cellHeight * parts.length;
  parts.forEach((item, index) => {
    const cellY = MARGIN + index * cellHeight;
    const shapeRect = roundedRect({
      x: MARGIN + (cellWidth - item.size.width) / 2,
      y: cellY + (maxShapeHeight - item.size.height) / 2,
      width: item.size.width,
      height: item.size.height,
    });
    const labelX = MARGIN + (cellWidth - item.label.width) / 2;
    const labelY = cellY + maxShapeHeight + shapeLabelGap;
    const positioned = roundLabel(positionLabel(item.label, labelX, labelY));
    labels.push(positioned);
    shapes.push({
      id: item.part.id,
      category: 'part',
      shape: item.part.shape,
      rect: shapeRect,
      label: positioned,
      index,
    });
  });
  return {
    type: 'assembly',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    labels,
    shapes,
    edges: [],
    markers: [],
    axis: 'vertical',
  };
}

function thicknessSize(thickness: string): number {
  switch (thickness) {
    case 'thin':
      return 30;
    case 'thick':
      return 66;
    default:
      return 46;
  }
}

function layoutSection(
  spec: Extract<DiagramSpec, { type: 'section' }>,
  locale: string | undefined,
): DiagramLayout {
  const labels: LayoutLabel[] = [];
  const shapes: LayoutShape[] = [];
  const topToBottom = spec.direction === 'top_to_bottom';
  const layerLabels = spec.layers.map((layer) =>
    makeLabel({
      id: `layer:${layer.id}`,
      text: labelText(layer.label, spec.notes?.[layer.id]),
      maxWidth: SECTION_LABEL_MAX_WIDTH,
      locale,
      role: 'layer',
      nodeId: layer.id,
    }),
  );
  const maxLabelWidth = Math.max(0, ...layerLabels.map((label) => label.width));
  const maxLabelHeight = Math.max(0, ...layerLabels.map((label) => label.height));

  if (topToBottom) {
    const bandWidth = Math.max(220, Math.ceil(maxLabelWidth + 36));
    const widths = spec.layers.map(
      (layer, index) =>
        Math.max(
          thicknessSize(layer.thickness),
          Math.ceil((layerLabels[index]?.height ?? 0) + 18),
        ),
    );
    const height = MARGIN * 2 + widths.reduce((sum, value) => sum + value, 0);
    const width = MARGIN * 2 + bandWidth;
    let cursorY = MARGIN;
    spec.layers.forEach((layer, index) => {
      const bandHeight = widths[index]!;
      const rect = roundedRect({
        x: MARGIN,
        y: cursorY,
        width: bandWidth,
        height: bandHeight,
      });
      const label = layerLabels[index]!;
      const positioned = roundLabel(
        positionLabel(
          label,
          rect.x + (rect.width - label.width) / 2,
          rect.y + (rect.height - label.height) / 2,
        ),
      );
      labels.push(positioned);
      shapes.push({
        id: layer.id,
        category: 'layer',
        shape: layer.thickness,
        rect,
        label: positioned,
        index,
      });
      cursorY += bandHeight;
    });
    return {
      type: 'section',
      width,
      height,
      viewBox: `0 0 ${width} ${height}`,
      labels,
      shapes,
      edges: [],
      markers: [],
      direction: spec.direction,
      axis: 'vertical',
    };
  }

  const bandHeight = Math.max(150, Math.ceil(maxLabelHeight + 36));
  const widths = spec.layers.map((layer, index) =>
    Math.max(
      thicknessSize(layer.thickness),
      Math.ceil((layerLabels[index]?.width ?? 0) + 28),
    ),
  );
  const width = MARGIN * 2 + widths.reduce((sum, value) => sum + value, 0);
  const height = MARGIN * 2 + bandHeight;
  let cursorX = MARGIN;
  spec.layers.forEach((layer, index) => {
    const bandWidth = widths[index]!;
    const rect = roundedRect({
      x: cursorX,
      y: MARGIN,
      width: bandWidth,
      height: bandHeight,
    });
    const label = layerLabels[index]!;
    const positioned = roundLabel(
      positionLabel(
        label,
        rect.x + (rect.width - label.width) / 2,
        rect.y + (rect.height - label.height) / 2,
      ),
    );
    labels.push(positioned);
    shapes.push({
      id: layer.id,
      category: 'layer',
      shape: layer.thickness,
      rect,
      label: positioned,
      index,
    });
    cursorX += bandWidth;
  });
  return {
    type: 'section',
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    labels,
    shapes,
    edges: [],
    markers: [],
    direction: spec.direction,
    axis: 'horizontal',
  };
}

type DimensionEdge = 'top' | 'right' | 'bottom' | 'left';

const DIMENSION_MARKER_INSET = 6;
const DIMENSION_DEFAULT_EDGES: DimensionEdge[] = ['top', 'right', 'bottom', 'left'];
// First marker on an edge sits at its middle, a second at the quarter point,
// a third at the three-quarter point.
const DIMENSION_EDGE_FRACTIONS = [0.5, 0.25, 0.75];

/** Thickness of the arms of an L shape drawn inside `rect` (shared with Diagram). */
export function lShapeThickness(rect: LayoutRect): number {
  return Math.min(rect.width, rect.height) * 0.36;
}

/**
 * A point on the named outer edge of a rectangle or L shape, `fraction` of the
 * way along it (left to right, top to bottom), moved inside by the marker inset.
 * For an L shape the top edge is the top of the upright arm and the right edge
 * is the end of the bottom arm, so the marker stays on the drawn shape.
 */
function dimensionEdgePoint(
  rect: LayoutRect,
  shape: string,
  edge: DimensionEdge,
  fraction: number,
): LayoutPoint {
  const inset = DIMENSION_MARKER_INSET;
  const left = rect.x;
  const top = rect.y;
  const right = rect.x + rect.width;
  const bottom = rect.y + rect.height;
  const thick = shape === 'l_shape' ? lShapeThickness(rect) : 0;
  switch (edge) {
    case 'top': {
      const end = shape === 'l_shape' ? left + thick : right;
      return { x: left + (end - left) * fraction, y: top + inset };
    }
    case 'right': {
      const start = shape === 'l_shape' ? bottom - thick : top;
      return { x: right - inset, y: start + (bottom - start) * fraction };
    }
    case 'bottom':
      return { x: left + (right - left) * fraction, y: bottom - inset };
    case 'left':
    default:
      return { x: left + inset, y: top + (bottom - top) * fraction };
  }
}

function layoutDimension(
  spec: Extract<DiagramSpec, { type: 'dimension' }>,
  locale: string | undefined,
): DiagramLayout {
  const labels: LayoutLabel[] = [];
  const shapeRect = roundedRect({
    x: MARGIN,
    y: MARGIN,
    width: DIMENSION_SHAPE_WIDTH,
    height: DIMENSION_SHAPE_HEIGHT,
  });
  const sideEntries = spec.sides.map((side, index) => {
    const valueText = `${side.value} ${side.unit}`.trim();
    const text = `${index + 1}. ${side.label}\n${valueText}`;
    const label = makeLabel({
      id: `side:${side.id}`,
      text,
      maxWidth: DIMENSION_LABEL_MAX_WIDTH,
      locale,
      role: 'side',
      nodeId: side.id,
    });
    return { side, label };
  });
  const maxSideWidth = Math.max(0, ...sideEntries.map((item) => item.label.width));
  const labelColumnX = shapeRect.x + shapeRect.width + 36;
  const labelColumnWidth = maxSideWidth;
  let cursorY = MARGIN;
  const rowGap = 10;
  for (const entry of sideEntries) {
    const positioned = roundLabel(
      positionLabel(entry.label, labelColumnX, cursorY),
    );
    labels.push(positioned);
    cursorY += positioned.height + rowGap;
  }
  const width = labelColumnX + labelColumnWidth + MARGIN;
  const contentHeight = Math.max(
    shapeRect.height + MARGIN * 2,
    cursorY - rowGap + MARGIN,
  );
  shapeRect.y = MARGIN + Math.max(0, (contentHeight - MARGIN * 2 - shapeRect.height) / 2);
  const shapes: LayoutShape[] = [
    {
      id: 'shape',
      category: 'form',
      shape: spec.shape,
      rect: shapeRect,
    },
  ];
  const markers: Array<{ index: number; x: number; y: number }> = [];
  if (spec.shape === 'rectangle' || spec.shape === 'l_shape') {
    // Each marker points at the side it measures: the side's own `edge`, or
    // top, right, bottom, left by list order. Never mirrored in Arabic.
    const usedPerEdge = new Map<DimensionEdge, number>();
    spec.sides.forEach((side, index) => {
      const edge = side.edge ?? DIMENSION_DEFAULT_EDGES[index % 4]!;
      const occurrence = usedPerEdge.get(edge) ?? 0;
      usedPerEdge.set(edge, occurrence + 1);
      const point = dimensionEdgePoint(
        shapeRect,
        spec.shape,
        edge,
        DIMENSION_EDGE_FRACTIONS[occurrence] ?? (occurrence + 1) / (occurrence + 2),
      );
      markers.push({ index, ...point });
    });
  } else {
    const count = spec.sides.length;
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / Math.max(1, count) - Math.PI / 2;
      markers.push({
        index,
        x:
          shapeRect.x +
          shapeRect.width / 2 +
          Math.cos(angle) * (shapeRect.width / 2 - DIMENSION_MARKER_INSET),
        y:
          shapeRect.y +
          shapeRect.height / 2 +
          Math.sin(angle) * (shapeRect.height / 2 - DIMENSION_MARKER_INSET),
      });
    }
  }
  return {
    type: 'dimension',
    width,
    height: contentHeight,
    viewBox: `0 0 ${width} ${contentHeight}`,
    labels,
    shapes,
    edges: [],
    markers,
  };
}

function layoutSequence(
  spec: Extract<DiagramSpec, { type: 'sequence' }>,
  locale: string | undefined,
): DiagramLayout {
  const rtl = isArabicLocale(locale);
  const labels: LayoutLabel[] = [];
  const boxLabels = spec.boxes.map((box) =>
    makeLabel({
      id: `box:${box.id}`,
      text: labelText(box.label, spec.notes?.[box.id]),
      maxWidth: SEQUENCE_LABEL_MAX_WIDTH,
      locale,
      role: 'box',
      nodeId: box.id,
    }),
  );
  const boxWidths = boxLabels.map((label) =>
    Math.max(96, Math.ceil(label.width + 28)),
  );
  const boxHeights = boxLabels.map((label) =>
    Math.max(54, Math.ceil(label.height + 22)),
  );
  const rowHeight = Math.max(0, ...boxHeights);
  const totalWidth =
    MARGIN * 2 +
    boxWidths.reduce((sum, value) => sum + value, 0) +
    Math.max(0, boxLabels.length - 1) * SEQUENCE_GAP;
  const height = MARGIN * 2 + rowHeight;
  const shapes: LayoutShape[] = [];
  let cursorX = MARGIN;
  const rectsById = new Map<string, LayoutRect>();
  spec.boxes.forEach((box, index) => {
    const width = boxWidths[index]!;
    const heightForBox = boxHeights[index]!;
    const rect = roundedRect({
      x: cursorX,
      y: MARGIN + (rowHeight - heightForBox) / 2,
      width,
      height: heightForBox,
    });
    rectsById.set(box.id, rect);
    const label = boxLabels[index]!;
    const positioned = roundLabel(
      positionLabel(
        label,
        rect.x + (rect.width - label.width) / 2,
        rect.y + (rect.height - label.height) / 2,
      ),
    );
    labels.push(positioned);
    shapes.push({
      id: box.id,
      category: 'box',
      shape: 'box',
      rect,
      label: positioned,
      index,
    });
    cursorX += width + SEQUENCE_GAP;
  });

  const edges: LayoutEdge[] = [];
  for (let index = 0; index < spec.boxes.length - 1; index += 1) {
    const from = rectsById.get(spec.boxes[index]!.id);
    const to = rectsById.get(spec.boxes[index + 1]!.id);
    if (!from || !to) {
      continue;
    }
    const start = { x: from.x + from.width, y: from.y + from.height / 2 };
    const end = { x: to.x, y: to.y + to.height / 2 };
    edges.push({
      index,
      from: spec.boxes[index]!.id,
      to: spec.boxes[index + 1]!.id,
      kind: 'signal',
      path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      start,
      end,
    });
  }

  if (rtl) {
    const mirroredLabels = new Map<string, LayoutLabel>();
    for (const label of labels) {
      const mirrored = roundLabel(
        positionLabel(label, totalWidth - label.x - label.width, label.y),
      );
      mirroredLabels.set(label.id, mirrored);
    }
    const mirroredShapes = shapes.map((shape, index) => {
      const mirroredRect = roundedRect({
        x: totalWidth - shape.rect.x - shape.rect.width,
        y: shape.rect.y,
        width: shape.rect.width,
        height: shape.rect.height,
      });
      rectsById.set(shape.id, mirroredRect);
      return {
        ...shape,
        rect: mirroredRect,
        label: shape.label
          ? mirroredLabels.get(shape.label.id)
          : undefined,
        index,
      };
    });
    const finalEdges: LayoutEdge[] = [];
    for (let index = 0; index < spec.boxes.length - 1; index += 1) {
      const from = rectsById.get(spec.boxes[index]!.id);
      const to = rectsById.get(spec.boxes[index + 1]!.id);
      if (!from || !to) {
        continue;
      }
      const start = { x: from.x, y: from.y + from.height / 2 };
      const end = { x: to.x + to.width, y: to.y + to.height / 2 };
      finalEdges.push({
        index,
        from: spec.boxes[index]!.id,
        to: spec.boxes[index + 1]!.id,
        kind: 'signal',
        path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
        start,
        end,
      });
    }
    return {
      type: 'sequence',
      width: totalWidth,
      height,
      viewBox: `0 0 ${totalWidth} ${height}`,
      labels: Array.from(mirroredLabels.values()),
      shapes: mirroredShapes,
      edges: finalEdges,
      markers: [],
      axis: 'horizontal',
    };
  }

  return {
    type: 'sequence',
    width: totalWidth,
    height,
    viewBox: `0 0 ${totalWidth} ${height}`,
    labels,
    shapes,
    edges,
    markers: [],
    axis: 'horizontal',
  };
}

function layoutCompare(
  spec: Extract<DiagramSpec, { type: 'compare' }>,
  locale: string | undefined,
  options: DiagramLayoutOptions,
): DiagramLayout {
  const rightLayout = layoutSingleDiagram(spec.right, locale, options, spec.notes);
  const wrongLayout = layoutSingleDiagram(spec.wrong, locale, options, spec.notes);
  const rtl = isArabicLocale(locale);
  const headerFontSize = 15;
  const rightHeader = makeLabel({
    id: 'compare:right',
    text: options.labels?.right ?? 'Right',
    maxWidth: Math.max(80, rightLayout.width - 8),
    fontSize: headerFontSize,
    locale,
    role: 'compare-side',
    anchor: 'middle',
  });
  const wrongHeader = makeLabel({
    id: 'compare:wrong',
    text: options.labels?.wrong ?? 'Wrong',
    maxWidth: Math.max(80, wrongLayout.width - 8),
    fontSize: headerFontSize,
    locale,
    role: 'compare-side',
    anchor: 'middle',
  });
  const headerHeight = Math.max(rightHeader.height, wrongHeader.height);
  const contentTop = MARGIN + headerHeight + 10;
  const panelHeight = Math.max(rightLayout.height, wrongLayout.height);
  const panelsStartX = MARGIN;
  const goodX = rtl
    ? MARGIN + wrongLayout.width + COMPARE_GAP
    : MARGIN;
  const badX = rtl
    ? MARGIN
    : MARGIN + rightLayout.width + COMPARE_GAP;
  const totalWidth =
    MARGIN * 2 + rightLayout.width + wrongLayout.width + COMPARE_GAP;
  const reasonText = options.labels?.reason
    ? `${options.labels.reason}: ${spec.reason}`
    : spec.reason;
  const reasonLabel = makeLabel({
    id: 'compare:reason',
    text: reasonText,
    maxWidth: Math.max(160, totalWidth - MARGIN * 2),
    fontSize: 14,
    locale,
    role: 'compare-reason',
    anchor: 'middle',
  });
  const reasonY = contentTop + panelHeight + 16;
  const totalHeight = reasonY + reasonLabel.height + MARGIN;

  const positionedRightHeader = roundLabel(
    positionLabel(
      rightHeader,
      goodX + Math.max(4, (rightLayout.width - rightHeader.width) / 2),
      MARGIN,
    ),
  );
  const positionedWrongHeader = roundLabel(
    positionLabel(
      wrongHeader,
      badX + Math.max(4, (wrongLayout.width - wrongHeader.width) / 2),
      MARGIN,
    ),
  );
  const positionedReason = roundLabel(
    positionLabel(
      reasonLabel,
      panelsStartX + (totalWidth - MARGIN * 2 - reasonLabel.width) / 2,
      reasonY,
    ),
  );
  const shiftedRight = translateLayout(
    rightLayout,
    goodX,
    contentTop,
  );
  const shiftedWrong = translateLayout(
    wrongLayout,
    badX,
    contentTop,
  );

  const labels: LayoutLabel[] = [
    positionedRightHeader,
    positionedWrongHeader,
    ...shiftedRight.labels,
    ...shiftedWrong.labels,
    positionedReason,
  ];
  const shapes: LayoutShape[] = [
    {
      id: 'compare:panel:right',
      category: 'panel',
      shape: 'right',
      side: 'right',
      rect: roundedRect({
        x: goodX,
        y: contentTop,
        width: rightLayout.width,
        height: rightLayout.height,
      }),
    },
    {
      id: 'compare:panel:wrong',
      category: 'panel',
      shape: 'wrong',
      side: 'wrong',
      rect: roundedRect({
        x: badX,
        y: contentTop,
        width: wrongLayout.width,
        height: wrongLayout.height,
      }),
    },
    ...shiftedRight.shapes,
    ...shiftedWrong.shapes,
  ];
  const edges: LayoutEdge[] = [
    ...shiftedRight.edges,
    ...shiftedWrong.edges,
  ];
  const markers = [
    ...shiftedRight.markers,
    ...shiftedWrong.markers,
  ];
  return {
    type: 'compare',
    width: totalWidth,
    height: totalHeight,
    viewBox: `0 0 ${totalWidth} ${totalHeight}`,
    labels,
    shapes,
    edges,
    markers,
  };
}

function layoutSingleDiagram(
  spec: SingleDiagram,
  locale: string | undefined,
  options: DiagramLayoutOptions,
  parentNotes?: Record<string, string>,
): DiagramLayout {
  const withParentNotes =
    parentNotes
      ? {
          ...spec,
          notes: { ...(spec.notes ?? {}), ...parentNotes },
        }
      : spec;
  switch (withParentNotes.type) {
    case 'flow':
      return layoutFlow(withParentNotes, locale);
    case 'assembly':
      return layoutAssembly(withParentNotes, locale);
    case 'section':
      return layoutSection(withParentNotes, locale);
    case 'dimension':
      return layoutDimension(withParentNotes, locale);
    case 'sequence':
      return layoutSequence(withParentNotes, locale);
  }
}

export function layoutDiagram(
  spec: DiagramSpec,
  optionsInput: (DiagramLayoutOptions & { locale?: string }) | string = {},
): DiagramLayout {
  const options: DiagramLayoutOptions & { locale?: string } =
    typeof optionsInput === 'string' ? { locale: optionsInput } : optionsInput;
  const locale = options.locale;
  if (spec.type === 'compare') {
    return layoutCompare(spec, locale, options);
  }
  return layoutSingleDiagram(spec, locale, options);
}

export const computeDiagramLayout = layoutDiagram;
export const layoutVisualDiagram = layoutDiagram;
export const computeLayout = layoutDiagram;

export function allLabelRectangles(layout: DiagramLayout): LayoutRect[] {
  return layout.labels.map((label) => label.rect);
}

export function findLabelOverlaps(
  layout: DiagramLayout,
): Array<[LayoutLabel, LayoutLabel]> {
  const overlaps: Array<[LayoutLabel, LayoutLabel]> = [];
  for (let first = 0; first < layout.labels.length; first += 1) {
    for (let second = first + 1; second < layout.labels.length; second += 1) {
      const a = layout.labels[first]!;
      const b = layout.labels[second]!;
      if (rectsOverlap(a.rect, b.rect)) {
        overlaps.push([a, b]);
      }
    }
  }
  return overlaps;
}
