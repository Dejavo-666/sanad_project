import 'server-only';
import type { LocaleCode } from '@/db/schema';
import { getBrandName } from '@/config/brand';
import type { EmailMessage } from './types';

export type EmailContent = {
  subject: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  /** Small print at the end. */
  note?: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** One simple layout for all emails. Email programs need the styles inline. */
export function renderEmail(
  locale: LocaleCode,
  to: string,
  content: EmailContent,
): EmailMessage {
  const brand = getBrandName(locale);
  const subject = content.subject.replace(/\s+/g, ' ').trim();
  const { button, note } = content;

  const text = [
    ...content.paragraphs,
    ...(button ? [`${button.label}:\n${button.url}`] : []),
    ...(note ? [note] : []),
    brand,
  ].join('\n\n');

  const paragraph = (value: string, style = '') =>
    `<p style="margin:0 0 16px;${style}">${escapeHtml(value)}</p>`;
  const link = button ? escapeHtml(button.url) : '';
  const html = `<!doctype html>
<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:24px;background:#f4f7f8;color:#14212b;font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.6">
<div style="max-width:520px;margin:0 auto;padding:24px;background:#ffffff;border:1px solid #d5dee2;border-radius:12px">
<p style="margin:0 0 16px;font-weight:bold">${escapeHtml(brand)}</p>
<h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(subject)}</h1>
${content.paragraphs.map((value) => paragraph(value)).join('\n')}
${
  button
    ? `<p style="margin:0 0 16px"><a href="${link}" style="display:inline-block;padding:12px 20px;background:#0b5563;color:#ffffff;border-radius:10px;text-decoration:none">${escapeHtml(button.label)}</a></p>
<p style="margin:0 0 16px;font-size:13px;color:#52616b;word-break:break-all" dir="ltr">${link}</p>`
    : ''
}
${note ? paragraph(note, 'font-size:13px;color:#52616b') : ''}
</div>
</body>
</html>`;

  return { to, subject, text, html };
}
