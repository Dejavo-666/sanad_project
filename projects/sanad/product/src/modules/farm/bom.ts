// Pure bill of materials builder: every non-pipe quantity comes from layout.quantities,
// and pipes add 10% then round up to whole coils or bars.
import type { BomItem, FarmBom, FarmLayout } from './types';

export const PIPE_EXTRA_PERCENT = 10;

export type BomBuildOptions = {
  filterType?: 'disc' | 'screen' | 'sand' | null;
  pumpMotorKw?: number | null;
  method?: string | null;
  cropId?: string | null;
};

function fixedItem(
  key: string,
  category: BomItem['category'],
  nameKey: string,
  quantity: number,
  unit: string,
  extra: Partial<BomItem> = {},
): BomItem {
  return {
    key,
    category,
    nameKey,
    quantity,
    unit,
    drawingQuantity: quantity,
    ...extra,
  };
}

export function buildBom(
  layout: FarmLayout,
  options: BomBuildOptions = {},
): FarmBom {
  const q = layout.quantities;
  const items: BomItem[] = [];

  for (const pipe of q.pipes) {
    const baseLengthM = pipe.lengthM;
    const withExtraLengthM = baseLengthM * (1 + PIPE_EXTRA_PERCENT / 100);
    const packageLengthM = pipe.supplyLengthM > 0 ? pipe.supplyLengthM : 100;
    const packages =
      baseLengthM > 0
        ? Math.max(1, Math.ceil(withExtraLengthM / packageLengthM - 1e-9))
        : 0;
    const purchaseLengthM = packages * packageLengthM;
    items.push({
      key: `pipe-${pipe.material}-${pipe.outsideDiameterMm}`,
      category: 'pipe',
      nameKey: 'bom.items.pipe',
      nameParams: {
        material: pipe.material,
        outsideDiameterMm: pipe.outsideDiameterMm,
        insideDiameterMm: pipe.insideDiameterMm,
        pressureClass: pipe.pressureClass,
      },
      specKey: 'bom.specs.pipeTypical',
      quantity: purchaseLengthM,
      unit: 'm',
      drawingQuantity: baseLengthM,
      diameterMm: pipe.insideDiameterMm,
      material: pipe.material,
      pressureClass: pipe.pressureClass,
      baseLengthM,
      withExtraLengthM,
      purchaseLengthM,
      packageLengthM,
      packageUnit: pipe.supplyUnit,
      packages,
      extraPercent: PIPE_EXTRA_PERCENT,
    });
  }

  if (q.tees > 0) {
    items.push(
      fixedItem('fitting-tee', 'fitting', 'bom.items.tee', q.tees, 'piece'),
    );
  }
  if (q.elbows > 0) {
    items.push(
      fixedItem('fitting-elbow', 'fitting', 'bom.items.elbow', q.elbows, 'piece'),
    );
  }
  if (q.reducers > 0) {
    items.push(
      fixedItem('fitting-reducer', 'fitting', 'bom.items.reducer', q.reducers, 'piece'),
    );
  }
  if (q.endCaps > 0) {
    items.push(
      fixedItem('fitting-end-cap', 'fitting', 'bom.items.endCap', q.endCaps, 'piece'),
    );
  }
  if (q.mainValves > 0) {
    items.push(
      fixedItem(
        'valve-main',
        'valve',
        'bom.items.mainValve',
        q.mainValves,
        'piece',
      ),
    );
  }
  if (q.zoneValves > 0) {
    items.push(
      fixedItem('valve-zone', 'valve', 'bom.items.zoneValve', q.zoneValves, 'piece', {
        nameParams: { count: q.zoneValves },
      }),
    );
  }
  items.push(
    fixedItem('filter', 'filter', 'bom.items.filter', q.filters, 'piece', {
      specKey:
        options.filterType === 'sand'
          ? 'bom.specs.filterSand'
          : options.filterType === 'screen'
            ? 'bom.specs.filterScreen'
            : 'bom.specs.filterDisc',
    }),
  );
  items.push(
    fixedItem('gauge', 'gauge', 'bom.items.gauge', q.gauges, 'piece', {
      specKey: 'bom.specs.gaugePair',
    }),
  );
  items.push(
    fixedItem('air-valve', 'air_valve', 'bom.items.airValve', q.airValves, 'piece'),
  );
  items.push(
    fixedItem('pump', 'pump', 'bom.items.pump', q.pumps, 'piece', {
      specKey: 'bom.specs.pumpMotor',
      specParams: {
        motorKw: options.pumpMotorKw ?? '',
      },
    }),
  );
  items.push(
    fixedItem('emitters', 'emitter', 'bom.items.emitter', q.emitters, 'piece', {
      nameParams: { count: q.emitters },
    }),
  );

  return {
    items,
    lines: items,
    quantities: q,
    pipeExtraPercent: PIPE_EXTRA_PERCENT,
  };
}
