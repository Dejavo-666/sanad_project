import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import manifest from '@/app/manifest';
import { BRAND } from '@/config/brand';

const PRODUCT_ROOT = process.cwd();

function tokenColors(): Record<string, string> {
  const css = fs.readFileSync(path.join(PRODUCT_ROOT, 'src/app/globals.css'), 'utf8');
  const colors: Record<string, string> = {};
  for (const match of css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)) {
    if (match[1] && match[2]) colors[match[1]] = match[2].toLowerCase();
  }
  return colors;
}

describe('web app manifest and home-screen icons', () => {
  it('describes one installable app in both directions with token colours', () => {
    const appManifest = manifest();
    expect(appManifest.name).toBe(BRAND.name.en);
    expect(appManifest.short_name).toBe(BRAND.name.en);
    expect(appManifest.id).toBe('/');
    expect(appManifest.start_url).toBe('/');
    expect(appManifest.scope).toBe('/');
    expect(appManifest.display).toBe('standalone');
    expect(appManifest.dir).toBe('auto');
    const colors = tokenColors();
    expect(appManifest.background_color?.toLowerCase()).toBe(colors.page);
    expect(appManifest.theme_color?.toLowerCase()).toBe(colors.primary);
    expect(JSON.stringify(appManifest)).not.toMatch(/serviceworker|offline/i);
  });

  it('lists 192, 512, maskable 512 and SVG icons that exist', async () => {
    const icons = manifest().icons ?? [];
    const find = (predicate: (icon: { src: string; sizes?: string; type?: string; purpose?: string }) => boolean) => {
      const found = icons.find(predicate);
      expect(found).toBeTruthy();
      return found as { src: string; sizes?: string; type?: string; purpose?: string };
    };

    const icon192 = find((icon) => icon.sizes === '192x192' && icon.type === 'image/png');
    const icon512 = find((icon) => icon.sizes === '512x512' && icon.type === 'image/png' && icon.purpose !== 'maskable');
    const maskable = find((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable');
    const svg = find((icon) => icon.type === 'image/svg+xml');

    for (const [icon, expectedWidth] of [
      [icon192, 192],
      [icon512, 512],
      [maskable, 512],
    ] as const) {
      expect(icon.src.startsWith('/')).toBe(true);
      const file = path.join(PRODUCT_ROOT, 'public', icon.src.slice(1));
      expect(fs.existsSync(file), file).toBe(true);
      const stat = await sharp(file).metadata();
      expect(stat.width).toBe(expectedWidth);
      expect(stat.height).toBe(expectedWidth);
    }

    const svgFile = path.join(PRODUCT_ROOT, 'public', svg.src.slice(1));
    expect(fs.existsSync(svgFile)).toBe(true);
    expect(fs.readFileSync(svgFile, 'utf8')).toContain('<svg');
  });

  it('has an Apple touch icon file convention and the icon script', async () => {
    const appleIcon = path.join(PRODUCT_ROOT, 'src/app/apple-icon.png');
    expect(fs.existsSync(appleIcon)).toBe(true);
    const meta = await sharp(appleIcon).metadata();
    expect(meta.width).toBe(180);
    expect(meta.height).toBe(180);
    const packageJson = JSON.parse(
      fs.readFileSync(path.join(PRODUCT_ROOT, 'package.json'), 'utf8'),
    ) as { scripts?: Record<string, string> };
    expect(packageJson.scripts?.icons).toBe('tsx scripts/icons.ts');
    const script = fs.readFileSync(path.join(PRODUCT_ROOT, 'scripts/icons.ts'), 'utf8');
    expect(script).toContain('sharp');
    expect(script).toContain('icon-maskable-512.png');
  });
});
