'use client';

import { useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  Notice,
  Progress,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tech,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { parseNumber } from '@/lib/hydraulics/units';
import { FARM_CROPS, FARM_SOILS, recommendMethod } from '../design';
import type {
  DesignAssumption,
  FarmDesignInput,
  FarmDesignResult,
  FarmDesignView,
  FarmDesignSuccess,
  InputSource,
} from '../types';
import { FarmLayout } from './FarmLayout';
import { FarmMaterials } from './FarmMaterials';
import { StartFarmGuideButton } from './StartFarmGuideButton';

const STEPS = [
  'land',
  'height',
  'source',
  'flow',
  'pressure',
  'quality',
  'crop',
  'soil',
  'method',
  'hours',
  'eto',
] as const;

type StepKey = (typeof STEPS)[number];

const UNKNOWN_FIELDS: Record<StepKey, string[]> = {
  land: ['land.areaM2', 'land.lengthM', 'land.widthM'],
  height: ['heightDifferenceM'],
  source: ['waterSource'],
  flow: ['availableFlowM3h'],
  pressure: ['waterPressureKpa', 'waterDepthM'],
  quality: ['waterQuality'],
  crop: ['cropId', 'kc', 'spacingM', 'rowSpacingM'],
  soil: ['soilTexture'],
  method: ['method', 'efficiency', 'emitterFlowLph', 'pressureNeededKpa'],
  hours: ['hoursAvailablePerDay'],
  eto: ['etoMmPerDay'],
};

export type FarmFormState = {
  shape: string;
  lengthM: string;
  widthM: string;
  area: string;
  areaUnit: string;
  heightDifferenceM: string;
  waterSource: string;
  tankEntry: boolean;
  energySource: string;
  availableFlowM3h: string;
  bucketVolumeL: string;
  bucketTimeS: string;
  bucketResult: string;
  pressureBar: string;
  waterDepthM: string;
  waterQuality: string;
  salinityPpm: string;
  cropId: string;
  spacingM: string;
  rowSpacingM: string;
  emittersPerPlant: string;
  soilTexture: string;
  method: string;
  emitterFlowLph: string;
  pressureNeededKpa: string;
  hoursAvailablePerDay: string;
  etoChoice: string;
  etoMmPerDay: string;
  usesChemicals: boolean;
};

export function initialForm(): FarmFormState {
  const olive = FARM_CROPS.find((crop) => crop.id === 'olives') ?? FARM_CROPS[0];
  return {
    shape: 'rectangle',
    lengthM: '',
    widthM: '',
    area: '',
    areaUnit: 'm2',
    heightDifferenceM: '',
    waterSource: 'well',
    tankEntry: false,
    energySource: 'unspecified',
    availableFlowM3h: '',
    bucketVolumeL: '',
    bucketTimeS: '',
    bucketResult: '',
    pressureBar: '',
    waterDepthM: '',
    waterQuality: 'unknown',
    salinityPpm: '',
    cropId: olive?.id ?? 'olives',
    spacingM: olive ? String(olive.spacingM) : '',
    rowSpacingM: olive ? String(olive.rowSpacingM) : '',
    emittersPerPlant: olive ? String(olive.defaultEmittersPerPlant) : '',
    soilTexture: 'loam',
    method: 'auto',
    emitterFlowLph: '',
    pressureNeededKpa: '',
    hoursAvailablePerDay: '10',
    etoChoice: 'mild',
    etoMmPerDay: '5',
    usesChemicals: false,
  };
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

export function buildInputs(
  form: FarmFormState,
  unknown: ReadonlySet<StepKey>,
): FarmDesignInput {
  const text = (value: string): string | undefined => {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  };
  const inputs: FarmDesignInput = {
    shape: form.shape,
    lengthM: form.shape === 'custom' ? undefined : text(form.lengthM),
    widthM: form.shape === 'custom' ? undefined : text(form.widthM),
    heightDifferenceM: text(form.heightDifferenceM),
    waterSource: form.waterSource,
    tankEntry: form.tankEntry,
    energySource: form.energySource,
    availableFlowM3h: text(form.availableFlowM3h),
    pressureBar: text(form.pressureBar),
    waterDepthM: text(form.waterDepthM),
    waterQuality: form.waterQuality,
    salinityPpm: text(form.salinityPpm),
    cropId: form.cropId,
    spacingM: text(form.spacingM),
    rowSpacingM: text(form.rowSpacingM),
    emittersPerPlant: text(form.emittersPerPlant),
    soilTexture: form.soilTexture,
    method: form.method,
    emitterFlowLph: text(form.emitterFlowLph),
    pressureNeededKpa: text(form.pressureNeededKpa),
    hoursAvailablePerDay: text(form.hoursAvailablePerDay),
    usesChemicals: form.usesChemicals,
  };
  if (text(form.area) !== undefined) {
    if (form.areaUnit === 'dunum') {
      inputs.areaDunum = text(form.area);
    } else if (form.areaUnit === 'hectare') {
      inputs.areaHectare = text(form.area);
    } else {
      inputs.areaM2 = text(form.area);
    }
  }
  if (form.etoChoice === 'typed') {
    inputs.etoMmPerDay = text(form.etoMmPerDay);
  } else {
    inputs.etoAssumption = form.etoChoice;
  }
  const unknownFields: string[] = [];
  const sources: Record<string, InputSource> = {};
  for (const step of unknown) {
    for (const field of UNKNOWN_FIELDS[step]) {
      if (!unknownFields.includes(field)) {
        unknownFields.push(field);
      }
      sources[field] = 'assumed';
    }
  }
  // Spacing and emitters prefilled from the crop table stay "typical" until the
  // user changes them; only a changed value is measured.
  const crop = FARM_CROPS.find((item) => item.id === form.cropId);
  if (crop) {
    const cropDefaults: Array<[keyof FarmFormState & string, number]> = [
      ['spacingM', crop.spacingM],
      ['rowSpacingM', crop.rowSpacingM],
      ['emittersPerPlant', crop.defaultEmittersPerPlant],
    ];
    for (const [field, defaultValue] of cropDefaults) {
      const value = parseNumber(String(form[field]));
      if (!sources[field] && value !== null && value === defaultValue) {
        sources[field] = 'typical';
      }
    }
  }
  if (unknownFields.length > 0) {
    inputs.unknownFields = unknownFields;
  }
  if (Object.keys(sources).length > 0) {
    inputs.sources = sources;
  }
  return inputs;
}

export type FarmPlannerProps = {
  projectId: string;
  locale: LocaleCode;
  initialDesign?: FarmDesignView | null;
  activeGuide?: { id: string; version: number } | null;
};

export function FarmPlanner({
  projectId,
  locale,
  initialDesign = null,
  activeGuide = null,
}: FarmPlannerProps) {
  const t = useTranslations('farm');
  const router = useRouter();
  const [form, setForm] = useState<FarmFormState>(() => initialForm());
  const [stepIndex, setStepIndex] = useState(0);
  const [unknown, setUnknown] = useState<Set<StepKey>>(new Set());
  const [mode, setMode] = useState<'wizard' | 'result'>(
    initialDesign ? 'result' : 'wizard',
  );
  const [design, setDesign] = useState<FarmDesignResult | null>(
    initialDesign?.result ?? null,
  );
  const [version, setVersion] = useState<number | null>(
    initialDesign?.version ?? null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const step = STEPS[stepIndex] ?? 'land';

  const selectedCrop =
    FARM_CROPS.find((crop) => crop.id === form.cropId) ?? null;
  const recommended = recommendMethod({
    cropCategory: selectedCrop?.category ?? null,
    soilId: form.soilTexture,
    waterQuality: form.waterQuality,
    waterSource: form.waterSource,
  });
  const recommendationReasonName =
    recommended.reasonKey.split('.').pop() ?? 'defaultDrip';

  const update = <K extends keyof FarmFormState>(
    key: K,
    value: FarmFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const markUnknown = () => {
    setUnknown((current) => {
      const next = new Set(current);
      next.add(step);
      return next;
    });
    setForm((current) => {
      switch (step) {
        case 'land':
          return {
            ...current,
            shape: 'custom',
            lengthM: '',
            widthM: '',
            area: '1',
            areaUnit: 'dunum',
          };
        case 'height':
          return { ...current, heightDifferenceM: '0' };
        case 'source':
          return { ...current, waterSource: 'well' };
        case 'flow':
          return { ...current, availableFlowM3h: '5' };
        case 'pressure':
          return { ...current, pressureBar: '', waterDepthM: '' };
        case 'quality':
          return { ...current, waterQuality: 'unknown' };
        case 'crop':
          return { ...current, cropId: 'olives' };
        case 'soil':
          return { ...current, soilTexture: 'loam' };
        case 'method':
          return { ...current, method: 'auto' };
        case 'hours':
          return { ...current, hoursAvailablePerDay: '12' };
        case 'eto':
          return { ...current, etoChoice: 'mild', etoMmPerDay: '5' };
        default:
          return current;
      }
    });
  };

  const onCropChange = (cropId: string) => {
    const crop = FARM_CROPS.find((item) => item.id === cropId);
    setForm((current) => ({
      ...current,
      cropId,
      spacingM: crop ? String(crop.spacingM) : current.spacingM,
      rowSpacingM: crop ? String(crop.rowSpacingM) : current.rowSpacingM,
      emittersPerPlant: crop
        ? String(crop.defaultEmittersPerPlant)
        : current.emittersPerPlant,
    }));
  };

  const calculateBucketFlow = () => {
    const volume = parseNumber(form.bucketVolumeL);
    const seconds = parseNumber(form.bucketTimeS);
    if (volume !== null && seconds !== null && volume > 0 && seconds > 0) {
      const flow = (volume / seconds) * 3.6;
      update('availableFlowM3h', flow.toFixed(3));
      update(
        'bucketResult',
        t('wizard.steps.flow.bucketResult', {
          flow: formatNumber(flow, locale),
        }),
      );
      setUnknown((current) => {
        const next = new Set(current);
        next.delete('flow');
        return next;
      });
    }
  };

  const submitDesign = async () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const inputs = buildInputs(form, unknown);
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/farm-design`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ inputs }),
        },
      );
      let payload: { design?: FarmDesignView; error?: { message?: string } } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }
      if (!response.ok || !payload.design) {
        setSubmitError(payload.error?.message ?? t('saveError'));
        setSubmitting(false);
        return;
      }
      setDesign(payload.design.result);
      setVersion(payload.design.version);
      setMode('result');
      // The plan's hazards count for the safety check further down the page.
      router.refresh();
    } catch {
      setSubmitError(t('saveError'));
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => {
    if (stepIndex >= STEPS.length - 1) {
      void submitDesign();
      return;
    }
    setStepIndex((current) => Math.min(STEPS.length - 1, current + 1));
  };
  const prevStep = () => {
    setStepIndex((current) => Math.max(0, current - 1));
  };

  const renderStepFields = () => {
    switch (step) {
      case 'land':
        return (
          <div className="flex flex-col gap-4">
            <Field label={t('wizard.steps.land.shapeLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-shape"
                  value={form.shape}
                  onChange={(event) => update('shape', event.target.value)}
                  options={[
                    { value: 'rectangle', label: t('wizard.steps.land.shapes.rectangle') },
                    { value: 'l_shape', label: t('wizard.steps.land.shapes.lShape') },
                    { value: 'custom', label: t('wizard.steps.land.shapes.custom') },
                  ]}
                />
              )}
            </Field>
            {form.shape !== 'custom' ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={t('wizard.steps.land.lengthLabel')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      data-testid="farm-length"
                      inputMode="decimal"
                      value={form.lengthM}
                      onChange={(event) => update('lengthM', event.target.value)}
                    />
                  )}
                </Field>
                <Field label={t('wizard.steps.land.widthLabel')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      data-testid="farm-width"
                      inputMode="decimal"
                      value={form.widthM}
                      onChange={(event) => update('widthM', event.target.value)}
                    />
                  )}
                </Field>
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('wizard.steps.land.areaLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-area"
                    inputMode="decimal"
                    value={form.area}
                    onChange={(event) => update('area', event.target.value)}
                  />
                )}
              </Field>
              <Field label={t('wizard.steps.land.areaUnitLabel')}>
                {(control) => (
                  <Select
                    id={control.id}
                    data-testid="farm-area-unit"
                    value={form.areaUnit}
                    onChange={(event) => update('areaUnit', event.target.value)}
                    options={[
                      { value: 'm2', label: t('wizard.steps.land.areaUnits.m2') },
                      { value: 'dunum', label: t('wizard.steps.land.areaUnits.dunum') },
                      { value: 'hectare', label: t('wizard.steps.land.areaUnits.hectare') },
                    ]}
                  />
                )}
              </Field>
            </div>
          </div>
        );
      case 'height':
        return (
          <Field label={t('wizard.steps.height.fieldLabel')}>
            {(control) => (
              <Input
                id={control.id}
                data-testid="farm-height"
                inputMode="decimal"
                value={form.heightDifferenceM}
                onChange={(event) =>
                  update('heightDifferenceM', event.target.value)
                }
              />
            )}
          </Field>
        );
      case 'source':
        return (
          <div className="flex flex-col gap-4">
            <Field label={t('wizard.steps.source.fieldLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-source"
                  value={form.waterSource}
                  onChange={(event) => update('waterSource', event.target.value)}
                  options={[
                    { value: 'well', label: t('wizard.steps.source.options.well') },
                    { value: 'deep_well', label: t('wizard.steps.source.options.deep_well') },
                    { value: 'mains', label: t('wizard.steps.source.options.mains') },
                    { value: 'pond', label: t('wizard.steps.source.options.pond') },
                    { value: 'canal', label: t('wizard.steps.source.options.canal') },
                    { value: 'tank', label: t('wizard.steps.source.options.tank') },
                    { value: 'rain', label: t('wizard.steps.source.options.rain') },
                    { value: 'other', label: t('wizard.steps.source.options.other') },
                  ]}
                />
              )}
            </Field>
            <Checkbox
              data-testid="farm-tank-entry"
              label={t('wizard.steps.source.tankEntryLabel')}
              description={t('wizard.steps.source.tankEntryDescription')}
              checked={form.tankEntry}
              onChange={(event) => update('tankEntry', event.target.checked)}
            />
            <Field label={t('wizard.steps.source.energyLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-energy"
                  value={form.energySource}
                  onChange={(event) => update('energySource', event.target.value)}
                  options={[
                    { value: 'unspecified', label: t('wizard.steps.source.energyOptions.unspecified') },
                    { value: 'mains_socket', label: t('wizard.steps.source.energyOptions.mains_socket') },
                    { value: 'grid_connection', label: t('wizard.steps.source.energyOptions.grid_connection') },
                    { value: 'solar', label: t('wizard.steps.source.energyOptions.solar') },
                    { value: 'diesel', label: t('wizard.steps.source.energyOptions.diesel') },
                    { value: 'other', label: t('wizard.steps.source.energyOptions.other') },
                  ]}
                />
              )}
            </Field>
            <Checkbox
              data-testid="farm-chemicals"
              label={t('wizard.steps.source.chemicalsLabel')}
              description={t('wizard.steps.source.chemicalsDescription')}
              checked={form.usesChemicals}
              onChange={(event) => update('usesChemicals', event.target.checked)}
            />
          </div>
        );
      case 'flow':
        return (
          <div className="flex flex-col gap-4">
            <Field label={t('wizard.steps.flow.directLabel')}>
              {(control) => (
                <Input
                  id={control.id}
                  data-testid="farm-flow"
                  inputMode="decimal"
                  value={form.availableFlowM3h}
                  onChange={(event) =>
                    update('availableFlowM3h', event.target.value)
                  }
                />
              )}
            </Field>
            <div className="flex flex-col gap-3 rounded-card border border-line bg-page p-4">
              <h3 className="text-base font-semibold text-ink">
                {t('wizard.steps.flow.bucketTitle')}
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label={t('wizard.steps.flow.bucketVolumeLabel')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      data-testid="farm-bucket-volume"
                      inputMode="decimal"
                      value={form.bucketVolumeL}
                      onChange={(event) =>
                        update('bucketVolumeL', event.target.value)
                      }
                    />
                  )}
                </Field>
                <Field label={t('wizard.steps.flow.bucketTimeLabel')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      data-testid="farm-bucket-time"
                      inputMode="decimal"
                      value={form.bucketTimeS}
                      onChange={(event) => update('bucketTimeS', event.target.value)}
                    />
                  )}
                </Field>
              </div>
              <div>
                <Button
                  variant="secondary"
                  onClick={calculateBucketFlow}
                  data-testid="farm-bucket-calculate"
                >
                  {t('wizard.steps.flow.bucketCalculate')}
                </Button>
              </div>
              {form.bucketResult ? (
                <p role="status" className="text-sm font-medium text-success">
                  <Tech>{form.bucketResult}</Tech>
                </p>
              ) : null}
            </div>
          </div>
        );
      case 'pressure':
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('wizard.steps.pressure.pressureLabel')}>
              {(control) => (
                <Input
                  id={control.id}
                  data-testid="farm-pressure"
                  inputMode="decimal"
                  value={form.pressureBar}
                  onChange={(event) => update('pressureBar', event.target.value)}
                />
              )}
            </Field>
            <Field label={t('wizard.steps.pressure.depthLabel')}>
              {(control) => (
                <Input
                  id={control.id}
                  data-testid="farm-depth"
                  inputMode="decimal"
                  value={form.waterDepthM}
                  onChange={(event) => update('waterDepthM', event.target.value)}
                />
              )}
            </Field>
          </div>
        );
      case 'quality':
        return (
          <div className="flex flex-col gap-4">
            <Field label={t('wizard.steps.quality.fieldLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-quality"
                  value={form.waterQuality}
                  onChange={(event) => update('waterQuality', event.target.value)}
                  options={[
                    { value: 'good', label: t('wizard.steps.quality.options.good') },
                    { value: 'unknown', label: t('wizard.steps.quality.options.unknown') },
                    { value: 'salty', label: t('wizard.steps.quality.options.salty') },
                    { value: 'other', label: t('wizard.steps.quality.options.other') },
                  ]}
                />
              )}
            </Field>
            <Field label={t('wizard.steps.quality.salinityLabel')}>
              {(control) => (
                <Input
                  id={control.id}
                  data-testid="farm-salinity"
                  inputMode="decimal"
                  value={form.salinityPpm}
                  onChange={(event) => update('salinityPpm', event.target.value)}
                />
              )}
            </Field>
          </div>
        );
      case 'crop':
        return (
          <div className="flex flex-col gap-4">
            <Field label={t('wizard.steps.crop.cropLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-crop"
                  value={form.cropId}
                  onChange={(event) => onCropChange(event.target.value)}
                  options={FARM_CROPS.map((crop) => ({
                    value: crop.id,
                    label: crop.name[locale],
                  }))}
                />
              )}
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label={t('wizard.steps.crop.spacingLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-spacing"
                    inputMode="decimal"
                    value={form.spacingM}
                    onChange={(event) => update('spacingM', event.target.value)}
                  />
                )}
              </Field>
              <Field label={t('wizard.steps.crop.rowSpacingLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-row-spacing"
                    inputMode="decimal"
                    value={form.rowSpacingM}
                    onChange={(event) => update('rowSpacingM', event.target.value)}
                  />
                )}
              </Field>
              <Field label={t('wizard.steps.crop.emittersLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-emitters"
                    inputMode="decimal"
                    value={form.emittersPerPlant}
                    onChange={(event) =>
                      update('emittersPerPlant', event.target.value)
                    }
                  />
                )}
              </Field>
            </div>
            <p className="text-sm text-muted">
              {t('wizard.steps.crop.sourceNote')}
            </p>
          </div>
        );
      case 'soil':
        return (
          <Field label={t('wizard.steps.soil.soilLabel')}>
            {(control) => (
              <Select
                id={control.id}
                data-testid="farm-soil"
                value={form.soilTexture}
                onChange={(event) => update('soilTexture', event.target.value)}
                options={FARM_SOILS.map((soil) => ({
                  value: soil.id,
                  label: soil.texture[locale],
                }))}
              />
            )}
          </Field>
        );
      case 'method':
        return (
          <div className="flex flex-col gap-4">
            <Notice tone="info" title={t('wizard.steps.method.recommendationLabel')}>
              <p className="font-semibold text-ink">
                {t(`wizard.steps.method.options.${recommended.method}`)}
              </p>
              <p>{t(`wizard.steps.method.recommendationReasons.${recommendationReasonName}`)}</p>
            </Notice>
            <Field label={t('wizard.steps.method.methodLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-method"
                  value={form.method}
                  onChange={(event) => update('method', event.target.value)}
                  options={[
                    { value: 'auto', label: t('wizard.steps.method.options.auto') },
                    { value: 'drip', label: t('wizard.steps.method.options.drip') },
                    { value: 'sprinkler', label: t('wizard.steps.method.options.sprinkler') },
                    { value: 'surface', label: t('wizard.steps.method.options.surface') },
                  ]}
                />
              )}
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t('wizard.steps.method.emitterFlowLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-emitter-flow"
                    inputMode="decimal"
                    value={form.emitterFlowLph}
                    onChange={(event) =>
                      update('emitterFlowLph', event.target.value)
                    }
                  />
                )}
              </Field>
              <Field label={t('wizard.steps.method.pressureNeededLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-emitter-pressure"
                    inputMode="decimal"
                    value={form.pressureNeededKpa}
                    onChange={(event) =>
                      update('pressureNeededKpa', event.target.value)
                    }
                  />
                )}
              </Field>
            </div>
          </div>
        );
      case 'hours':
        return (
          <Field label={t('wizard.steps.hours.fieldLabel')}>
            {(control) => (
              <Input
                id={control.id}
                data-testid="farm-hours"
                inputMode="decimal"
                value={form.hoursAvailablePerDay}
                onChange={(event) =>
                  update('hoursAvailablePerDay', event.target.value)
                }
              />
            )}
          </Field>
        );
      case 'eto':
        return (
          <div className="flex flex-col gap-4">
            <Field label={t('wizard.steps.eto.choiceLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="farm-eto-choice"
                  value={form.etoChoice}
                  onChange={(event) => update('etoChoice', event.target.value)}
                  options={[
                    { value: 'hot_dry', label: t('wizard.steps.eto.options.hot_dry') },
                    { value: 'mild', label: t('wizard.steps.eto.options.mild') },
                    { value: 'cool', label: t('wizard.steps.eto.options.cool') },
                    { value: 'typed', label: t('wizard.steps.eto.options.typed') },
                  ]}
                />
              )}
            </Field>
            {form.etoChoice === 'typed' ? (
              <Field label={t('wizard.steps.eto.typedLabel')}>
                {(control) => (
                  <Input
                    id={control.id}
                    data-testid="farm-eto"
                    inputMode="decimal"
                    value={form.etoMmPerDay}
                    onChange={(event) => update('etoMmPerDay', event.target.value)}
                  />
                )}
              </Field>
            ) : null}
          </div>
        );
      default:
        return null;
    }
  };

  const renderAssumptionValue = (
    assumption: DesignAssumption,
    result: FarmDesignSuccess,
  ) => {
    if (assumption.key === 'cropId') {
      return <span dir="auto">{result.crop.name[locale]}</span>;
    }
    if (assumption.key === 'soilTexture') {
      const soil = FARM_SOILS.find((item) => item.id === assumption.value);
      return <span dir="auto">{soil ? soil.texture[locale] : String(assumption.value)}</span>;
    }
    if (assumption.key === 'waterSource') {
      return (
        <span dir="auto">
          {t(`wizard.steps.source.options.${String(assumption.value)}`)}
        </span>
      );
    }
    if (assumption.key === 'waterQuality') {
      return (
        <span dir="auto">
          {t(`wizard.steps.quality.options.${String(assumption.value)}`)}
        </span>
      );
    }
    if (assumption.key === 'method') {
      return (
        <span dir="auto">
          {t(`wizard.steps.method.options.${String(assumption.value)}`)}
        </span>
      );
    }
    if (typeof assumption.value === 'number') {
      return (
        <Tech>
          {formatNumber(assumption.value, locale)}
          {assumption.unit ? ` ${assumption.unit}` : ''}
        </Tech>
      );
    }
    return (
      <span dir="auto">
        {assumption.value}
        {assumption.unit ? (
          <>
            {' '}
            <Tech>{assumption.unit}</Tech>
          </>
        ) : null}
      </span>
    );
  };

  const renderFormulaInputs = (formula: FarmDesignSuccess['formulas'][number]) => (
    <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {Object.entries(formula.inputs).map(([key, value]) => (
        <div key={key} className="flex items-baseline gap-1">
          <dt>{t(`formulaInputs.${key}`)}</dt>
          <dd className="font-medium text-ink">
            <Tech>
              {typeof value === 'number' ? formatNumber(value, locale) : value}
            </Tech>
          </dd>
        </div>
      ))}
    </dl>
  );

  if (mode === 'result' && design) {
    if (!design.ok) {
      return (
        <div className="flex flex-col gap-5" data-testid="farm-result">
          <div data-testid="farm-preliminary-notice" className="print:block">
            <Notice tone="danger" live title={t('result.title')}>
              {t('result.preliminaryNotice')}
            </Notice>
          </div>
          <Card padding="lg">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <TrustBadge level={design.trust} />
                {version !== null ? (
                  <Badge tone="primary">
                    {t('result.designVersion', { version })}
                  </Badge>
                ) : null}
              </div>
              <h3 className="text-lg font-semibold text-danger">
                {t('result.errorsTitle')}
              </h3>
              <p className="text-sm text-muted">{t('result.errorsIntro')}</p>
              <ul className="flex flex-col gap-4">
                {design.errors.map((problem, index) => (
                  <li
                    key={`${problem.code}-${index}`}
                    className="rounded-card border border-danger/30 bg-danger-soft p-4"
                  >
                    <p dir="auto" className="text-base font-medium text-ink">
                      {t(problem.messageKey, problem.params)}
                    </p>
                    {problem.blockingValue !== undefined ? (
                      <p className="mt-2 text-sm text-ink">
                        {t('result.blockingValue')}:{' '}
                        <Tech>
                          {formatNumber(problem.blockingValue, locale)}
                          {problem.unit ? ` ${problem.unit}` : ''}
                        </Tech>
                      </p>
                    ) : null}
                    {problem.limit !== undefined ? (
                      <p className="text-sm text-ink">
                        {t('result.limit')}:{' '}
                        <Tech>
                          {formatNumber(problem.limit, locale)}
                          {problem.unit ? ` ${problem.unit}` : ''}
                        </Tech>
                      </p>
                    ) : null}
                    {problem.suggestionKeys.length > 0 ? (
                      <div className="mt-2">
                        <p className="text-sm font-semibold text-ink">
                          {t('result.whatToChange')}
                        </p>
                        <ul className="mt-1 list-disc ps-5 text-sm text-ink">
                          {problem.suggestionKeys.map((key) => (
                            <li key={key}>{t(key)}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div>
                <Button
                  variant="secondary"
                  onClick={() => setMode('wizard')}
                  data-testid="farm-edit-answers"
                >
                  {t('editAnswers')}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    const success = design;
    const pipeSummary = (pipe: FarmDesignSuccess['pipes']['main']) => (
      <Tech>
        {formatNumber(pipe.outsideDiameterMm, locale)} /{' '}
        {formatNumber(pipe.insideDiameterMm, locale)} mm {pipe.pressureClass}
      </Tech>
    );
    const summaryItems: Array<{ key: string; value: ReactNode }> = [
      {
        key: 'area',
        value: (
          <span className="flex flex-wrap items-center gap-1">
            <Tech>{formatNumber(success.land.areaM2, locale)} m²</Tech>
            <span className="flex items-center gap-1">
              (<Tech>{formatNumber(success.land.areaDunum, locale)}</Tech>
              <span>{t('units.dunum')}</span>)
            </span>
          </span>
        ),
      },
      { key: 'crop', value: <span dir="auto">{success.crop.name[locale]}</span> },
      {
        key: 'method',
        value: <span dir="auto">{t(`wizard.steps.method.options.${success.inputs.method}`)}</span>,
      },
      {
        key: 'dailyWater',
        value: <Tech>{formatNumber(success.water.dailyVolumeM3, locale)} m³/day</Tech>,
      },
      {
        key: 'etc',
        value: <Tech>{formatNumber(success.crop.etcMm, locale)} mm/day</Tech>,
      },
      {
        key: 'gross',
        value: <Tech>{formatNumber(success.crop.grossMm, locale)} mm/day</Tech>,
      },
      {
        key: 'plants',
        value: <Tech>{formatNumber(success.crop.plants, locale)}</Tech>,
      },
      {
        key: 'emitters',
        value: <Tech>{formatNumber(success.emitters.emitterCount, locale)}</Tech>,
      },
      {
        key: 'emitterFlow',
        value: <Tech>{formatNumber(success.emitters.emitterFlowLph, locale)} L/h</Tech>,
      },
      {
        key: 'totalFlow',
        value: <Tech>{formatNumber(success.emitters.totalFlowM3h, locale)} m³/h</Tech>,
      },
      {
        key: 'zones',
        value: <Tech>{formatNumber(success.emitters.zoneCount, locale)}</Tech>,
      },
      {
        key: 'zoneFlow',
        value: <Tech>{formatNumber(success.emitters.flowPerZoneM3h, locale)} m³/h</Tech>,
      },
      {
        key: 'hoursPerZone',
        value: <Tech>{formatNumber(success.emitters.hoursPerZone, locale)} h</Tech>,
      },
      {
        key: 'hoursTotal',
        value: <Tech>{formatNumber(success.emitters.hoursTotalAllZones, locale)} h</Tech>,
      },
      {
        key: 'hoursAvailable',
        value: <Tech>{formatNumber(success.emitters.hoursAvailablePerDay, locale)} h</Tech>,
      },
      {
        key: 'storage',
        value: <Tech>{formatNumber(success.water.storage.storageVolumeM3, locale)} m³</Tech>,
      },
      { key: 'mainPipe', value: pipeSummary(success.pipes.main) },
      { key: 'submainPipe', value: pipeSummary(success.pipes.submain) },
      { key: 'lateralPipe', value: pipeSummary(success.pipes.lateral) },
      {
        key: 'pump',
        value:
          success.pump.motorKw !== null ? (
            <Tech>{formatNumber(success.pump.motorKw, locale)} kW</Tech>
          ) : (
            ''
          ),
      },
      {
        key: 'filter',
        value: (
          <span dir="auto">
            {t(success.filter.typeKey)} — {t(success.filter.ratingKey)}
          </span>
        ),
      },
    ];

    return (
      <div className="flex flex-col gap-6" data-testid="farm-result">
        <div data-testid="farm-preliminary-notice" className="print:block">
          <Notice tone="danger" live title={t('result.title')}>
            {t('result.preliminaryNotice')}
          </Notice>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TrustBadge level={success.trust} />
          {version !== null ? (
            <Badge tone="primary">
              {t('result.designVersion', { version })}
            </Badge>
          ) : null}
          <Button
            variant="secondary"
            onClick={() => setMode('wizard')}
            data-testid="farm-edit-answers"
          >
            {t('editAnswers')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => window.print()}
            data-testid="farm-print-button"
          >
            {t('result.print')}
          </Button>
        </div>

        {success.safety.flags.length > 0 ? (
          <Notice tone="warning">{t('result.safetyNote')}</Notice>
        ) : null}

        {success.warnings.length > 0 ? (
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold text-ink">
              {t('result.warningsTitle')}
            </h3>
            {success.warnings.map((warning, index) => (
              <Notice key={`${warning.code}-${index}`} tone="warning">
                {t(warning.messageKey, warning.params)}
              </Notice>
            ))}
          </div>
        ) : null}

        <Card padding="lg" data-testid="farm-summary">
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-ink">
              {t('result.summaryTitle')}
            </h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {summaryItems.map((item) => (
                <div
                  key={item.key}
                  className="rounded-card border border-line bg-page p-3"
                >
                  <dt className="text-sm text-muted">
                    {t(`result.summary.${item.key}`)}
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-ink">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Card>

        <section className="flex flex-col gap-3" data-testid="farm-assumptions">
          <h3 className="text-lg font-semibold text-ink">
            {t('inputSources.title')}
          </h3>
          <Table label={t('inputSources.title')}>
            <TableHead>
              <TableRow>
                <TableHeaderCell>{t('layout.tableHeaders.item')}</TableHeaderCell>
                <TableHeaderCell>{t('result.valueLabel')}</TableHeaderCell>
                <TableHeaderCell>{t('inputSources.sourceColumn')}</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {success.assumptions.map((assumption) => (
                <TableRow key={assumption.key}>
                  <TableCell>{t(assumption.labelKey)}</TableCell>
                  <TableCell>{renderAssumptionValue(assumption, success)}</TableCell>
                  <TableCell>
                    {t(`inputSources.${assumption.source}`)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <section className="flex flex-col gap-3" data-testid="farm-formulas">
          <h3 className="text-lg font-semibold text-ink">
            {t('result.formulasTitle')}
          </h3>
          <p className="text-sm text-muted">{t('result.formulasIntro')}</p>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {success.formulas.map((formula) => (
              <Card key={formula.key} padding="md">
                <div className="flex flex-col gap-1">
                  <p dir="auto" className="text-sm text-ink">
                    {t(`formulaWords.${formula.key}`)}
                  </p>
                  <p className="text-base font-semibold text-ink">
                    {t('result.valueLabel')}:{' '}
                    <Tech>
                      {formatNumber(formula.value, locale)}
                      {formula.unit ? ` ${formula.unit}` : ''}
                    </Tech>
                  </p>
                  {renderFormulaInputs(formula)}
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-ink">
            {t('result.layoutTitle')}
          </h3>
          <FarmLayout layout={success.layout} locale={locale} />
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-ink">
            {t('result.bomTitle')}
          </h3>
          <FarmMaterials bom={success.bom} locale={locale} />
        </section>

        <div className="flex flex-col gap-3 border-t border-line pt-5">
          <StartFarmGuideButton
            projectId={projectId}
            locale={locale}
            activeGuide={activeGuide}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5" data-testid="farm-planner">
      <div className="flex flex-col gap-2">
        <Progress
          value={((stepIndex + 1) / STEPS.length) * 100}
          label={t('wizard.progressLabel')}
          tone="primary"
          size="sm"
        />
        <p className="text-sm font-medium text-primary">
          {t('wizard.stepProgress', {
            current: stepIndex + 1,
            total: STEPS.length,
          })}
        </p>
      </div>

      <div data-testid="farm-wizard">
        <Card padding="lg" data-testid={`farm-step-${step}`}>
          <div className="flex flex-col gap-5">
            <div>
              <h3 className="text-xl font-semibold text-ink">
                {t(`wizard.steps.${step}.title`)}
              </h3>
              <p className="mt-1 max-w-[68ch] text-sm text-muted">
                {t(`wizard.steps.${step}.description`)}
              </p>
            </div>

            <Notice tone="info" title={t('wizard.howToFind')}>
              <span dir="auto">{t(`wizard.steps.${step}.howToFind`)}</span>
            </Notice>

            {unknown.has(step) ? (
              <Notice tone="warning">{t('wizard.unknownNotice')}</Notice>
            ) : null}

            {renderStepFields()}

            {submitError ? (
              <div data-testid="farm-save-error">
                <Notice tone="danger" live>
                  {submitError}
                </Notice>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="secondary"
                onClick={markUnknown}
                data-testid={`farm-unknown-${step}`}
              >
                {t('wizard.iDoNotKnow')}
              </Button>
              <div className="flex flex-wrap items-center gap-2">
                {stepIndex > 0 ? (
                  <Button
                    variant="quiet"
                    onClick={prevStep}
                    data-testid="farm-back"
                  >
                    {t('wizard.back')}
                  </Button>
                ) : null}
                <Button
                  variant="action"
                  size="lg"
                  loading={submitting}
                  onClick={nextStep}
                  data-testid={
                    stepIndex === STEPS.length - 1 ? 'farm-calculate' : 'farm-next'
                  }
                >
                  {stepIndex === STEPS.length - 1
                    ? submitting
                      ? t('wizard.calculating')
                      : t('wizard.calculate')
                    : t('wizard.next')}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
