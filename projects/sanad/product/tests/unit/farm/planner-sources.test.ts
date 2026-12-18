import { describe, expect, it } from 'vitest';
import { buildInputs, initialForm } from '@/modules/farm/components/FarmPlanner';
import { calculateDesign, FARM_CROPS } from '@/modules/farm/design';

function sourceOf(design: ReturnType<typeof calculateDesign>, key: string): string | undefined {
  return design.assumptions.find((item) => item.key === key)?.source;
}

describe('farm planner input sources', () => {
  it('labels spacing and emitters prefilled from the crop table as typical, not measured', () => {
    const form = { ...initialForm(), lengthM: '100', widthM: '50', availableFlowM3h: '5' };
    const inputs = buildInputs(form, new Set());
    expect(inputs.sources).toMatchObject({
      spacingM: 'typical',
      rowSpacingM: 'typical',
      emittersPerPlant: 'typical',
    });
    const design = calculateDesign(inputs);
    expect(sourceOf(design, 'spacingM')).toBe('typical');
    expect(sourceOf(design, 'rowSpacingM')).toBe('typical');
    expect(sourceOf(design, 'emittersPerPlant')).toBe('typical');
    expect(sourceOf(design, 'land.lengthM')).toBe('measured');
  });

  it('labels a value the user changed as measured, also after choosing another crop', () => {
    const tomato = FARM_CROPS.find((crop) => crop.id === 'tomatoes');
    expect(tomato).toBeDefined();
    const form = {
      ...initialForm(),
      lengthM: '40',
      widthM: '20',
      availableFlowM3h: '5',
      cropId: 'tomatoes',
      spacingM: '0.45',
      rowSpacingM: String(tomato?.rowSpacingM),
      emittersPerPlant: '٢',
    };
    const inputs = buildInputs(form, new Set());
    expect(inputs.sources?.spacingM).toBeUndefined();
    expect(inputs.sources?.rowSpacingM).toBe('typical');
    expect(inputs.sources?.emittersPerPlant).toBe(
      tomato?.defaultEmittersPerPlant === 2 ? 'typical' : undefined,
    );
    const design = calculateDesign(inputs);
    expect(sourceOf(design, 'spacingM')).toBe('measured');
  });

  it('keeps "I do not know" answers as assumed', () => {
    const form = { ...initialForm(), lengthM: '100', widthM: '50', availableFlowM3h: '5' };
    const inputs = buildInputs(form, new Set(['crop'] as const));
    expect(inputs.sources?.spacingM).toBe('assumed');
    expect(inputs.unknownFields).toContain('spacingM');
  });
});
