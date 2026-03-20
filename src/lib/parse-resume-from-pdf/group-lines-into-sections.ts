import type { Line, ResumeSectionToLines } from './types';
import { getLineText } from './group-text-items-into-lines';

/**
 * Known resume section headers. When we encounter a line that matches one of
 * these patterns, we start a new section.
 */
const SECTION_KEYWORDS: Record<string, string[]> = {
  profile: ['summary', 'objective', 'about', 'profile', 'about me'],
  education: ['education', 'academic', 'qualification', 'qualifications'],
  workExperiences: [
    'experience',
    'work experience',
    'professional experience',
    'employment',
    'work history',
    'employment history',
  ],
  skills: ['skills', 'technical skills', 'competencies', 'technologies', 'tools'],
  projects: ['projects', 'personal projects', 'academic projects', 'portfolio'],
  certifications: ['certifications', 'certificates', 'licenses'],
  awards: ['awards', 'honors', 'achievements'],
};

function matchSection(lineText: string): string | null {
  const normalised = lineText.toLowerCase().trim();
  for (const [section, keywords] of Object.entries(SECTION_KEYWORDS)) {
    for (const kw of keywords) {
      // Exact match or the line is just the header
      if (normalised === kw || normalised === kw + ':') {
        return section;
      }
    }
  }
  return null;
}

function isSectionHeader(line: Line): boolean {
  const text = getLineText(line);
  if (text.length > 40) return false; // Headers are typically short
  return matchSection(text) !== null;
}

/**
 * Group lines into named resume sections. Lines before the first detected section
 * header are assigned to "profile" (typically name/contact info).
 */
export function groupLinesIntoSections(lines: Line[]): ResumeSectionToLines {
  const sections: ResumeSectionToLines = {};
  let currentSection = 'profile'; // default for top-of-resume lines
  sections[currentSection] = [];

  for (const line of lines) {
    const text = getLineText(line);
    const detected = matchSection(text);

    if (detected) {
      currentSection = detected;
      if (!sections[currentSection]) {
        sections[currentSection] = [];
      }
      // Don't add the header line itself to the content
      continue;
    }

    if (!sections[currentSection]) {
      sections[currentSection] = [];
    }
    sections[currentSection].push(line);
  }

  return sections;
}
