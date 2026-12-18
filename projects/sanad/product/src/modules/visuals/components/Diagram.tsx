'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { DiagramSpec } from '../types';
import {
  layoutDiagram,
  lShapeThickness,
  type DiagramLayout,
  type LayoutLabel,
  type LayoutShape,
} from '../layout';

export type DiagramProps = {
  spec: DiagramSpec;
  locale?: string;
  heading?: string;
  title?: string;
  description?: string;
  className?: string;
  /** Optional part id to outline in the drawing, used by practice exercises. */
  highlightId?: string;
};

const NODE_STYLES: Record<
  string,
  { fill: string; stroke: string }
> = {
  source: { fill: 'var(--color-primary-soft)', stroke: 'var(--color-primary)' },
  part: { fill: 'var(--color-info-soft)', stroke: 'var(--color-info)' },
  control: { fill: 'var(--color-warning-soft)', stroke: 'var(--color-warning)' },
  sensor: { fill: 'var(--color-success-soft)', stroke: 'var(--color-success)' },
  outlet: { fill: 'var(--color-page)', stroke: 'var(--color-muted)' },
};

const EDGE_COLORS: Record<string, string> = {
  water: 'var(--color-info)',
  power: 'var(--color-action)',
  air: 'var(--color-muted)',
  fuel: 'var(--color-warning)',
  signal: 'var(--color-primary)',
  mechanical: 'var(--color-ink)',
  axis: 'var(--color-line)',
};

const LAYER_FILLS = [
  'var(--color-primary-soft)',
  'var(--color-info-soft)',
  'var(--color-warning-soft)',
  'var(--color-success-soft)',
  'var(--color-page)',
];

const EDGE_LABEL_BG_PAD = 3;

function edgeColor(kind: string): string {
  return EDGE_COLORS[kind] ?? 'var(--color-ink)';
}

