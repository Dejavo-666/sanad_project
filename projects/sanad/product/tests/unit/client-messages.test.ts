import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLIENT_MESSAGE_NAMESPACES } from '@/i18n/client-messages';

const SRC_ROOT = path.join(process.cwd(), 'src');
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

function walk(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (EXTENSIONS.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function resolveImport(fromFile: string, specifier: string): string | null {
  let base: string;
  if (specifier.startsWith('@/')) {
    base = path.join(SRC_ROOT, specifier.slice(2));
  } else if (specifier.startsWith('.')) {
    base = path.resolve(path.dirname(fromFile), specifier);
  } else {
    return null;
  }

  const candidates = [
    base,
    ...EXTENSIONS.map((ext) => `${base}${ext}`),
    ...EXTENSIONS.map((ext) => path.join(base, `index${ext}`)),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function importedFiles(file: string): string[] {
  const source = fs.readFileSync(file, 'utf8');
  const results: string[] = [];
  const pattern =
    /(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const match of source.matchAll(pattern)) {
    const specifier = match[1] ?? match[2];
    if (!specifier) continue;
    const resolved = resolveImport(file, specifier);
    if (resolved) results.push(resolved);
  }
  return results;
}

function isClientFile(file: string): boolean {
  const source = fs.readFileSync(file, 'utf8');
  return /^\s*(?:\/\*[\s\S]*?\*\/\s*)?['"]use client['"];?/.test(source);
}

function reachableFromClients(): Set<string> {
  const allFiles = walk(SRC_ROOT);
  const seen = new Set<string>();
  const queue: string[] = [];
  for (const file of allFiles) {
    if (isClientFile(file)) {
      seen.add(file);
      queue.push(file);
    }
  }
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    for (const next of importedFiles(current)) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}

describe('client message namespaces', () => {
  it('includes every namespace used by a client component or a file it imports', () => {
    const clientNamespaces = new Set<string>(CLIENT_MESSAGE_NAMESPACES);
    const used = new Map<string, string>();
    for (const file of reachableFromClients()) {
      const source = fs.readFileSync(file, 'utf8');
      for (const match of source.matchAll(
        /useTranslations\(\s*(['"])([^'"]+)\1\s*\)/g,
      )) {
        const namespace = (match[2] ?? '').split('.')[0]?.trim() ?? '';
        if (namespace && !used.has(namespace)) {
          used.set(namespace, path.relative(process.cwd(), file));
        }
      }
    }

    expect(used.size).toBeGreaterThan(20);
    for (const [namespace, file] of used) {
      expect(
        clientNamespaces.has(namespace),
        `${file} uses namespace "${namespace}", missing from CLIENT_MESSAGE_NAMESPACES`,
      ).toBe(true);
    }
  });
});
