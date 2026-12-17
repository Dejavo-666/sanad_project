'use client';

import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  Field,
  IconButton,
  Input,
  Tech,
} from '@/components/ui';
import type { MeasurementView } from '../types';

export type AddMeasurementResult =
  | { ok: true }
  | { ok: false; error: string };

export type MeasurementPanelProps = {
  measurements: readonly MeasurementView[];
  onAdd: (input: {
    name: string;
    value: string;
    unit: string;
  }) => Promise<AddMeasurementResult>;
  onRemove: (id: string) => Promise<boolean>;
};

export function MeasurementPanel({
  measurements,
  onAdd,
  onRemove,
}: MeasurementPanelProps) {
  const t = useTranslations('identification');
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('mm');
  const [nameError, setNameError] = useState<string | null>(null);
  const [valueError, setValueError] = useState<string | null>(null);
  const [unitError, setUnitError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNameError(null);
    setValueError(null);
    setUnitError(null);
    setFormError(null);

    let invalid = false;
    if (!name.trim()) {
      setNameError(t('measurements.errorName'));
      invalid = true;
    }
    if (!value.trim()) {
      setValueError(t('measurements.errorValue'));
      invalid = true;
    }
    if (!unit.trim()) {
      setUnitError(t('measurements.errorUnit'));
      invalid = true;
    }
    if (invalid || saving) {
      return;
    }

    setSaving(true);
    const result = await onAdd({
      name: name.trim(),
      value: value.trim(),
      unit: unit.trim(),
    });
    setSaving(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setName('');
    setValue('');
  };

  const handleRemove = async (id: string) => {
    setListError(null);
    setRemovingId(id);
    const ok = await onRemove(id);
    setRemovingId(null);
    if (!ok) {
      setListError(t('measurements.removeFailed'));
    }
  };

  return (
    <Card padding="md" data-testid="measurement-panel">
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink">
            {t('measurements.heading')}
          </h3>
          <p className="mt-1 max-w-[68ch] text-sm text-muted">
            {t('measurements.description')}
          </p>
        </div>

        {measurements.length === 0 ? (
          <p className="text-sm text-muted">{t('measurements.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-2" data-testid="measurement-list">
            {measurements.map((measurement) => (
              <li
                key={measurement.id}
                className="flex items-start justify-between gap-3 rounded-control border border-line bg-page p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink">
                    {measurement.name}
                  </p>
                  <p className="mt-0.5 text-sm text-ink">
                    <Tech mono>
                      {`${measurement.value} ${measurement.unit}`}
                    </Tech>
                    <span className="ms-2 text-xs text-muted">
                      {t(`measurements.source.${measurement.source}`)}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    <span className="font-medium text-ink">
                      {t('measurements.howTo')}:{' '}
                    </span>
                    {measurement.howTo}
                  </p>
                </div>
                <IconButton
                  label={t('measurements.remove', {
                    name: measurement.name,
                  })}
                  variant="quiet"
                  loading={removingId === measurement.id}
                  disabled={removingId === measurement.id}
                  onClick={() => {
                    void handleRemove(measurement.id);
                  }}
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}

        {listError ? (
          <p role="alert" className="text-sm text-danger">
            {listError}
          </p>
        ) : null}

        <form
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          className="grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-[minmax(0,1fr)_8rem_7rem]"
        >
          <Field label={t('measurements.nameLabel')} error={nameError ?? undefined}>
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t('measurements.namePlaceholder')}
              maxLength={120}
            />
          </Field>
          <Field label={t('measurements.valueLabel')} error={valueError ?? undefined}>
            <Input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={t('measurements.valuePlaceholder')}
              inputMode="decimal"
              maxLength={80}
            />
          </Field>
          <Field label={t('measurements.unitLabel')} error={unitError ?? undefined}>
            <Input
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder={t('measurements.unitPlaceholder')}
              maxLength={40}
            />
          </Field>
          <div className="sm:col-span-3">
            {formError ? (
              <p role="alert" className="mb-2 text-sm text-danger">
                {formError}
              </p>
            ) : null}
            <Button type="submit" variant="primary" loading={saving}>
              <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {saving ? t('measurements.adding') : t('measurements.add')}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

export type InlineMeasurementFormProps = {
  name: string;
  unitDefault?: string;
  onSubmit: (value: string, unit: string) => Promise<AddMeasurementResult>;
};

export function InlineMeasurementForm({
  name,
  unitDefault = 'mm',
  onSubmit,
}: InlineMeasurementFormProps) {
  const t = useTranslations('identification');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState(unitDefault);
  const [valueError, setValueError] = useState<string | null>(null);
  const [unitError, setUnitError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValueError(null);
    setUnitError(null);
    setFormError(null);
    let invalid = false;
    if (!value.trim()) {
      setValueError(t('measurements.errorValue'));
      invalid = true;
    }
    if (!unit.trim()) {
      setUnitError(t('measurements.errorUnit'));
      invalid = true;
    }
    if (invalid || saving) {
      return;
    }
    setSaving(true);
    const result = await onSubmit(value.trim(), unit.trim());
    setSaving(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setValue('');
  };

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      className="mt-3 flex flex-col gap-3 rounded-control border border-line bg-page p-3"
    >
      <p className="text-xs font-medium text-muted">{name}</p>
      <div className="flex flex-wrap items-start gap-3">
        <Field
          label={t('measurements.valueLabel')}
          error={valueError ?? undefined}
          className="min-w-[7rem] flex-1"
        >
          <Input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={t('measurements.valuePlaceholder')}
            inputMode="decimal"
            maxLength={80}
          />
        </Field>
        <Field
          label={t('measurements.unitLabel')}
          error={unitError ?? undefined}
          className="w-24"
        >
          <Input
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            placeholder={t('measurements.unitPlaceholder')}
            maxLength={40}
          />
        </Field>
        <div className="flex flex-col gap-2 self-end">
          <Button type="submit" variant="primary" loading={saving}>
            <span>{t('measurements.add')}</span>
          </Button>
        </div>
      </div>
      {formError ? (
        <p role="alert" className="text-sm text-danger">
          {formError}
        </p>
      ) : null}
    </form>
  );
}