function SvgLabel({
  label,
  isRtl,
}: {
  label: LayoutLabel;
  isRtl: boolean;
}) {
  const anchorX =
    label.anchor === 'middle'
      ? label.x + label.width / 2
      : label.anchor === 'end'
        ? label.x + label.width
        : label.x;
  return (
    <g
      data-label-id={label.id}
      data-label-role={label.role ?? ''}
      data-label-rect={`${label.x} ${label.y} ${label.width} ${label.height}`}
    >
      {label.role === 'edge' ? (
        // Edge labels sit in the gap where their arrow runs; a card-coloured
        // background keeps the line from crossing out the text. Labels are
        // drawn after every edge path, so this rect covers the line.
        <rect
          data-edge-label-bg=""
          x={label.x - EDGE_LABEL_BG_PAD}
          y={label.y - EDGE_LABEL_BG_PAD}
          width={label.width + EDGE_LABEL_BG_PAD * 2}
          height={label.height + EDGE_LABEL_BG_PAD * 2}
          rx={3}
          fill="var(--color-card)"
        />
      ) : null}
      <text
        x={anchorX}
        y={label.y + label.fontSize}
        textAnchor={label.anchor}
        fontSize={label.fontSize}
        fill="var(--color-ink)"
        style={{
          direction: isRtl ? 'rtl' : 'ltr',
          unicodeBidi: 'plaintext',
        }}
      >
        {label.lines.map((line, index) => (
          <tspan
            key={`${label.id}-line-${index}`}
            x={anchorX}
            dy={index === 0 ? 0 : label.lineHeight}
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function PartShape({ shape }: { shape: LayoutShape }) {
  const { rect } = shape;
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2;
  switch (shape.shape) {
    case 'cylinder':
      return (
        <g>
          <rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            rx={rect.height / 3}
            fill="var(--color-info-soft)"
            stroke="var(--color-info)"
            strokeWidth={1.5}
          />
          <ellipse
            cx={cx}
            cy={rect.y + 6}
            rx={rect.width / 2 - 3}
            ry={5}
            fill="var(--color-card)"
            stroke="var(--color-info)"
            strokeWidth={1}
          />
        </g>
      );
    case 'ring':
      return (
        <ellipse
          cx={cx}
          cy={cy}
          rx={Math.max(4, rect.width / 2 - 5)}
          ry={Math.max(4, rect.height / 2 - 5)}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={7}
        />
      );
    case 'plate':
      return (
        <rect
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={3}
          fill="var(--color-info-soft)"
          stroke="var(--color-info)"
          strokeWidth={1.5}
        />
      );
    case 'bolt':
      return (
        <g>
          <rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            rx={3}
            fill="var(--color-card)"
            stroke="var(--color-ink)"
            strokeWidth={1.5}
          />
          <line
            x1={rect.x + 8}
            y1={rect.y + 6}
            x2={rect.x + 8}
            y2={rect.y + rect.height - 6}
            stroke="var(--color-ink)"
            strokeWidth={1}
          />
          <line
            x1={rect.x + rect.width - 12}
            y1={rect.y + 4}
            x2={rect.x + rect.width - 12}
            y2={rect.y + rect.height - 4}
            stroke="var(--color-ink)"
            strokeWidth={1}
          />
        </g>
      );
    case 'seal':
      return (
        <ellipse
          cx={cx}
          cy={cy}
          rx={Math.max(4, rect.width / 2 - 4)}
          ry={Math.max(4, rect.height / 2 - 4)}
          fill="var(--color-warning-soft)"
          stroke="var(--color-warning)"
          strokeWidth={5}
        />
      );
    case 'pipe':
      return (
        <rect
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={rect.height / 2}
          fill="var(--color-info-soft)"
          stroke="var(--color-info)"
          strokeWidth={1.5}
        />
      );
    case 'box':
      return (
        <rect
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={4}
          fill="var(--color-primary-soft)"
          stroke="var(--color-primary)"
          strokeWidth={1.5}
        />
      );
    default:
      return (
        <rect
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={4}
          fill="var(--color-page)"
          stroke="var(--color-line)"
          strokeWidth={1.5}
        />
      );
  }
}

function DimensionForm({ shape }: { shape: LayoutShape }) {
  const { rect } = shape;
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2;
  const fill = 'var(--color-primary-soft)';
  const stroke = 'var(--color-primary)';
  switch (shape.shape) {
    case 'triangle':
      return (
        <polygon
          points={`${cx},${rect.y} ${rect.x},${rect.y + rect.height} ${rect.x + rect.width},${rect.y + rect.height}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={2}
        />
      );
    case 'circle':
      return (
        <ellipse
          cx={cx}
          cy={cy}
          rx={rect.width / 2}
          ry={rect.height / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={2}
        />
      );
    case 'cylinder':
      return (
        <g>
          <rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            rx={rect.height / 4}
            fill={fill}
            stroke={stroke}
            strokeWidth={2}
          />
          <ellipse
            cx={cx}
            cy={rect.y + rect.height * 0.15}
            rx={rect.width / 2 - 4}
            ry={rect.height * 0.12}
            fill="var(--color-card)"
            stroke={stroke}
            strokeWidth={1.5}
          />
        </g>
      );
    case 'l_shape': {
      const x = rect.x;
      const y = rect.y;
      const w = rect.width;
      const h = rect.height;
      const thick = lShapeThickness(rect);
      return (
        <polygon
          points={`${x},${y} ${x + thick},${y} ${x + thick},${y + h - thick} ${x + w},${y + h - thick} ${x + w},${y + h} ${x},${y + h}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={2}
        />
      );
    }
    default:
      return (
        <rect
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={6}
          fill={fill}
          stroke={stroke}
          strokeWidth={2}
        />
      );
  }
}

function renderShape(shape: LayoutShape, index: number) {
  const { rect } = shape;
  if (shape.category === 'node') {
    const style = NODE_STYLES[shape.shape] ?? NODE_STYLES.part!;
    return (
      <rect
        key={`shape-${shape.id}`}
        data-shape-id={shape.id}
        data-shape-category="node"
        x={rect.x}
        y={rect.y}
        width={rect.width}
        height={rect.height}
        rx={10}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={1.5}
      />
    );
  }
  if (shape.category === 'box') {
    return (
      <rect
        key={`shape-${shape.id}`}
        data-shape-id={shape.id}
        data-shape-category="box"
        x={rect.x}
        y={rect.y}
        width={rect.width}
        height={rect.height}
        rx={10}
        fill="var(--color-primary-soft)"
        stroke="var(--color-primary)"
        strokeWidth={1.5}
      />
    );
  }
  if (shape.category === 'layer') {
    return (
      <rect
        key={`shape-${shape.id}`}
        data-shape-id={shape.id}
        data-shape-category="layer"
        x={rect.x}
        y={rect.y}
        width={rect.width}
        height={rect.height}
        fill={LAYER_FILLS[index % LAYER_FILLS.length]}
        stroke="var(--color-line)"
        strokeWidth={1.5}
      />
    );
  }
  if (shape.category === 'panel') {
    return (
      <rect
        key={`shape-${shape.id}`}
        data-shape-id={shape.id}
        data-shape-category="panel"
        x={rect.x}
        y={rect.y}
        width={rect.width}
        height={rect.height}
        rx={12}
        fill="var(--color-page)"
        stroke="var(--color-line)"
        strokeWidth={1}
      />
    );
  }
  if (shape.category === 'form') {
    return (
      <g key={`shape-${shape.id}`} data-shape-id={shape.id} data-shape-category="form">
        <DimensionForm shape={shape} />
      </g>
    );
  }
  return (
    <g key={`shape-${shape.id}`} data-shape-id={shape.id} data-shape-category="part">
      <PartShape shape={shape} />
    </g>
  );
}

function renderLayout(
  layout: DiagramLayout,
  spec: DiagramSpec,
  options: {
    isRtl: boolean;
    markerPrefix: string;
    highlightId?: string;
  },
) {
  const { isRtl, markerPrefix, highlightId } = options;
  const highlightedShapes = highlightId
    ? layout.shapes.filter((shape) => shape.id === highlightId)
    : [];
  const parts = layout.shapes.filter((shape) => shape.category === 'part');
  const axisLine =
    spec.type === 'assembly' && parts.length >= 2
      ? {
          x1: parts[0]!.rect.x + parts[0]!.rect.width / 2,
          y1: parts[0]!.rect.y + parts[0]!.rect.height / 2,
          x2:
            parts[parts.length - 1]!.rect.x +
            parts[parts.length - 1]!.rect.width / 2,
          y2:
            parts[parts.length - 1]!.rect.y +
            parts[parts.length - 1]!.rect.height / 2,
        }
      : null;

  return (
    <g>
      {axisLine ? (
        <line
          x1={axisLine.x1}
          y1={axisLine.y1}
          x2={axisLine.x2}
          y2={axisLine.y2}
          stroke="var(--color-line)"
          strokeWidth={2}
          strokeDasharray="6 6"
        />
      ) : null}
      {layout.edges.map((edge) => (
        <path
          key={`edge-${edge.index}-${edge.from ?? ''}-${edge.to ?? ''}`}
          data-edge-index={edge.index}
          d={edge.path}
          fill="none"
          stroke={edgeColor(edge.kind)}
          strokeWidth={2}
          strokeDasharray={edge.kind === 'signal' ? '5 4' : undefined}
          markerEnd={`url(#${markerPrefix}-${edge.kind})`}
        />
      ))}
      {layout.shapes.map((shape, index) => renderShape(shape, index))}
      {highlightedShapes.map((shape) => (
        <rect
          key={`highlight-${shape.id}`}
          data-highlight-overlay={shape.id}
          x={shape.rect.x - 3}
          y={shape.rect.y - 3}
          width={shape.rect.width + 6}
          height={shape.rect.height + 6}
          rx={12}
          fill="none"
          stroke="var(--color-action)"
          strokeWidth={3}
          pointerEvents="none"
        />
      ))}
      {layout.markers.map((marker) => (
        <g key={`marker-${marker.index}`}>
          <circle
            cx={marker.x}
            cy={marker.y}
            r={10}
            fill="var(--color-card)"
            stroke="var(--color-primary)"
            strokeWidth={1.5}
          />
          <text
            x={marker.x}
            y={marker.y + 4}
            textAnchor="middle"
            fontSize={11}
            fill="var(--color-primary)"
          >
            {marker.index + 1}
          </text>
        </g>
      ))}
      {layout.labels.map((label) => (
        <SvgLabel
          key={label.id}
          label={label}
          isRtl={isRtl}
        />
      ))}
    </g>
  );
}

export function Diagram({
  spec,
  locale = 'en',
  heading,
  title,
  description,
  className,
  highlightId,
}: DiagramProps) {
  const t = useTranslations('visuals');
  const rawId = useId();
  const baseId = `diagram-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const isRtl = locale.toLowerCase().startsWith('ar');
  const layout = layoutDiagram(spec, {
    locale,
    labels: {
      right: t('compare.right'),
      wrong: t('compare.wrong'),
      reason: t('compare.reason'),
    },
  });
  const titleText =
    title?.trim() ||
    heading?.trim() ||
    t(`diagram.types.${spec.type}`);
  const itemsText = layout.labels
    .map((label) => label.text.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('; ');
  const descriptionText =
    description?.trim() ||
    t('diagram.description', {
      title: titleText,
      items: itemsText || t('diagram.noItems'),
    });
  const markerPrefix = `${baseId}-marker`;
  const kinds = new Set<string>(['water', 'power', 'air', 'fuel', 'signal', 'mechanical']);

  return (
    <div
      data-testid="visual-diagram"
      data-diagram-type={spec.type}
      data-diagram-width={layout.width}
      data-diagram-height={layout.height}
      data-highlighted-id={highlightId}
      className={cn('w-full max-w-full overflow-hidden', className)}
    >
      <svg
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
        viewBox={layout.viewBox}
        width={layout.width}
        height={layout.height}
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full max-w-full"
        style={{ fontFamily: 'var(--font-sans)' }}
      >
        <title id={titleId}>{titleText}</title>
        <desc id={descId}>{descriptionText}</desc>
        <defs>
          {Array.from(kinds).map((kind) => (
            <marker
              key={kind}
              id={`${markerPrefix}-${kind}`}
              viewBox="0 0 10 10"
              refX={9}
              refY={5}
              markerWidth={7}
              markerHeight={7}
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={edgeColor(kind)} />
            </marker>
          ))}
        </defs>
        <rect
          x={0}
          y={0}
          width={layout.width}
          height={layout.height}
          fill="var(--color-card)"
        />
        {renderLayout(layout, spec, { isRtl, markerPrefix, highlightId })}
      </svg>
    </div>
  );
}

export default Diagram;
