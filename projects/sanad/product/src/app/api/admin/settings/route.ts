import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { apiRoute } from '@/server/http';
import {
  getDefaultArabicFont,
  isAutoPublishLowEnabled,
  saveDefaultArabicFont,
  setAutoPublishLow,
} from '@/modules/settings/service';
import { ARABIC_FONTS } from '@/modules/preferences/fonts';

export const dynamic = 'force-dynamic';

const bodySchema = z
  .object({
    defaultArabicFont: z.string().trim().min(1).max(40).optional(),
    autoPublishLow: z.boolean().optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.defaultArabicFont !== undefined || value.autoPublishLow !== undefined,
    { message: 'At least one setting is required.' },
  );

export const GET = apiRoute({ auth: 'admin' }, async () => {
  const [defaultArabicFont, autoPublishLow] = await Promise.all([
    getDefaultArabicFont(),
    isAutoPublishLowEnabled(),
  ]);
  return NextResponse.json({ defaultArabicFont, autoPublishLow });
});

export const POST = apiRoute(
  { auth: 'admin', body: bodySchema },
  async ({ user, body }) => {
    const db = await getDb();
    const nextFont = body.defaultArabicFont;
    const nextAuto = body.autoPublishLow;
    const oldFont = await getDefaultArabicFont({ db });
    const oldAuto = await isAutoPublishLowEnabled(db);
    if (nextFont !== undefined) {
      if (!ARABIC_FONTS.some((font) => font.id === nextFont)) {
        throw new AppError('bad_request', 400, { detail: 'invalid_font' });
      }
    }
    await db.transaction(async (tx) => {
      const txDb = tx as unknown as Db;
      if (nextFont !== undefined) {
        await saveDefaultArabicFont(nextFont, user.id, txDb);
        await audit(
          {
            actorId: user.id,
            action: 'admin.setting_default_font',
            target: 'app_settings:default_arabic_font',
            data: { oldFont, newFont: nextFont },
          },
          txDb,
        );
      }
      if (nextAuto !== undefined) {
        await setAutoPublishLow(nextAuto, user.id, txDb);
        await audit(
          {
            actorId: user.id,
            action: 'admin.setting_auto_publish_low',
            target: 'app_settings:studio_auto_publish_low',
            data: { oldValue: oldAuto, newValue: nextAuto },
          },
          txDb,
        );
      }
    });
    const [defaultArabicFont, autoPublishLow] = await Promise.all([
      getDefaultArabicFont({ db }),
      isAutoPublishLowEnabled(db),
    ]);
    return NextResponse.json({ defaultArabicFont, autoPublishLow });
  },
);
