import type { TextItem, Line } from './types';

/**
 * Group text items that share (approximately) the same Y-coordinate into lines.
 * Items within the same line are sorted left-to-right by X position.
 */
export function groupTextItemsIntoLines(textItems: TextItem[]): Line[] {
  if (textItems.length === 0) return [];

  const Y_TOLERANCE = 3; // px tolerance for same-line grouping

  // Sort by Y desc (top of page first), then X asc
  const sorted = [...textItems].sort((a, b) => {
    if (Math.abs(a.y - b.y) > Y_TOLERANCE) return b.y - a.y;
    return a.x - b.x;
  });

  const lines: Line[] = [];
  let currentLine: TextItem[] = [sorted[0]];
  let currentY = sorted[0].y;

  for (let i = 1; i < sorted.length; i++) {
    const item = sorted[i];
    if (Math.abs(item.y - currentY) <= Y_TOLERANCE) {
      currentLine.push(item);
    } else {
      // Sort items in current line by x
      currentLine.sort((a, b) => a.x - b.x);
      lines.push({ textItems: currentLine, y: currentY });
      currentLine = [item];
      currentY = item.y;
    }
  }

  // Push the last line
  if (currentLine.length > 0) {
    currentLine.sort((a, b) => a.x - b.x);
    lines.push({ textItems: currentLine, y: currentY });
  }

  return lines;
}

/**
 * Get the full text content of a line by concatenating its text items.
 */
export function getLineText(line: Line): string {
  return line.textItems.map((item) => item.text).join(' ').trim();
}
