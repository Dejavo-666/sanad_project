import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const productRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(productRoot, 'public', 'icons', 'icon.svg');
const outputDir = path.join(productRoot, 'public', 'icons');
const appleIconPath = path.join(productRoot, 'src', 'app', 'apple-icon.png');

export async function main(): Promise<void> {
  const svg = fs.readFileSync(sourcePath);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(path.dirname(appleIconPath), { recursive: true });

  await sharp(svg).resize(192, 192).png().toFile(path.join(outputDir, 'icon-192.png'));
  await sharp(svg).resize(512, 512).png().toFile(path.join(outputDir, 'icon-512.png'));
  const maskable = await sharp(svg)
    .resize(410, 410)
    .extend({
      top: 51,
      bottom: 51,
      left: 51,
      right: 51,
      background: { r: 11, g: 85, b: 99, alpha: 1 },
    })
    .png()
    .toBuffer();
  fs.writeFileSync(path.join(outputDir, 'icon-maskable-512.png'), maskable);
  await sharp(svg).resize(180, 180).png().toFile(appleIconPath);

  console.log('Icons written to public/icons and src/app/apple-icon.png.');
}

function isDirectExecution(): boolean {
  if (process.argv[1] === undefined) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Could not make the icons: ${message}`);
    process.exitCode = 1;
  });
}
