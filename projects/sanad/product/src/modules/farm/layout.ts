// Pure irrigation field plan and SVG layout data builder (usable in browser and server).
import type {
  DesignPoint,
  FarmLayout,
  FarmMethod,
  FarmWaterSource,
  LayoutPipeSegment,
  LayoutPoint,
  LayoutQuantities,
  LayoutSymbol,
  LayoutZone,
  NormalizedFarmLand,
  PipeSelection,
} from './types';

export type FieldRow = {
  index: number;
  zoneIndex: number;
  lateralIndex: number;
  yM: number;
  plantCount: number;
  emitterCount: number;
  lengthM: number;
};

export type FieldLateral = {
  id: string;
  zoneIndex: number;
  lateralIndex: number;
  rowIndex: number;
  yM: number;
  xStartM: number;
  xEndM: number;
  lengthM: number;
  plantCount: number;
  emitterCount: number;
  flowM3h: number;
};

export type FieldZone = {
  index: number;
  startXM: number;
  endXM: number;
  lateralCount: number;
  plantCount: number;
  emitterCount: number;
  flowM3h: number;
  polygonM: DesignPoint[];
};

export type FieldPlan = {
  rowsAlongX: true;
  rowCount: number;
  plantsPerRow: number;
  plants: number;
  lateralLengthM: number;
  submainLengthM: number;
  laterals: FieldLateral[];
  zones: FieldZone[];
  lateralCount: number;
  groupedLaterals: boolean;
  lateralGroups: number;
};

function distribute(total: number, buckets: number, index: number): number {
  if (buckets <= 0) {
    return 0;
  }
  const base = Math.floor(total / buckets);
  const remainder = total - base * buckets;
  return base + (index < remainder ? 1 : 0);
}

function polygonArea(points: readonly DesignPoint[]): number {
  if (points.length < 3) {
    return 0;
  }
  let sum = 0;
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    if (!a || !b) {
      continue;
    }
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

function clipPolygonToSlab(
  source: readonly DesignPoint[],
  minX: number,
  maxX: number,
): DesignPoint[] {
  let points: DesignPoint[] = source.map((point) => ({
    x: point.x,
    y: point.y,
  }));
  if (points.length < 3) {
    return points;
  }
  const epsilon = 1e-9;
  const clipEdge = (
    input: DesignPoint[],
    inside: (point: DesignPoint) => boolean,
    boundaryX: number,
  ): DesignPoint[] => {
    const result: DesignPoint[] = [];
    if (input.length === 0) {
      return result;
    }
    let previous = input[input.length - 1];
    if (!previous) {
      return result;
    }
    let previousInside = inside(previous);
    for (const current of input) {
      const currentInside = inside(current);
      if (currentInside) {
        if (!previousInside) {
          const dx = current.x - previous.x;
          const t = Math.abs(dx) < 1e-12 ? 0 : (boundaryX - previous.x) / dx;
          result.push({
            x: boundaryX,
            y: previous.y + (current.y - previous.y) * t,
          });
        }
        result.push(current);
      } else if (previousInside) {
        const dx = current.x - previous.x;
        const t = Math.abs(dx) < 1e-12 ? 0 : (boundaryX - previous.x) / dx;
        result.push({
          x: boundaryX,
          y: previous.y + (current.y - previous.y) * t,
        });
      }
      previous = current;
      previousInside = currentInside;
    }
    return result;
  };
  points = clipEdge(points, (point) => point.x >= minX - epsilon, minX);
  points = clipEdge(points, (point) => point.x <= maxX + epsilon, maxX);
  return points;
}

function horizontalIntervals(
  points: readonly DesignPoint[],
  y: number,
): Array<[number, number]> {
  if (points.length < 3) {
    return [];
  }
  const xs: number[] = [];
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    if (!a || !b) {
      continue;
    }
    if (Math.abs(a.y - b.y) < 1e-12) {
      continue;
    }
    if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
      const t = (y - a.y) / (b.y - a.y);
      xs.push(a.x + t * (b.x - a.x));
    }
  }
  xs.sort((left, right) => left - right);
  const intervals: Array<[number, number]> = [];
  for (let index = 0; index + 1 < xs.length; index += 2) {
    const start = xs[index];
    const end = xs[index + 1];
    if (start !== undefined && end !== undefined && end - start > 1e-9) {
      intervals.push([start, end]);
    }
  }
  return intervals;
}

