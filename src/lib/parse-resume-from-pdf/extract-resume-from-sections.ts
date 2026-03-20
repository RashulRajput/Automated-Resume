import type { Line, Resume, ResumeProfile, ResumeWorkExperience, ResumeEducation, ResumeProject, ResumeSkills, ResumeSectionToLines } from './types';
import { getLineText } from './group-text-items-into-lines';

// ── Helpers ──

const EMAIL_REGEX = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_REGEX = /[\+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,}/;
const URL_REGEX = /https?:\/\/[^\s]+|(?:www\.)[^\s]+|linkedin\.com\/\S+|github\.com\/\S+/i;

function extractAll(lines: Line[]): string {
  return lines.map((l) => getLineText(l)).join('\n');
}

// ── Profile ──

export function extractProfile(lines: Line[]): ResumeProfile {
  const allText = lines.map((l) => getLineText(l));
  const joined = allText.join(' ');

  const emailMatch = joined.match(EMAIL_REGEX);
  const phoneMatch = joined.match(PHONE_REGEX);
  const urlMatch = joined.match(URL_REGEX);

  // The first non-empty line is typically the name
  const name = allText.find((t) => t.length > 0 && !EMAIL_REGEX.test(t) && !PHONE_REGEX.test(t)) || '';

  // Lines that are neither name, email, phone, nor URL tend to be location or summary
  const otherLines = allText.filter(
    (t) => t !== name && !EMAIL_REGEX.test(t) && !PHONE_REGEX.test(t) && !URL_REGEX.test(t)
  );

  // If there's a short line that looks like a location, use it
  const location = otherLines.find((t) => t.length < 60) || '';
  const summary = otherLines.filter((t) => t !== location).join(' ').trim();

  return {
    name: name.trim(),
    email: emailMatch?.[0] || '',
    phone: phoneMatch?.[0]?.trim() || '',
    location: location.trim(),
    url: urlMatch?.[0] || '',
    summary,
  };
}

// ── Work Experience ──

const DATE_REGEX = /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{2,4}\s*[-–—to]+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{2,4}\s*[-–—to]+\s*(?:present|current)|\d{4}\s*[-–—to]+\s*(?:\d{4}|present|current)|\d{1,2}\/\d{4}\s*[-–—to]+\s*(?:\d{1,2}\/\d{4}|present|current)/gi;

function extractDate(text: string): string {
  const match = text.match(DATE_REGEX);
  return match ? match[0].trim() : '';
}

export function extractWorkExperiences(lines: Line[]): ResumeWorkExperience[] {
  if (!lines || lines.length === 0) return [];

  const experiences: ResumeWorkExperience[] = [];
  let current: ResumeWorkExperience | null = null;

  for (const line of lines) {
    const text = getLineText(line);
    if (!text) continue;

    const date = extractDate(text);
    const isBold = line.textItems.some((ti) => /bold/i.test(ti.fontName));
    const isLarger = line.textItems.some((ti) => ti.height > 10);

    // Heuristic: a new entry starts when we see a bold/larger line or a date
    if ((isBold || isLarger || date) && text.length < 120) {
      if (current) experiences.push(current);
      const cleanedText = date ? text.replace(DATE_REGEX, '').trim() : text;
      // Try to split "Company | Title" or "Title at Company" or "Title, Company"
      const parts = cleanedText.split(/[|,–—]/).map((s) => s.trim()).filter(Boolean);

      current = {
        company: parts.length > 1 ? parts[1] : '',
        jobTitle: parts[0] || cleanedText,
        date: date,
        descriptions: [],
      };
    } else if (current) {
      // Bullet point / description line
      current.descriptions.push(text.replace(/^[•\-‣▪]\s*/, ''));
    }
  }

  if (current) experiences.push(current);
  return experiences;
}

// ── Education ──

export function extractEducation(lines: Line[]): ResumeEducation[] {
  if (!lines || lines.length === 0) return [];

  const educations: ResumeEducation[] = [];
  let current: ResumeEducation | null = null;

  const GPA_REGEX = /gpa[:\s]*(\d+\.?\d*)/i;

  for (const line of lines) {
    const text = getLineText(line);
    if (!text) continue;

    const date = extractDate(text);
    const isBold = line.textItems.some((ti) => /bold/i.test(ti.fontName));

    if ((isBold || date) && text.length < 120) {
      if (current) educations.push(current);
      const cleanedText = date ? text.replace(DATE_REGEX, '').trim() : text;
      const gpaMatch = cleanedText.match(GPA_REGEX);

      current = {
        school: cleanedText.replace(GPA_REGEX, '').trim(),
        degree: '',
        date: date,
        gpa: gpaMatch ? gpaMatch[1] : '',
        descriptions: [],
      };
    } else if (current) {
      // Check if this looks like a degree
      const degreeKeywords = /bachelor|master|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|ph\.?d|associate|diploma/i;
      if (degreeKeywords.test(text) && !current.degree) {
        current.degree = text.replace(/^[•\-‣▪]\s*/, '');
      } else {
        const gpaMatch = text.match(GPA_REGEX);
        if (gpaMatch && !current.gpa) {
          current.gpa = gpaMatch[1];
        }
        current.descriptions.push(text.replace(/^[•\-‣▪]\s*/, ''));
      }
    }
  }

  if (current) educations.push(current);
  return educations;
}

// ── Projects ──

export function extractProjects(lines: Line[]): ResumeProject[] {
  if (!lines || lines.length === 0) return [];

  const projects: ResumeProject[] = [];
  let current: ResumeProject | null = null;

  for (const line of lines) {
    const text = getLineText(line);
    if (!text) continue;

    const date = extractDate(text);
    const isBold = line.textItems.some((ti) => /bold/i.test(ti.fontName));

    if ((isBold || date) && text.length < 100) {
      if (current) projects.push(current);
      current = {
        project: date ? text.replace(DATE_REGEX, '').trim() : text,
        date: date,
        descriptions: [],
      };
    } else if (current) {
      current.descriptions.push(text.replace(/^[•\-‣▪]\s*/, ''));
    }
  }

  if (current) projects.push(current);
  return projects;
}

// ── Skills ──

export function extractSkills(lines: Line[]): ResumeSkills {
  if (!lines || lines.length === 0) return { featuredSkills: [], descriptions: [] };

  const descriptions: string[] = [];

  for (const line of lines) {
    const text = getLineText(line);
    if (!text) continue;
    descriptions.push(text.replace(/^[•\-‣▪]\s*/, ''));
  }

  // Extract individual skills from comma/pipe separated values
  const allSkillText = descriptions.join(', ');
  const skills = allSkillText
    .split(/[,|;•\n]/)
    .map((s) => s.replace(/^[:\s]+/, '').trim())
    .filter((s) => s.length > 0 && s.length < 50);

  const featuredSkills = skills.slice(0, 10).map((skill) => ({
    skill,
    rating: 4, // default rating
  }));

  return { featuredSkills, descriptions };
}

// ── Main Extractor ──

export function extractResumeFromSections(sections: ResumeSectionToLines): Resume {
  return {
    profile: extractProfile(sections['profile'] || []),
    workExperiences: extractWorkExperiences(sections['workExperiences'] || []),
    educations: extractEducation(sections['education'] || []),
    projects: extractProjects(sections['projects'] || []),
    skills: extractSkills(sections['skills'] || []),
  };
}
