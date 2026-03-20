export { readPdf } from './read-pdf';
export { groupTextItemsIntoLines, getLineText } from './group-text-items-into-lines';
export { groupLinesIntoSections } from './group-lines-into-sections';
export { extractResumeFromSections } from './extract-resume-from-sections';
export type { Resume, AnalysisResult, TextItem, Line, ResumeSectionToLines } from './types';

import { readPdf } from './read-pdf';
import { groupTextItemsIntoLines } from './group-text-items-into-lines';
import { groupLinesIntoSections } from './group-lines-into-sections';
import { extractResumeFromSections } from './extract-resume-from-sections';
import type { Resume } from './types';

/**
 * End-to-end pipeline: ArrayBuffer → structured Resume object
 */
export async function parseResumeFromPdf(fileArrayBuffer: ArrayBuffer): Promise<Resume> {
  const textItems = await readPdf(fileArrayBuffer);
  const lines = groupTextItemsIntoLines(textItems);
  const sections = groupLinesIntoSections(lines);
  const resume = extractResumeFromSections(sections);
  return resume;
}
