import path from 'node:path';
import os from 'node:os';
import { readJsonStore, writeJsonStore } from './jsonStore.js';

export interface Snippet { name: string; code: string; createdAt: string; }
interface StoreData { snippets: Snippet[]; }
const DEVHUB_DIR = process.env.DEVHUB_DIR || path.join(os.homedir(), '.devhub');
const STORE_FILE = path.join(DEVHUB_DIR, 'snippets.json');
function isStoreData(value: unknown): value is StoreData {
  if (!value || typeof value !== 'object' || !Array.isArray((value as StoreData).snippets)) return false;
  return (value as StoreData).snippets.every((item: unknown) => !!item && typeof item === 'object' && typeof (item as Snippet).name === 'string' && typeof (item as Snippet).code === 'string' && typeof (item as Snippet).createdAt === 'string');
}
function readStore(): StoreData { return readJsonStore(STORE_FILE, () => ({ snippets: [] }), isStoreData); }
function writeStore(data: StoreData): void { writeJsonStore(STORE_FILE, data); }
export const snippetStore = {
  list(): Snippet[] { return readStore().snippets; },
  add(name: string, code: string): boolean {
    const data = readStore();
    if (data.snippets.find((s) => s.name === name)) return false;
    data.snippets.push({ name, code, createdAt: new Date().toISOString() }); writeStore(data); return true;
  },
  remove(name: string): boolean {
    const data = readStore(); const index = data.snippets.findIndex((s) => s.name === name);
    if (index === -1) return false; data.snippets.splice(index, 1); writeStore(data); return true;
  },
  get(name: string): Snippet | null { return readStore().snippets.find((s) => s.name === name) ?? null; },
  count(): number { return readStore().snippets.length; },
  getStorePath(): string { return STORE_FILE; },
};
