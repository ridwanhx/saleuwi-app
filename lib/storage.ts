import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const STORAGE_ROOT = path.resolve(process.cwd(), "storage", "uploads");

function resolveSafePath(storageKey: string): string {
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(STORAGE_ROOT, normalized);
  if (!fullPath.startsWith(STORAGE_ROOT + path.sep) && fullPath !== STORAGE_ROOT) {
    throw new Error("INVALID_STORAGE_KEY");
  }
  return fullPath;
}

export async function saveToStorage(storageKey: string, buffer: Buffer): Promise<void> {
  const fullPath = resolveSafePath(storageKey);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, buffer);
}

export async function readFromStorage(storageKey: string): Promise<Buffer> {
  const fullPath = resolveSafePath(storageKey);
  return readFile(fullPath);
}

export async function deleteFromStorage(storageKey: string): Promise<void> {
  const fullPath = resolveSafePath(storageKey);
  await unlink(fullPath).catch(() => undefined);
}