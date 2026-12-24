import fs from 'node:fs';
import path from 'node:path';

export type FoundFile = {
  relativePath: string;
  absolutePath: string;
  size: number;
};

export type CollectFilesOptions = {
  skipNames?: ReadonlySet<string>;
  rejectLinks?: boolean;
};

function compareNames(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function errorCode(error: unknown): string | null {
  const code = (error as NodeJS.ErrnoException | null)?.code;
  return typeof code === 'string' ? code : null;
}

export function collectFiles(
  root: string,
  options: CollectFilesOptions = {},
): FoundFile[] {
  if (!fs.existsSync(root)) {
    return [];
  }
  const rootStat = fs.lstatSync(root);
  if (rootStat.isSymbolicLink()) {
    throw new Error(`A link was found at "${root}". Links are not allowed.`);
  }
  if (!rootStat.isDirectory()) {
    throw new Error(`Expected a folder at "${root}".`);
  }
  const out: FoundFile[] = [];

  const walk = (dir: string, prefix: string): void => {
    const entries = fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((left, right) => compareNames(left.name, right.name));
    for (const entry of entries) {
      if (options.skipNames?.has(entry.name)) {
        continue;
      }
      const absolutePath = path.join(dir, entry.name);
      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
      const stat = fs.lstatSync(absolutePath);
      if (stat.isSymbolicLink()) {
        if (options.rejectLinks) {
          throw new Error(
            `A link was found at "${relativePath}". Links are not allowed.`,
          );
        }
        continue;
      }
      if (stat.isDirectory()) {
        walk(absolutePath, relativePath);
      } else if (stat.isFile()) {
        out.push({ relativePath, absolutePath, size: stat.size });
      } else {
        throw new Error(`Unsupported entry at "${relativePath}".`);
      }
    }
  };

  walk(root, '');
  return out;
}

export function collectDirectories(
  root: string,
  options: CollectFilesOptions = {},
): string[] {
  if (!fs.existsSync(root)) {
    return [];
  }
  const rootStat = fs.lstatSync(root);
  if (rootStat.isSymbolicLink()) {
    throw new Error(`A link was found at "${root}". Links are not allowed.`);
  }
  if (!rootStat.isDirectory()) {
    throw new Error(`Expected a folder at "${root}".`);
  }
  const out: string[] = [];
  const walk = (dir: string, prefix: string): void => {
    const entries = fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((left, right) => compareNames(left.name, right.name));
    for (const entry of entries) {
      const absolutePath = path.join(dir, entry.name);
      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
      const stat = fs.lstatSync(absolutePath);
      if (stat.isSymbolicLink()) {
        if (options.rejectLinks) {
          throw new Error(
            `A link was found at "${relativePath}". Links are not allowed.`,
          );
        }
        continue;
      }
      if (stat.isDirectory()) {
        out.push(relativePath);
        walk(absolutePath, relativePath);
      }
    }
  };
  walk(root, '');
  return out;
}

export function copyFilePreservingMode(source: string, destination: string): void {
  fs.copyFileSync(source, destination);
  fs.chmodSync(destination, fs.statSync(source).mode & 0o777);
}

export async function sha256File(filePath: string): Promise<string> {
  const crypto = await import('node:crypto');
  const hash = crypto.createHash('sha256');
  await new Promise<void>((resolve, reject) => {
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => {
      hash.update(chunk);
    });
    stream.on('error', reject);
    stream.on('end', () => resolve());
  });
  return hash.digest('hex');
}

export function statMtimeMsIfExists(filePath: string): number | null {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch (error) {
    if (errorCode(error) === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export function readTextIfFile(filePath: string): string | null {
  try {
    const stat = fs.lstatSync(filePath);
    if (!stat.isFile() || stat.isSymbolicLink()) {
      return null;
    }
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    if (errorCode(error) === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

export function newestInputMtimeMs(
  root: string,
  directories: readonly string[],
  files: readonly string[],
): number | null {
  let newest: number | null = null;
  const consider = (filePath: string): void => {
    const mtime = statMtimeMsIfExists(filePath);
    if (mtime !== null && (newest === null || mtime > newest)) {
      newest = mtime;
    }
  };

  const walk = (dir: string): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      if (errorCode(error) === 'ENOENT') {
        return;
      }
      throw error;
    }
    for (const entry of entries) {
      const child = path.join(dir, entry.name);
      const stat = fs.lstatSync(child);
      if (stat.isSymbolicLink()) {
        continue;
      }
      if (stat.isDirectory()) {
        walk(child);
      } else if (stat.isFile()) {
        consider(child);
      }
    }
  };

  for (const directory of directories) {
    walk(path.join(root, directory));
  }
  for (const file of files) {
    consider(path.join(root, file));
  }
  return newest;
}
