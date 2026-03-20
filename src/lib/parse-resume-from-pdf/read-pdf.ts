import type { TextItem } from './types';

/**
 * Read a PDF file (as ArrayBuffer) and extract all text items with positions.
 * Uses the browser ESM build of pdfjs-dist v5 to avoid Node.js canvas dependency.
 */
export async function readPdf(fileArrayBuffer: ArrayBuffer): Promise<TextItem[]> {
  // Use browser-only ESM build — no `canvas` require
  const pdfjs = await import('pdfjs-dist/build/pdf.mjs');

  // Use the local worker file copied to /public
  pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.mjs`;

  const pdf = await pdfjs.getDocument({ data: new Uint8Array(fileArrayBuffer) }).promise;
  const textItems: TextItem[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const typedItem = item as {
        str: string;
        transform: number[];
        width: number;
        height: number;
        fontName: string;
        hasEOL: boolean;
      };

      if (typedItem.str.trim() === '') continue;

      textItems.push({
        text: typedItem.str,
        x: typedItem.transform[4],
        y: typedItem.transform[5],
        width: typedItem.width,
        height: typedItem.height,
        fontName: typedItem.fontName,
        hasEOL: typedItem.hasEOL,
      });
    }
  }

  return textItems;
}
