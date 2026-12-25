'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tech,
} from '@/components/ui';
import type { FarmLayout as FarmLayoutData, LayoutPoint } from '../types';

export type FarmLayoutProps = {
  layout: FarmLayoutData;
  locale?: 'en' | 'ar';
};

const ZONE_COLORS = [
  '#0B5563',
  '#1D4E89',
  '#1B7A43',
  '#8A5A00',
  '#C2410C',
  '#6B21A8',
];

function pointsAttr(points: readonly LayoutPoint[]): string {
  return points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
}

function formatNumber(value: number, locale: 'en' | 'ar'): string {
  if (!Number.isFinite(value)) {
    return '';
  }
  try {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return value.toFixed(2);
  }
}

export function FarmLayout({ layout, locale = 'en' }: FarmLayoutProps) {
  const t = useTranslations('farm');
  const rawId = useId();
  const idPrefix = `farm-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const arrowMarkerId = `${idPrefix}-arrow`;

  const zoneColor = (index: number) => ZONE_COLORS[index % ZONE_COLORS.length] ?? ZONE_COLORS[0]!;

  const pipeLabelPoints = new Map<string, LayoutPoint>();
  for (const pipe of layout.pipes) {
    if (!pipeLabelPoints.has(pipe.role)) {
      const first = pipe.points[0];
      if (first) {
        pipeLabelPoints.set(pipe.role, first);
      }
    }
  }
  const pipeDiameterByRole = new Map<string, number>();
  for (const pipe of layout.pipes) {
    if (!pipeDiameterByRole.has(pipe.role)) {
      pipeDiameterByRole.set(pipe.role, pipe.outsideDiameterMm);
    }
  }

  const tableRows: Array<{ key: string; labelKey: string; value: string }> = [
    {
      key: 'area',
      labelKey: 'layout.table.area',
      value: `${formatNumber(layout.table.areaM2, locale)} m²`,
    },
    {
      key: 'zones',
      labelKey: 'layout.table.zones',
      value: formatNumber(layout.table.zones, locale),
    },
    {
      key: 'plants',
      labelKey: 'layout.table.plants',
      value: formatNumber(layout.table.plants, locale),
    },
    {
      key: 'emitters',
      labelKey: 'layout.table.emitters',
      value: formatNumber(layout.table.emitters, locale),
    },
    {
      key: 'pipeLength',
      labelKey: 'layout.table.pipeLength',
      value: `${formatNumber(layout.table.pipeLengthM, locale)} m`,
    },
    {
      key: 'valves',
      labelKey: 'layout.table.valves',
      value: formatNumber(layout.quantities.valves, locale),
    },
    {
      key: 'tees',
      labelKey: 'layout.table.tees',
      value: formatNumber(layout.quantities.tees, locale),
    },
    {
      key: 'elbows',
      labelKey: 'layout.table.elbows',
      value: formatNumber(layout.quantities.elbows, locale),
    },
    {
      key: 'reducers',
      labelKey: 'layout.table.reducers',
      value: formatNumber(layout.quantities.reducers, locale),
    },
    {
      key: 'endCaps',
      labelKey: 'layout.table.endCaps',
      value: formatNumber(layout.quantities.endCaps, locale),
    },
    {
      key: 'gauges',
      labelKey: 'layout.table.gauges',
      value: formatNumber(layout.quantities.gauges, locale),
    },
    {
      key: 'airValve',
      labelKey: 'layout.table.airValve',
      value: formatNumber(layout.quantities.airValves, locale),
    },
    {
      key: 'filter',
      labelKey: 'layout.table.filter',
      value: formatNumber(layout.quantities.filters, locale),
    },
    {
      key: 'pump',
      labelKey: 'layout.table.pump',
      value: formatNumber(layout.quantities.pumps, locale),
    },
  ];

  const slopeSign =
    layout.slope.heightDifferenceM > 0
      ? '+'
      : layout.slope.heightDifferenceM < 0
        ? '-'
        : '';
  const slopeValue = `${slopeSign}${formatNumber(Math.abs(layout.slope.heightDifferenceM), locale)} m`;

  return (
    <div className="flex flex-col gap-5" data-testid="farm-layout">
      <div
        className="w-full max-w-full overflow-x-auto rounded-card border border-line bg-card"
        role="region"
        aria-label={t('layout.ariaLabel')}
        tabIndex={0}
      >
        <svg
          viewBox={`0 0 ${layout.viewBox.width} ${layout.viewBox.height}`}
          className="h-auto w-full min-w-[560px]"
          role="img"
          aria-label={t('layout.ariaLabel')}
          style={{ direction: 'ltr' }}
          data-testid="farm-drawing-svg"
        >
          <defs>
            {layout.zones.map((zone) => {
              const color = zoneColor(zone.colorIndex);
              const patternId = `${idPrefix}-zone-${zone.index}`;
              return (
                <pattern
                  key={patternId}
                  id={patternId}
                  width="10"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="10" height="10" fill={color} fillOpacity="0.12" />
                  <path
                    d="M0 10 L10 0"
                    fill="none"
                    stroke={color}
                    strokeWidth="1"
                    strokeOpacity="0.35"
                  />
                </pattern>
              );
            })}
            <marker
              id={arrowMarkerId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#14212B" />
            </marker>
          </defs>

          <rect
            x="0"
            y="0"
            width={layout.viewBox.width}
            height={layout.viewBox.height}
            fill="#F4F7F8"
          />

          <polygon
            points={pointsAttr(layout.boundary)}
            fill="#FFFFFF"
            stroke="#14212B"
            strokeWidth="2"
          />

          {layout.zones.map((zone) => {
            const color = zoneColor(zone.colorIndex);
            const centerX =
              zone.polygon.reduce((sum, point) => sum + point.x, 0) /
              Math.max(1, zone.polygon.length);
            const centerY =
              zone.polygon.reduce((sum, point) => sum + point.y, 0) /
              Math.max(1, zone.polygon.length);
            return (
              <g key={`zone-${zone.index}`}>
                <polygon
                  points={pointsAttr(zone.polygon)}
                  fill={`url(#${idPrefix}-zone-${zone.index})`}
                  stroke={color}
                  strokeWidth="1.5"
                  data-testid={`farm-zone-${zone.index}`}
                />
                <text
                  x={centerX}
                  y={centerY}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="600"
                  fill="#14212B"
                >
                  {t('layout.zoneLabel', { index: zone.index })}
                </text>
              </g>
            );
          })}

          {layout.pipes.map((pipe) => {
            const stroke =
              pipe.role === 'main'
                ? '#0B5563'
                : pipe.role === 'submain'
                  ? '#1D4E89'
                  : '#1B7A43';
            const width =
              pipe.role === 'main' ? 5 : pipe.role === 'submain' ? 3 : 1.6;
            return (
              <polyline
                key={pipe.id}
                points={pointsAttr(pipe.points)}
                fill="none"
                stroke={stroke}
                strokeWidth={width}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={pipe.grouped ? '6 4' : undefined}
                data-pipe-role={pipe.role}
                data-testid={pipe.id}
              >
                <title>
                  {t('layout.pipeSizeLabel', {
                    role: t(`layout.roles.${pipe.role}`),
                    diameter: pipe.outsideDiameterMm,
                  })}
                </title>
              </polyline>
            );
          })}

          {(['main', 'submain', 'lateral'] as const).map((role) => {
            const point = pipeLabelPoints.get(role);
            const diameter = pipeDiameterByRole.get(role);
            if (!point || diameter === undefined) {
              return null;
            }
            const yOffset = role === 'main' ? 28 : role === 'submain' ? 16 : -8;
            return (
              <text
                key={`pipe-label-${role}`}
                x={point.x + 4}
                y={point.y + yOffset}
                fontSize="11"
                fontWeight="600"
                fill="#14212B"
              >
                {t('layout.pipeSizeLabel', {
                  role: t(`layout.roles.${role}`),
                  diameter,
                })}
              </text>
            );
          })}

          {layout.symbols.map((symbol) => {
            const { x, y } = symbol.point;
            const label = t(symbol.labelKey);
            if (symbol.kind === 'pump') {
              return (
                <g key={symbol.id} data-testid={symbol.id}>
                  <rect
                    x={x - 9}
                    y={y - 9}
                    width="18"
                    height="18"
                    rx="3"
                    fill="#C2410C"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <title>{label}</title>
                </g>
              );
            }
            if (symbol.kind === 'filter') {
              return (
                <g key={symbol.id} data-testid={symbol.id}>
                  <polygon
                    points={`${x},${y - 10} ${x + 10},${y} ${x},${y + 10} ${x - 10},${y}`}
                    fill="#1D4E89"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <title>{label}</title>
                </g>
              );
            }
            if (symbol.kind === 'source') {
              return (
                <g key={symbol.id} data-testid={symbol.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r="11"
                    fill="#0B5563"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <title>{label}</title>
                </g>
              );
            }
            if (symbol.kind === 'gauge') {
              return (
                <g key={symbol.id} data-testid={symbol.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#14212B"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={x}
                    y1={y}
                    x2={x + 3}
                    y2={y - 3}
                    stroke="#14212B"
                    strokeWidth="1"
                  />
                  <title>{label}</title>
                </g>
              );
            }
            if (symbol.kind === 'air_valve') {
              return (
                <g key={symbol.id} data-testid={symbol.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#8A5A00"
                    strokeWidth="2"
                  />
                  <title>{label}</title>
                </g>
              );
            }
            // Valves (main or zone) as a bow-tie marker.
            return (
              <g key={symbol.id} data-testid={symbol.id}>
                <polygon
                  points={`${x - 6},${y - 5} ${x - 6},${y + 5} ${x},${y} `}
                  fill="#B42318"
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
                <polygon
                  points={`${x + 6},${y - 5} ${x + 6},${y + 5} ${x},${y} `}
                  fill="#B42318"
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
                {symbol.zoneIndex ? (
                  <text
                    x={x}
                    y={y - 9}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#14212B"
                  >
                    {t('layout.zoneLabel', { index: symbol.zoneIndex })}
                  </text>
                ) : null}
                <title>{label}</title>
              </g>
            );
          })}

          <g data-testid="farm-slope-arrow">
            <line
              x1={layout.slope.from.x}
              y1={layout.slope.from.y}
              x2={layout.slope.to.x}
              y2={layout.slope.to.y}
              stroke="#14212B"
              strokeWidth="2"
              markerEnd={`url(#${arrowMarkerId})`}
            />
            <text
              x={layout.slope.from.x}
              y={layout.slope.from.y - 8}
              fontSize="11"
              fontWeight="600"
              fill="#14212B"
            >
              {t('layout.slopeLabel', { value: slopeValue })}
            </text>
          </g>

          {layout.north ? (
            <g data-testid="farm-north-arrow">
              <line
                x1={layout.north.lineFrom.x}
                y1={layout.north.lineFrom.y}
                x2={layout.north.lineTo.x}
                y2={layout.north.lineTo.y}
                stroke="#14212B"
                strokeWidth="2"
                markerEnd={`url(#${arrowMarkerId})`}
              />
              <text
                x={layout.north.lineFrom.x}
                y={layout.north.lineFrom.y + 16}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#14212B"
              >
                {t('layout.legend.north')}
              </text>
            </g>
          ) : null}

          <g data-testid="farm-scale-bar">
            <line
              x1={layout.scaleBar.start.x}
              y1={layout.scaleBar.start.y}
              x2={layout.scaleBar.end.x}
              y2={layout.scaleBar.end.y}
              stroke="#14212B"
              strokeWidth="2"
            />
            <line
              x1={layout.scaleBar.start.x}
              y1={layout.scaleBar.start.y - 4}
              x2={layout.scaleBar.start.x}
              y2={layout.scaleBar.start.y + 4}
              stroke="#14212B"
              strokeWidth="2"
            />
            <line
              x1={layout.scaleBar.end.x}
              y1={layout.scaleBar.end.y - 4}
              x2={layout.scaleBar.end.x}
              y2={layout.scaleBar.end.y + 4}
              stroke="#14212B"
              strokeWidth="2"
            />
            <text
              x={layout.scaleBar.start.x}
              y={layout.scaleBar.start.y + 16}
              fontSize="11"
              fontWeight="600"
              fill="#14212B"
            >
              {t('layout.scaleLabel', {
                length: formatNumber(layout.scaleBar.lengthM, locale),
              })}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
          <h4 className="text-base font-semibold text-ink">
            {t('layout.legendTitle')}
          </h4>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { key: 'boundary', marker: 'line-ink' },
              { key: 'source', marker: 'dot-primary' },
              { key: 'pump', marker: 'square-action' },
              { key: 'filter', marker: 'diamond-info' },
              { key: 'main', marker: 'line-primary' },
              { key: 'submain', marker: 'line-info' },
              { key: 'lateral', marker: 'line-success' },
              { key: 'groupedLateral', marker: 'line-dashed-success' },
              { key: 'zone', marker: 'pattern' },
              { key: 'mainValve', marker: 'valve' },
              { key: 'zoneValve', marker: 'valve' },
              { key: 'gauge', marker: 'gauge' },
              { key: 'airValve', marker: 'air' },
              {
                key:
                  layout.slope.direction === 'up'
                    ? 'slopeUp'
                    : layout.slope.direction === 'down'
                      ? 'slopeDown'
                      : 'slopeLevel',
                marker: 'arrow',
              },
              ...(layout.north ? [{ key: 'north', marker: 'arrow' }] : []),
              { key: 'scaleBar', marker: 'line-ink' },
            ].map((item) => (
              <li key={item.key} className="flex items-center gap-2 text-sm text-ink">
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-7 shrink-0 items-center justify-center"
                >
                  {item.marker === 'line-ink' ? (
                    <span className="h-0.5 w-6 bg-ink" />
                  ) : item.marker === 'dot-primary' ? (
                    <span className="h-3 w-3 rounded-full bg-primary" />
                  ) : item.marker === 'square-action' ? (
                    <span className="h-3 w-3 rounded-sm bg-action" />
                  ) : item.marker === 'diamond-info' ? (
                    <span className="h-3 w-3 rotate-45 bg-info" />
                  ) : item.marker === 'line-primary' ? (
                    <span className="h-1 w-6 rounded-full bg-primary" />
                  ) : item.marker === 'line-info' ? (
                    <span className="h-0.5 w-6 bg-info" />
                  ) : item.marker === 'line-success' ? (
                    <span className="h-0.5 w-6 bg-success" />
                  ) : item.marker === 'line-dashed-success' ? (
                    <span className="h-0.5 w-6 border-t-2 border-dashed border-success" />
                  ) : item.marker === 'pattern' ? (
                    <span className="h-4 w-5 rounded-sm border border-primary bg-primary-soft" />
                  ) : item.marker === 'valve' ? (
                    <span className="h-3 w-4 bg-danger [clip-path:polygon(0_20%,50%_50%,0_80%,100%_80%,50%_50%,100%_20%)]" />
                  ) : item.marker === 'gauge' ? (
                    <span className="h-3 w-3 rounded-full border-2 border-ink" />
                  ) : item.marker === 'air' ? (
                    <span className="h-3 w-3 rounded-full border-2 border-warning" />
                  ) : (
                    <span className="h-0.5 w-6 bg-ink" />
                  )}
                </span>
                <span>{t(`layout.legend.${item.key}`)}</span>
              </li>
            ))}
          </ul>
          {layout.quantities.pipes.length > 0 ? (
            <div className="mt-2 border-t border-line pt-3">
              <p className="text-sm font-semibold text-ink">
                {t('layout.pipeListTitle')}
              </p>
              <ul className="mt-1 flex flex-col gap-1 text-sm text-ink">
                {layout.quantities.pipes.map((pipe) => (
                  <li key={`${pipe.material}-${pipe.outsideDiameterMm}-${pipe.pressureClass}`}>
                    <span dir="auto">
                      {t('layout.pipeSpec', {
                        material: pipe.material,
                        outsideDiameterMm: pipe.outsideDiameterMm,
                        insideDiameterMm: pipe.insideDiameterMm,
                        pressureClass: pipe.pressureClass,
                        lengthM: formatNumber(pipe.lengthM, locale),
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="min-w-0" data-testid="farm-layout-table">
          <Table label={t('layout.tableTitle')}>
            <TableHead>
              <TableRow>
                <TableHeaderCell>{t('layout.tableHeaders.item')}</TableHeaderCell>
                <TableHeaderCell>{t('layout.tableHeaders.value')}</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tableRows.map((row) => (
                <TableRow key={row.key}>
                  <TableCell>{t(row.labelKey)}</TableCell>
                  <TableCell>
                    <Tech>{row.value}</Tech>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
