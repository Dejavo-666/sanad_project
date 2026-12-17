import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getEnv } from '@/lib/env';
import {
  ARABIC_FONTS,
  ARABIC_FONT_COOKIE,
  type ArabicFontId,
} from '@/modules/preferences/fonts';
import { apiRoute } from '@/server/http';

const ARABIC_FONT_IDS = ARABIC_FONTS.map((font) => font.id) as [
  ArabicFontId,
  ...ArabicFontId[],
];

const arabicFontPreferenceSchema = z
  .object({
    font: z.enum(ARABIC_FONT_IDS),
  })
  .strict();

export const POST = apiRoute(
  {
    auth: 'user',
    body: arabicFontPreferenceSchema,
  },
  async ({ body }) => {
    const response = NextResponse.json({ font: body.font });
    response.cookies.set({
      name: ARABIC_FONT_COOKIE,
      value: body.font,
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      httpOnly: true,
      // Same rule as the sign-in cookies: browsers drop a Secure cookie set
      // over plain HTTP (for example a phone opening the app by LAN address),
      // so mark it Secure whenever the app is served over HTTPS.
      secure: new URL(getEnv().APP_URL).protocol === 'https:',
    });
    return response;
  },
);
