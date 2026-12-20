#!/usr/bin/env node
// Turns one picture the remote Gemini agent made (any format sharp reads: PNG, JPEG, WebP) into a lesson picture file
// exactly as projects/sanad/product/content/academy/pictures/README.md asks (task 64, Part B, 20 December 2026):
// centre crop to 4:3, 1024 x 768, WebP, no metadata, no alpha (flattened on white), at most 220 KB. Quality starts at
// 75 and goes down by 5 until the file fits; below 40 it gives up with a plain message (try a simpler picture).
//   node scripts/agent-picture-convert.mjs <source picture> <out.webp>
// It uses the product's own sharp (projects/sanad/product/node_modules), so nothing new is installed.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WIDTH = 1024;
export const HEIGHT = 768;
export const MAX_BYTES = 220 * 1024;
export const START_QUALITY = 75;
export const MIN_QUALITY = 40;

const here = dirname(fileURLToPath(import.meta.url));
// SANAD_PRODUCT_DIR: another copy of the product (the self-test runs this script from a throwaway folder).
const productDir = resolve(process.env.SANAD_PRODUCT_DIR || join(here, '..', 'projects', 'sanad', 'product'));

export function loadSharp() {
  const require = createRequire(join(productDir, 'package.json'));
  try {
    return require('sharp');
  } catch (cause) {
    throw new Error(
      `Could not load sharp from ${productDir}/node_modules (${cause instanceof Error ? cause.message : String(cause)}). ` +
        'Run: bash scripts/antigravity-setup.sh --force',
    );
  }
}

// The largest 4:3 box in the middle of a width x height picture.
export function centreCrop(width, height) {
  if (!(width > 0 && height > 0)) throw new Error('The source picture has no size.');
  let w = width;
  let h = Math.round((width * 3) / 4);
  if (h > height) {
    h = height;
    w = Math.round((height * 4) / 3);
  }
  w = Math.min(w, width);
  h = Math.min(h, height);
  return { left: Math.floor((width - w) / 2), top: Math.floor((height - h) / 2), width: w, height: h };
}

// Returns { data, quality } for the first quality from 75 down (steps of 5) that fits in 220 KB.
export async function convertPicture(input, sharp = loadSharp()) {
  const meta = await sharp(input, { failOn: 'error' }).metadata();
  // EXIF orientations 5-8 turn the picture a quarter: its upright width is the stored height.
  const turned = (meta.orientation ?? 1) >= 5;
  const box = centreCrop((turned ? meta.height : meta.width) ?? 0, (turned ? meta.width : meta.height) ?? 0);
  const pixels = await sharp(input, { failOn: 'error' })
    .rotate() // upright first (rotate before extract), then the orientation tag is dropped with the rest
    .extract(box)
    .resize(WIDTH, HEIGHT, { fit: 'fill' })
    .flatten({ background: '#ffffff' })
    .removeAlpha()
    .toBuffer();
  for (let quality = START_QUALITY; quality >= MIN_QUALITY; quality -= 5) {
    // No withMetadata(): sharp then writes no EXIF, XMP or ICC data.
    const data = await sharp(pixels).webp({ quality, smartSubsample: true }).toBuffer();
    if (data.byteLength <= MAX_BYTES) return { data, quality };
  }
  throw new Error(
    `Even at WebP quality ${MIN_QUALITY} the picture is larger than 220 KB. Make a simpler picture (less fine detail or noise) and convert again.`,
  );
}

async function main(argv) {
  if (argv.length !== 2 || !argv[1].endsWith('.webp')) {
    console.error('Usage: node scripts/agent-picture-convert.mjs <source picture> <out.webp>');
    return 2;
  }
  const [input, output] = argv;
  if (!existsSync(input) || !statSync(input).isFile()) {
    console.error(`No picture at ${input}.`);
    return 1;
  }
  const { data, quality } = await convertPicture(input);
  mkdirSync(dirname(output), { recursive: true }); // a lesson's first picture: its folder is new
  writeFileSync(output, data);
  console.log(`Wrote ${output}: ${WIDTH} x ${HEIGHT}, ${Math.ceil(data.byteLength / 1024)} KB, WebP quality ${quality}.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(
    (code) => { process.exitCode = code; },
    (error) => {
      console.error(`Could not convert the picture: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    },
  );
}
