'use client';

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
import type { FarmBom } from '../types';

export type FarmMaterialsProps = {
  bom: FarmBom;
  locale?: 'en' | 'ar';
};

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

export function FarmMaterials({ bom, locale = 'en' }: FarmMaterialsProps) {
  const t = useTranslations('farm');

  return (
    <div className="flex flex-col gap-3" data-testid="farm-bom">
      <p className="max-w-[68ch] text-sm text-muted">{t('result.bomIntro')}</p>
      <div data-testid="farm-bom-table">
        <Table label={t('result.bomTitle')}>
          <TableHead>
            <TableRow>
              <TableHeaderCell>{t('bom.headers.item')}</TableHeaderCell>
              <TableHeaderCell>{t('bom.headers.quantity')}</TableHeaderCell>
              <TableHeaderCell>{t('bom.headers.note')}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bom.items.map((item) => {
              const name = t(item.nameKey, item.nameParams ?? {});
              const spec = item.specKey
                ? t(item.specKey, {
                    ...(item.specParams ?? {}),
                    motorKw:
                      item.specParams?.motorKw !== undefined &&
                      item.specParams.motorKw !== ''
                        ? formatNumber(Number(item.specParams.motorKw), locale)
                        : '',
                  })
                : '';
              return (
                <TableRow key={item.key} data-testid={`farm-bom-item-${item.key}`}>
                  <TableCell className="min-w-[12rem]">
                    <span dir="auto" className="font-medium text-ink">
                      {name}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span>
                        <Tech>
                          {formatNumber(
                            item.category === 'pipe' && item.purchaseLengthM !== undefined
                              ? item.purchaseLengthM
                              : item.quantity,
                            locale,
                          )}
                        </Tech>{' '}
                        <span>{t(`bom.units.${item.unit}`)}</span>
                      </span>
                      {item.category === 'pipe' &&
                      item.packages !== undefined &&
                      item.packageLengthM !== undefined &&
                      item.packageUnit ? (
                        <span className="text-xs text-muted">
                          <Tech>
                            {item.packages} × {formatNumber(item.packageLengthM, locale)} m
                          </Tech>{' '}
                          <span>{t(`bom.units.${item.packageUnit}`)}</span>
                        </span>
                      ) : null}
                      {item.category === 'pipe' && item.baseLengthM !== undefined ? (
                        <span className="text-xs text-muted">
                          {t('bom.drawingQuantity')}:{' '}
                          <Tech>{formatNumber(item.baseLengthM, locale)} m</Tech>
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="min-w-[12rem] text-sm text-muted">
                    <span dir="auto">{spec}</span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