export function computeFieldPlan(input: {
  land: NormalizedFarmLand;
  spacingM: number;
  rowSpacingM: number;
  zoneCount: number;
  emitterCount: number;
  emitterFlowLph: number;
  plants?: number | null;
  lateralLengthM?: number | null;
  submainLengthM?: number | null;
}): FieldPlan {
  const { land, spacingM, rowSpacingM } = input;
  const zoneCount = Math.max(1, Math.round(input.zoneCount));
  const rowCount = Math.max(1, Math.floor(land.widthM / rowSpacingM + 1e-9));
  const plantsPerRow = Math.max(1, Math.floor(land.lengthM / spacingM + 1e-9));
  const gridPlants = rowCount * plantsPerRow;
  const plants =
    input.plants && Number.isFinite(input.plants) && input.plants > 0
      ? Math.max(1, Math.round(input.plants))
      : land.shape === 'rectangle'
        ? gridPlants
        : Math.max(1, Math.floor(land.areaM2 / (spacingM * rowSpacingM) + 1e-9));

  const lateralLengthM =
    input.lateralLengthM && input.lateralLengthM > 0
      ? input.lateralLengthM
      : land.lengthM / zoneCount;
  const submainLengthM =
    input.submainLengthM && input.submainLengthM > 0
      ? input.submainLengthM
      : land.widthM;
  const boundary: DesignPoint[] =
    land.boundaryM.length >= 3
      ? land.boundaryM
      : [
          { x: 0, y: 0 },
          { x: land.lengthM, y: 0 },
          { x: land.lengthM, y: land.widthM },
          { x: 0, y: land.widthM },
        ];
  type LateralGeometry = {
    id: string;
    zoneIndex: number;
    lateralIndex: number;
    rowIndex: number;
    yM: number;
    xStartM: number;
    xEndM: number;
    lengthM: number;
  };
  const geometries: LateralGeometry[] = [];
  for (let zone = 0; zone < zoneCount; zone += 1) {
    const zoneStart = (land.lengthM * zone) / zoneCount;
    const zoneEnd = (land.lengthM * (zone + 1)) / zoneCount;
    for (let row = 0; row < rowCount; row += 1) {
      const yM = rowSpacingM / 2 + row * rowSpacingM;
      const intervals = horizontalIntervals(boundary, yM);
      let segmentIndex = 0;
      for (const [intervalStart, intervalEnd] of intervals) {
        const xStartM = Math.max(intervalStart, zoneStart);
        const xEndM = Math.min(intervalEnd, zoneEnd);
        if (xEndM - xStartM <= 1e-9) {
          continue;
        }
        const lengthM =
          input.lateralLengthM && input.lateralLengthM > 0
            ? input.lateralLengthM
            : xEndM - xStartM;
        const suffix = segmentIndex === 0 ? '' : `-s${segmentIndex + 1}`;
        geometries.push({
          id: `lateral-z${zone + 1}-r${row + 1}${suffix}`,
          zoneIndex: zone,
          lateralIndex: row,
          rowIndex: row,
          yM,
          xStartM,
          xEndM,
          lengthM,
        });
        segmentIndex += 1;
      }
    }
  }
  const fallbackGeometries: LateralGeometry[] =
    geometries.length > 0
      ? geometries
      : Array.from({ length: zoneCount }, (_, zone) => {
          const zoneStart = (land.lengthM * zone) / zoneCount;
          const zoneEnd = (land.lengthM * (zone + 1)) / zoneCount;
          return {
            id: `lateral-z${zone + 1}-r1`,
            zoneIndex: zone,
            lateralIndex: 0,
            rowIndex: 0,
            yM: land.widthM / 2,
            xStartM: zoneStart,
            xEndM: zoneEnd,
            lengthM:
              input.lateralLengthM && input.lateralLengthM > 0
                ? input.lateralLengthM
                : zoneEnd - zoneStart,
          };
        });
  const lateralCount = Math.max(1, fallbackGeometries.length);
  const laterals: FieldLateral[] = fallbackGeometries.map(
    (geometry, serial) => {
      const plantCount = distribute(plants, lateralCount, serial);
      const emitterCount = distribute(input.emitterCount, lateralCount, serial);
      return {
        ...geometry,
        plantCount,
        emitterCount,
        flowM3h: (emitterCount * input.emitterFlowLph) / 1000,
      };
    },
  );

  const zones: FieldZone[] = [];
  for (let zone = 0; zone < zoneCount; zone += 1) {
    const zoneLaterals = laterals.filter((lateral) => lateral.zoneIndex === zone);
    const startX = (land.lengthM * zone) / zoneCount;
    const endX = (land.lengthM * (zone + 1)) / zoneCount;
    const clipped = clipPolygonToSlab(boundary, startX, endX);
    const polygonM =
      clipped.length >= 3
        ? clipped
        : [
            { x: startX, y: 0 },
            { x: endX, y: 0 },
            { x: endX, y: land.widthM },
            { x: startX, y: land.widthM },
          ];
    zones.push({
      index: zone,
      startXM: startX,
      endXM: endX,
      lateralCount: zoneLaterals.length,
      plantCount: zoneLaterals.reduce((sum, lateral) => sum + lateral.plantCount, 0),
      emitterCount: zoneLaterals.reduce((sum, lateral) => sum + lateral.emitterCount, 0),
      flowM3h: zoneLaterals.reduce((sum, lateral) => sum + lateral.flowM3h, 0),
      polygonM,
    });
  }

  const groupedLaterals = lateralCount > 40;
  const groupSize = groupedLaterals ? Math.ceil(lateralCount / 40) : 1;
  const lateralGroups = groupedLaterals
    ? Math.ceil(lateralCount / groupSize)
    : lateralCount;

  return {
    rowsAlongX: true,
    rowCount,
    plantsPerRow,
    plants,
    lateralLengthM,
    submainLengthM,
    laterals,
    zones,
    lateralCount,
    groupedLaterals,
    lateralGroups,
  };
}

