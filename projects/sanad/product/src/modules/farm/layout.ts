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
  const lateralCount = rowCount * zoneCount;
  const laterals: FieldLateral[] = [];
  let lateralSerial = 0;
  for (let zone = 0; zone < zoneCount; zone += 1) {
    for (let row = 0; row < rowCount; row += 1) {
      const yM = rowSpacingM / 2 + row * rowSpacingM;
      const plantCount = distribute(plants, lateralCount, lateralSerial);
      const emitterCount = distribute(input.emitterCount, lateralCount, lateralSerial);
      const xStart = (land.lengthM * zone) / zoneCount;
      const xEnd = (land.lengthM * (zone + 1)) / zoneCount;
      laterals.push({
        id: `lateral-z${zone + 1}-r${row + 1}`,
        zoneIndex: zone,
        lateralIndex: row,
        rowIndex: row,
        yM,
        xStartM: xStart,
        xEndM: xEnd,
        lengthM: lateralLengthM,
        plantCount,
        emitterCount,
        flowM3h: (emitterCount * input.emitterFlowLph) / 1000,
      });
      lateralSerial += 1;
    }
  }

  const zones: FieldZone[] = [];
  for (let zone = 0; zone < zoneCount; zone += 1) {
    const zoneLaterals = laterals.filter((lateral) => lateral.zoneIndex === zone);
    const startX = (land.lengthM * zone) / zoneCount;
    const endX = (land.lengthM * (zone + 1)) / zoneCount;
    zones.push({
      index: zone,
      startXM: startX,
      endXM: endX,
      lateralCount: zoneLaterals.length,
      plantCount: zoneLaterals.reduce((sum, lateral) => sum + lateral.plantCount, 0),
      emitterCount: zoneLaterals.reduce((sum, lateral) => sum + lateral.emitterCount, 0),
      flowM3h: zoneLaterals.reduce((sum, lateral) => sum + lateral.flowM3h, 0),
      polygonM:
        land.shape === 'rectangle'
          ? [
              { x: startX, y: 0 },
              { x: endX, y: 0 },
              { x: endX, y: land.widthM },
              { x: startX, y: land.widthM },
            ]
          : [
              { x: startX, y: 0 },
              { x: endX, y: 0 },
              { x: endX, y: land.widthM },
              { x: startX, y: land.widthM },
            ],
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

  const groupSize = plan.groupedLaterals
    ? Math.ceil(plan.lateralCount / 40)
    : 1;

  for (let zoneIndex = 0; zoneIndex < plan.zones.length; zoneIndex += 1) {
    const zone = plan.zones[zoneIndex];
    if (!zone) {
      continue;
    }
    const xStartSvg = originX + zone.startXM * pxPerM;
    const xEndSvg = originX + zone.endXM * pxPerM;
    const submainX = xStartSvg + Math.min(12, (xEndSvg - xStartSvg) / 3);
    const submainPoints: LayoutPoint[] = [
      { x: submainX, y: bottomY },
      { x: submainX, y: originY },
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

    const zoneLaterals = plan.laterals.filter(
      (lateral) => lateral.zoneIndex === zoneIndex,
    );
    if (plan.groupedLaterals) {
      for (let offset = 0; offset < zoneLaterals.length; offset += groupSize) {
        const group = zoneLaterals.slice(offset, offset + groupSize);
        const first = group[0];
        const last = group[group.length - 1];
        if (!first || !last) {
          continue;
        }
        const ySvg =
          originY + ((first.yM + last.yM) / 2) * pxPerM;
        pipes.push({
          id: `pipe-lateral-z${zoneIndex + 1}-g${Math.floor(offset / groupSize) + 1}`,
          role: 'lateral',
          material: input.pipes.lateral.material,
          outsideDiameterMm: input.pipes.lateral.outsideDiameterMm,
          insideDiameterMm: input.pipes.lateral.insideDiameterMm,
          pressureClass: input.pipes.lateral.pressureClass,
          points: [
            { x: xStartSvg, y: ySvg },
            { x: xEndSvg, y: ySvg },
          ],
          lengthM: input.lateralLengthM * group.length,
          zoneIndex: zoneIndex + 1,
          lateralIndex: Math.floor(offset / groupSize) + 1,
          grouped: true,
          groupedCount: group.length,
        });
      }
    } else {
      for (const lateral of zoneLaterals) {
        const ySvg = originY + lateral.yM * pxPerM;
        pipes.push({
          id: `pipe-${lateral.id}`,
          role: 'lateral',
          material: input.pipes.lateral.material,
          outsideDiameterMm: input.pipes.lateral.outsideDiameterMm,
          insideDiameterMm: input.pipes.lateral.insideDiameterMm,
          pressureClass: input.pipes.lateral.pressureClass,
          points: [
            { x: xStartSvg, y: ySvg },
            { x: xEndSvg, y: ySvg },
          ],
          lengthM: input.lateralLengthM,
          zoneIndex: zoneIndex + 1,
          lateralIndex: lateral.lateralIndex + 1,
          grouped: false,
          groupedCount: 1,
        });
      }
    }
  }

  const totalFlowByZone = input.totalFlowM3h;
  const zones: LayoutZone[] = plan.zones.map((zone, index) => ({
    index: zone.index + 1,
    polygon: zoneSvgPolygons[index] ?? [],
    areaM2: land.areaM2 / plan.zones.length,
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
  }));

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
