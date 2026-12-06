import type { DualText, PrivacyMode, WrappedData } from '../types/wrapped';
import exampleData from './wrapped-data.example.json';

// Automatically uses gitignored local `wrapped-data.json` when generated;
// falls back seamlessly to the fictional demo dataset on fresh clones.
const localModules = import.meta.glob<{ default: WrappedData }>(
  './wrapped-data.json',
  { eager: true }
);

const localData = localModules['./wrapped-data.json']?.default;

export const isDemoData = !localData;
export const wrappedData: WrappedData = localData ?? (exampleData as unknown as WrappedData);

export function getWrappedData(): WrappedData {
  return wrappedData;
}

export function resolveDualText(text: DualText, mode: PrivacyMode): string {
  return mode === 'safe' ? text.safe : text.personal;
}

export default wrappedData;