export type LayoutBuildInput = {
  land: NormalizedFarmLand;
  plan: FieldPlan;
  zoneCount: number;
  hoursPerZone: number;
  dailyVolumeM3: number;
  mainLengthM: number;
  submainLengthM: number;
  lateralLengthM: number;
  northAngleDeg: number | null;
  heightDifferenceM: number;
  source: FarmWaterSource;
  method: FarmMethod;
  emitterFlowLph: number;
  totalFlowM3h: number;
  flowPerZoneM3h: number;
  emitterCount: number;
  pipes: {
    main: PipeSelection;
    submain: PipeSelection;
    lateral: PipeSelection;
  };
  filterType: 'disc' | 'screen' | 'sand';
  pumpMotorKw: number | null;
};

const VIEW_WIDTH = 900;
const VIEW_HEIGHT = 620;
const MAP_X = 130;
const MAP_Y = 90;
const MAP_WIDTH = 560;
const MAP_HEIGHT = 410;

function pointsToString(points: LayoutPoint[]): string {
  return points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
}

export { pointsToString };

function niceScaleLength(widthM: number): number {
  const candidates = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
  for (const candidate of candidates) {
    if (candidate >= widthM / 5) {
      return candidate;
    }
  }
  return 1000;
}

export function buildLayout(input: LayoutBuildInput): FarmLayout {
  const { land, plan } = input;
  const widthM = Math.max(land.lengthM, 0.001);
  const heightM = Math.max(land.widthM, 0.001);
  const pxPerM = Math.min(MAP_WIDTH / widthM, MAP_HEIGHT / heightM);
  const drawnWidthPx = widthM * pxPerM;
  const drawnHeightPx = heightM * pxPerM;
  const originX = MAP_X + (MAP_WIDTH - drawnWidthPx) / 2;
  const originY = MAP_Y + (MAP_HEIGHT - drawnHeightPx) / 2;

  const toSvg = (point: DesignPoint): LayoutPoint => ({
    x: originX + point.x * pxPerM,
    y: originY + point.y * pxPerM,
  });

  const boundary = land.boundaryM.map(toSvg);
  const bottomY = originY + drawnHeightPx;
  const rightX = originX + drawnWidthPx;

  const sourcePoint: LayoutPoint = {
    x: Math.max(26, originX - 86),
    y: bottomY + 32,
  };
  const entryPoint: LayoutPoint = { x: originX, y: bottomY + 32 };
  const mainEndPoint: LayoutPoint = { x: rightX, y: bottomY + 32 };
  const mainPoints: LayoutPoint[] = [sourcePoint, entryPoint, mainEndPoint];

  const pipes: LayoutPipeSegment[] = [
    {
      id: 'pipe-main',
      role: 'main',
      material: input.pipes.main.material,
      outsideDiameterMm: input.pipes.main.outsideDiameterMm,
      insideDiameterMm: input.pipes.main.insideDiameterMm,
      pressureClass: input.pipes.main.pressureClass,
      points: mainPoints,
      lengthM: input.mainLengthM,
    },
  ];

  const symbols: LayoutSymbol[] = [];
  symbols.push({
    id: 'symbol-source',
    kind: 'source',
    point: sourcePoint,
    labelKey: 'layout.symbols.source',
  });
  const pumpPoint: LayoutPoint = {
    x: Math.max(sourcePoint.x + 22, entryPoint.x - 48),
    y: sourcePoint.y,
  };
  const filterPoint: LayoutPoint = {
    x: Math.max(pumpPoint.x + 24, entryPoint.x - 18),
    y: sourcePoint.y,
  };
  symbols.push({
    id: 'symbol-pump',
    kind: 'pump',
    point: pumpPoint,
    labelKey: 'layout.symbols.pump',
  });
  symbols.push({
    id: 'symbol-filter',
    kind: 'filter',
    point: filterPoint,
    labelKey: 'layout.symbols.filter',
  });
  symbols.push({
    id: 'symbol-gauge-before',
    kind: 'gauge',
    point: { x: filterPoint.x - 10, y: filterPoint.y - 18 },
    labelKey: 'layout.symbols.gaugeBefore',
  });
  symbols.push({
    id: 'symbol-gauge-after',
    kind: 'gauge',
    point: { x: filterPoint.x + 12, y: filterPoint.y - 18 },
    labelKey: 'layout.symbols.gaugeAfter',
  });
  symbols.push({
    id: 'symbol-main-valve',
    kind: 'main_valve',
    point: { x: sourcePoint.x + 20, y: sourcePoint.y - 18 },
    labelKey: 'layout.symbols.mainValve',
  });

  const highAtEnd = input.heightDifferenceM >= 0;
  const airValvePoint: LayoutPoint = highAtEnd
    ? { x: Math.min(rightX, mainEndPoint.x - 8), y: mainEndPoint.y - 20 }
    : { x: sourcePoint.x + 8, y: sourcePoint.y - 20 };
  symbols.push({
    id: 'symbol-air-valve',
    kind: 'air_valve',
    point: airValvePoint,
    labelKey: 'layout.symbols.airValve',
  });

  const zoneSvgPolygons: LayoutPoint[][] = plan.zones.map((zone) => {
    const worldPolygon =
      zone.polygonM.length >= 3
        ? zone.polygonM
        : [
            { x: zone.startXM, y: 0 },
            { x: zone.endXM, y: 0 },
            { x: zone.endXM, y: land.widthM },
            { x: zone.startXM, y: land.widthM },
          ];
    return worldPolygon.map(toSvg);
  });

  for (let zoneIndex = 0; zoneIndex < plan.zones.length; zoneIndex += 1) {
    const zone = plan.zones[zoneIndex];
    if (!zone) {
      continue;
    }
    const xStartSvg = originX + zone.startXM * pxPerM;
    const xEndSvg = originX + zone.endXM * pxPerM;
    const submainX = xStartSvg + Math.min(12, (xEndSvg - xStartSvg) / 3);
    const submainPoints: LayoutPoint[] = [
      { x: submainX, y: originY },
      { x: submainX, y: bottomY + 32 },
    ];
    pipes.push({
      id: `pipe-submain-${zoneIndex + 1}`,
      role: 'submain',
      material: input.pipes.submain.material,
      outsideDiameterMm: input.pipes.submain.outsideDiameterMm,
      insideDiameterMm: input.pipes.submain.insideDiameterMm,
      pressureClass: input.pipes.submain.pressureClass,
      points: submainPoints,
      lengthM: input.submainLengthM,
      zoneIndex: zoneIndex + 1,
    });
    symbols.push({
      id: `symbol-zone-valve-${zoneIndex + 1}`,
      kind: 'zone_valve',
      point: { x: submainX, y: bottomY - 8 },
      zoneIndex: zoneIndex + 1,
      labelKey: 'layout.symbols.zoneValve',
    });
  }

  if (plan.groupedLaterals) {
    const groupSize = Math.max(1, Math.ceil(plan.lateralCount / 40));
    let groupNumber = 0;
    for (let offset = 0; offset < plan.laterals.length; offset += groupSize) {
      const group = plan.laterals.slice(offset, offset + groupSize);
      const first = group[0];
      if (!first) {
        continue;
      }
      groupNumber += 1;
      const minX = Math.min(...group.map((lateral) => lateral.xStartM));
      const maxX = Math.max(...group.map((lateral) => lateral.xEndM));
      const averageY =
        group.reduce((sum, lateral) => sum + lateral.yM, 0) / group.length;
      const totalLength = group.reduce(
        (sum, lateral) => sum + lateral.lengthM,
        0,
      );
      pipes.push({
        id: `pipe-lateral-g${groupNumber}`,
        role: 'lateral',
        material: input.pipes.lateral.material,
        outsideDiameterMm: input.pipes.lateral.outsideDiameterMm,
        insideDiameterMm: input.pipes.lateral.insideDiameterMm,
        pressureClass: input.pipes.lateral.pressureClass,
        points: [
          toSvg({ x: minX, y: averageY }),
          toSvg({ x: maxX, y: averageY }),
        ],
        lengthM: totalLength,
        zoneIndex: first.zoneIndex + 1,
        lateralIndex: groupNumber,
        grouped: true,
        groupedCount: group.length,
      });
    }
  } else {
    for (const lateral of plan.laterals) {
      pipes.push({
        id: `pipe-${lateral.id}`,
        role: 'lateral',
        material: input.pipes.lateral.material,
        outsideDiameterMm: input.pipes.lateral.outsideDiameterMm,
        insideDiameterMm: input.pipes.lateral.insideDiameterMm,
        pressureClass: input.pipes.lateral.pressureClass,
        points: [
          toSvg({ x: lateral.xStartM, y: lateral.yM }),
          toSvg({ x: lateral.xEndM, y: lateral.yM }),
        ],
        lengthM: lateral.lengthM,
        zoneIndex: lateral.zoneIndex + 1,
        lateralIndex: lateral.lateralIndex + 1,
        grouped: false,
        groupedCount: 1,
      });
    }
  }

  const totalFlowByZone = input.totalFlowM3h;
  const zones: LayoutZone[] = plan.zones.map((zone, index) => {
    const areaFromPolygon = polygonArea(zone.polygonM);
    return {
      index: zone.index + 1,
      polygon: zoneSvgPolygons[index] ?? [],
      areaM2:
        areaFromPolygon > 0
          ? areaFromPolygon
          : land.areaM2 / Math.max(1, plan.zones.length),
      lateralCount: zone.lateralCount,
      emitterCount: zone.emitterCount,
      plantCount: zone.plantCount,
      flowM3h:
        zone.flowM3h > 0
          ? zone.flowM3h
          : plan.zones.length > 0
            ? totalFlowByZone / plan.zones.length
            : 0,
      hoursPerDay: input.hoursPerZone,
      colorIndex: index % 6,
    };
  });

  const mainLengthM = input.mainLengthM;
  const submainTotalM = input.submainLengthM * plan.zones.length;
  const lateralTotalM = plan.laterals.reduce(
    (sum, lateral) => sum + lateral.lengthM,
    0,
  );
  const pipesByKey = new Map<
    string,
    LayoutQuantities['pipes'][number]
  >();
  for (const segment of pipes) {
    const key = `${segment.material}|${segment.outsideDiameterMm}|${segment.insideDiameterMm}|${segment.pressureClass}`;
    const existing = pipesByKey.get(key);
    if (existing) {
      existing.lengthM += segment.lengthM;
    } else {
      const sourcePipe =
        segment.role === 'main'
          ? input.pipes.main
          : segment.role === 'submain'
            ? input.pipes.submain
            : input.pipes.lateral;
      pipesByKey.set(key, {
        material: segment.material,
        outsideDiameterMm: segment.outsideDiameterMm,
        insideDiameterMm: segment.insideDiameterMm,
        pressureClass: segment.pressureClass,
        supplyLengthM: sourcePipe.supplyLengthM,
        supplyUnit: sourcePipe.supplyUnit,
        lengthM: segment.lengthM,
      });
    }
  }

  const valves = plan.zones.length + 1;
  const quantities: LayoutQuantities = {
    pipes: Array.from(pipesByKey.values()),
    pipeLengths: {
      mainM: mainLengthM,
      submainM: submainTotalM,
      lateralM: lateralTotalM,
      totalM: mainLengthM + submainTotalM + lateralTotalM,
    },
    zones: plan.zones.length,
    laterals: plan.lateralCount,
    lateralGroups: plan.lateralGroups,
    groupedLaterals: plan.groupedLaterals,
    plants: plan.plants,
    emitters: input.emitterCount,
    valves,
    mainValves: 1,
    zoneValves: plan.zones.length,
    gauges: 2,
    airValves: 1,
    tees: plan.lateralCount + plan.zones.length,
    elbows: plan.zones.length + 2,
    reducers: plan.zones.length + 2,
    endCaps: plan.lateralCount + 1,
    filters: 1,
    pumps: 1,
    sources: 1,
  };

  const slopeDirection: 'up' | 'down' | 'level' =
    input.heightDifferenceM > 0
      ? 'up'
      : input.heightDifferenceM < 0
        ? 'down'
        : 'level';
  const slopeStart: LayoutPoint = { x: originX + 24, y: originY - 34 };
  const slopeEnd: LayoutPoint = {
    x: originX + 170,
    y: originY - 34 - (slopeDirection === 'up' ? 22 : slopeDirection === 'down' ? -22 : 0),
  };

  let north: FarmLayout['north'] = null;
  if (input.northAngleDeg !== null && Number.isFinite(input.northAngleDeg)) {
    const rad = (input.northAngleDeg * Math.PI) / 180;
    const start: LayoutPoint = { x: rightX + 34, y: originY + 74 };
    const length = 38;
    north = {
      angleDeg: input.northAngleDeg,
      lineFrom: start,
      lineTo: {
        x: start.x + Math.sin(rad) * length,
        y: start.y - Math.cos(rad) * length,
      },
    };
  }

  const scaleLengthM = niceScaleLength(widthM);
  const scaleStart: LayoutPoint = { x: originX, y: bottomY + 74 };
  const scaleEnd: LayoutPoint = {
    x: originX + scaleLengthM * pxPerM,
    y: bottomY + 74,
  };

  return {
    viewBox: { width: VIEW_WIDTH, height: VIEW_HEIGHT },
    map: {
      originX,
      originY,
      pxPerM,
      widthM,
      heightM,
    },
    boundary,
    boundaryM: land.boundaryM,
    pipes,
    zones,
    symbols,
    slope: {
      from: slopeStart,
      to: slopeEnd,
      heightDifferenceM: input.heightDifferenceM,
      direction: slopeDirection,
    },
    north,
    scaleBar: {
      start: scaleStart,
      end: scaleEnd,
      lengthM: scaleLengthM,
      pxPerM,
    },
    quantities,
    table: {
      areaM2: land.areaM2,
      areaDunum: land.areaDunum,
      zones: plan.zones.length,
      plants: plan.plants,
      emitters: input.emitterCount,
      pipeLengthM: quantities.pipeLengths.totalM,
    },
  };
}
