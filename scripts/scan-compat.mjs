// Report runtime APIs that Chrome 61 (the minitool's Android baseline) does not have.
import { readFile } from 'node:fs/promises';
const PATTERNS = [
  [/\bFinalizationRegistry\b/g, 'FinalizationRegistry'], [/\bWeakRef\b/g, 'WeakRef'], [/\bOffscreenCanvas\b/g, 'OffscreenCanvas'],
  [/\bqueueMicrotask\b/g, 'queueMicrotask'], [/\bAbortController\b/g, 'AbortController'], [/\bcreateImageBitmap\b/g, 'createImageBitmap'],
  [/\bstructuredClone\b/g, 'structuredClone'], [/\bResizeObserver\b/g, 'ResizeObserver'], [/\bIntersectionObserver\b/g, 'IntersectionObserver'],
  [/\.at\(/g, '.at()'], [/\.flatMap\(/g, '.flatMap()'], [/\.flat\(/g, '.flat()'], [/\.replaceAll\(/g, '.replaceAll()'],
  [/Object\.fromEntries/g, 'Object.fromEntries'], [/\bBigInt\b/g, 'BigInt'], [/\?\?=/g, '??='], [/\bglobalThis\b/g, 'globalThis'],
  [/\bnavigator\.clipboard\b/g, 'navigator.clipboard'], [/\bnew Worker\b/g, 'new Worker'], [/\bserviceWorker\b/g, 'serviceWorker'],
  [/\bimportScripts\b/g, 'importScripts'], [/\bWebAssembly\b/g, 'WebAssembly'], [/\bfetch\(/g, 'fetch()'], [/\bXMLHttpRequest\b/g, 'XMLHttpRequest'],
  [/\bnew Function\b/g, 'new Function'], [/\beval\(/g, 'eval()'], [/\bwindow\.open\b/g, 'window.open'], [/\blocation\.(href|assign|replace)\b/g, 'location nav'],
];
const NL = String.fromCharCode(10);
for (const file of process.argv.slice(2)) {
  const text = await readFile(file, 'utf8');
  const found = [];
  for (const [re, name] of PATTERNS) {
    const hits = [...text.matchAll(re)];
    if (!hits.length) continue;
    const sample = hits.slice(0, 2).map((h) => text.slice(Math.max(0, h.index - 45), h.index + 55).replace(/\s+/g, ' '));
    found.push('  ' + name + ' x' + hits.length + '  ' + sample.join(' || '));
  }
  console.log(file + (found.length ? '' : '  (clean)') + (found.length ? NL + found.join(NL) : ''));
}