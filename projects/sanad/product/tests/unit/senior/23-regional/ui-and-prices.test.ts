import {
  createElement,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import {
  findMaterialPriceNote,
  GuideMaterialsPanel,
} from '@/modules/guides/components/GuideMaterialsPanel';
import { AdminRegionalClient } from '@/modules/regions/components/AdminRegionalClient';
import { GuideLanguageSwitch } from '@/modules/regions/components/GuideLanguageSwitch';
import arRegions from '../../../../messages/ar/regions.json';
import enRegions from '../../../../messages/en/regions.json';
import enClaims from '../../../../messages/en/claims.json';
import enWorkspace from '../../../../messages/en/workspace.json';
import {
  fixtureContent,
  makeRegionPriceNote,
  makeRegionSupplier,
} from './helpers';

vi.mock('@/i18n/navigation', async () => {
  const { createElement: mockCreateElement } = await import('react');
  return {
    useRouter: () => ({
      push: () => undefined,
      refresh: () => undefined,
    }),
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
      return mockCreateElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
  };
});

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function wrap(
  element: ReactNode,
  locale: 'en' | 'ar',
  messages: Record<string, unknown>,
): string {
  return renderToStaticMarkup(
    createElement(Provider, { locale, messages }, element),
  );
}

describe('senior material price lookup and display', () => {
  it('prefers the newest own note over a newer approved note from others', () => {
    const notes = [
      makeRegionPriceNote({
        id: 'own-old',
        item: 'Replacement tap cartridge',
        notedOn: '2026-11-01T12:00:00.000Z',
        isOwn: true,
        status: 'pending',
        amountMinor: 11000,
        amount: 11000,
      }),
      makeRegionPriceNote({
        id: 'own-new',
        item: 'Replacement tap cartridge',
        notedOn: '2026-12-05T12:00:00.000Z',
        isOwn: true,
        status: 'pending',
        amountMinor: 12500,
        amount: 12500,
      }),
      makeRegionPriceNote({
        id: 'other-new',
        item: 'Replacement tap cartridge',
        notedOn: '2026-12-20T12:00:00.000Z',
        isOwn: false,
        status: 'approved',
        amountMinor: 13000,
        amount: 13000,
      }),
    ];
    const found = findMaterialPriceNote(
      { key: 'replacement_cartridge', name: 'Replacement tap cartridge' },
      notes,
      { currentUserId: 'user-1' },
    );
    expect(found?.id).toBe('own-new');
  });

  it('falls back to the newest approved note from others and ignores rejected or older approved notes', () => {
    const notes = [
      makeRegionPriceNote({
        id: 'approved-new',
        item: 'PTFE tape',
        notedOn: '2026-12-01T12:00:00.000Z',
        status: 'approved',
        isOwn: false,
        amountMinor: 500,
        amount: 500,
      }),
      makeRegionPriceNote({
        id: 'approved-old',
        item: 'PTFE tape',
        notedOn: '2026-10-01T12:00:00.000Z',
        status: 'approved',
        isOwn: false,
        amountMinor: 400,
        amount: 400,
      }),
      makeRegionPriceNote({
        id: 'rejected',
        item: 'PTFE tape',
        notedOn: '2026-12-10T12:00:00.000Z',
        status: 'rejected',
        isOwn: false,
        amountMinor: 300,
        amount: 300,
      }),
    ];
    const found = findMaterialPriceNote(
      { key: 'ptfe', name: 'PTFE tape' },
      notes,
      { currentUserId: 'user-1' },
    );
    expect(found?.id).toBe('approved-new');
  });

  it('matches a translated material through its twin key or Arabic normalisation', () => {
    const notes = [
      makeRegionPriceNote({
        id: 'english-name',
        item: 'Replacement tap cartridge',
        amountMinor: 12500,
        amount: 12500,
      }),
      makeRegionPriceNote({
        id: 'arabic-variant',
        item: 'حنفيه المطبخ',
        amountMinor: 8000,
        amount: 8000,
      }),
    ];
    expect(
      findMaterialPriceNote(
        { key: 'replacement_cartridge', name: 'خرطوشة حنفية بديلة' },
        notes,
        {
          twinMaterialNames: {
            replacement_cartridge: 'Replacement tap cartridge',
          },
        },
      )?.id,
    ).toBe('english-name');
    expect(
      findMaterialPriceNote(
        { key: 'tap', name: 'حنفية المطبخ' },
        notes,
      )?.id,
    ).toBe('arabic-variant');
    expect(
      findMaterialPriceNote(
        { key: 'none', name: 'Silicone grease' },
        notes,
      ),
    ).toBeNull();
  });

  it('renders the price column, labels, dates, missing price text and total in the material table', () => {
    const fixture = fixtureContent();
    const materials = [
      { ...fixture.materials[0]!, key: 'm1' },
      { ...fixture.materials[1]!, key: 'm2' },
      {
        key: 'm3',
        name: 'PTFE tape',
        group: 'material' as const,
        quantity: '1',
        unit: 'roll',
      },
    ];
    const notes = [
      makeRegionPriceNote({
        id: 'n1',
        item: 'Replacement tap cartridge',
        currency: 'JOD',
        amountMinor: 12500,
        amount: 12500,
        status: 'pending',
        isOwn: true,
        waitingForApproval: true,
        notedOn: '2026-12-10T12:00:00.000Z',
      }),
      makeRegionPriceNote({
        id: 'n2',
        item: 'Clean lint-free cloth',
        currency: 'JOD',
        amountMinor: 15000,
        amount: 15000,
        status: 'approved',
        isOwn: false,
        notedOn: '2026-11-05T12:00:00.000Z',
      }),
      makeRegionPriceNote({
        id: 'n3',
        item: 'Clean lint-free cloth',
        currency: 'JOD',
        amountMinor: 9000,
        amount: 9000,
        status: 'approved',
        isOwn: false,
        notedOn: '2026-10-01T12:00:00.000Z',
      }),
    ];
    const html = wrap(
      createElement(GuideMaterialsPanel, {
        projectId: 'project-1',
        guideId: 'guide-1',
        materials,
        initialChecklist: [],
        locale: 'en',
        priceNotes: notes,
        currentUserId: 'user-1',
        userCurrency: 'JOD',
        userCountry: 'JO',
      }),
      'en',
      { workspace: enWorkspace, claims: enClaims, regions: enRegions },
    );
    expect(html).toContain(enRegions.prices.priceColumn);
    expect(html).toContain('data-testid="material-price-m1"');
    expect(html).toContain('12.500 JOD');
    expect(html).toContain(enRegions.prices.yourNote);
    expect(html).toContain('15.000 JOD');
    expect(html).toContain(enRegions.prices.fromOthers);
    expect(html).toContain('2026-12-10');
    expect(html).toContain('2026-11-05');
    expect(html).toContain(enRegions.prices.noPrice);
    expect(html).toContain('27.500 JOD');
    expect(html).not.toContain('9.000 JOD');
    expect(html).toContain(
      enRegions.prices.totalNote.replace('{currency}', 'JOD'),
    );
  });
});

describe('senior regional UI labels', () => {
  it('renders the admin approval status badges in Arabic instead of raw English status tokens', () => {
    const html = wrap(
      createElement(AdminRegionalClient, {
        initialSuppliers: [
          makeRegionSupplier({ id: 'supplier-1', status: 'pending' }),
        ],
        initialPriceNotes: [
          makeRegionPriceNote({
            id: 'price-1',
            item: 'PTFE tape',
            status: 'pending',
          }),
        ],
      }),
      'ar',
      { regions: arRegions },
    );
    expect(html).toContain(arRegions.admin.suppliersTitle);
    expect(html).toContain(arRegions.admin.pricesTitle);
    expect(html).not.toMatch(/>\s*(pending|approved|rejected)\s*</i);
  });

  it('renders the guide language switch label in both languages and respects disabled', () => {
    const english = wrap(
      createElement(GuideLanguageSwitch, {
        projectId: 'project-1',
        currentLocale: 'en',
      }),
      'en',
      { regions: enRegions },
    );
    expect(english).toContain('data-testid="guide-language-switch"');
    expect(english).toContain(enRegions.languageSwitch.toArabic);
    expect(english).not.toMatch(/\sdisabled(?:=|\s|>)/);

    const arabic = wrap(
      createElement(GuideLanguageSwitch, {
        projectId: 'project-1',
        currentLocale: 'ar',
        disabled: true,
      }),
      'ar',
      { regions: arRegions },
    );
    expect(arabic).toContain(arRegions.languageSwitch.toEnglish);
    expect(arabic).toMatch(/\sdisabled(?:=|\s|>)/);
  });
});
