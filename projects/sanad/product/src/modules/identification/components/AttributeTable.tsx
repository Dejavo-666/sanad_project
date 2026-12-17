'use client';

import { useTranslations } from 'next-intl';
import {
  Confidence,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tech,
} from '@/components/ui';
import {
  isSerialOrVinAttribute,
  maskIdentificationText,
  maskSerial,
} from '../normalize';
import type { IdentificationAttribute, IdentificationResult } from '../types';

const TECHNICAL_VALUE_RE = /[\x00-\x7F]/;

export type AttributeTableProps = {
  result: IdentificationResult;
};

export function AttributeTable({ result }: AttributeTableProps) {
  const t = useTranslations('identification');

  const basisWords = (attribute: IdentificationAttribute): string => {
    let text: string;
    switch (attribute.basis) {
      case 'read_from_label':
        if (
          typeof attribute.uploadIndex === 'number' &&
          attribute.uploadIndex >= 0
        ) {
          text = t('basis.readFromLabelPhoto', {
            number: String(attribute.uploadIndex + 1),
          });
        } else {
          text = t('basis.readFromLabel');
        }
        break;
      case 'measured':
        text = t('basis.measured');
        break;
      case 'user_said':
        text = t('basis.userSaid');
        break;
      case 'seen_in_photo':
        text = attribute.estimate
          ? t('basis.seenInPhotoEstimate')
          : t('basis.seenInPhoto');
        break;
      case 'inferred':
      default:
        text = t('basis.inferred');
        break;
    }
    if (attribute.estimate && attribute.basis === 'read_from_label') {
      return `${text} · ${t('basis.estimate')}`;
    }
    return text;
  };

  if (result.attributes.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2" data-testid="identification-attributes">
      <h3 className="text-base font-semibold text-ink">
        {t('attributesHeading')}
      </h3>
      <Table label={t('attributeTableLabel')}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>{t('attributeColumn')}</TableHeaderCell>
            <TableHeaderCell>{t('valueColumn')}</TableHeaderCell>
            <TableHeaderCell>{t('confidenceColumn')}</TableHeaderCell>
            <TableHeaderCell>{t('basisColumn')}</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {result.attributes.map((attribute, index) => {
            const serial = isSerialOrVinAttribute(attribute);
            const rawValue = serial
              ? maskSerial(attribute.value)
              : maskIdentificationText(attribute.value, result);
            const evidence = maskIdentificationText(attribute.evidence, result);
            const valueNode = TECHNICAL_VALUE_RE.test(rawValue) ? (
              <Tech mono>{rawValue}</Tech>
            ) : (
              <span>{rawValue}</span>
            );
            return (
              <TableRow key={`${attribute.key}-${attribute.label}-${index}`}>
                <TableCell className="font-medium">
                  {attribute.label}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="break-words">{valueNode}</span>
                    {evidence ? (
                      <span className="text-xs text-muted">{evidence}</span>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <Confidence value={attribute.confidence} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span>{basisWords(attribute)}</span>
                    {attribute.estimate &&
                    attribute.basis !== 'seen_in_photo' ? (
                      <span className="text-xs font-medium text-warning">
                        {t('basis.estimate')}
                      </span>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
