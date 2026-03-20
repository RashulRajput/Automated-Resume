// ── Text-level primitives ──
export interface TextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName: string;
  hasEOL: boolean;
}

export interface Line {
  textItems: TextItem[];
  y: number;
}

export interface Lines {
  lines: Line[];
}

export interface ResumeSectionToLines {
  [sectionName: string]: Line[];
}

// ── Resume data model ──
export interface ResumeProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  url: string;
  summary: string;
}

export interface ResumeWorkExperience {
  company: string;
  jobTitle: string;
  date: string;
  descriptions: string[];
}

export interface ResumeEducation {
  school: string;
  degree: string;
  date: string;
  gpa: string;
  descriptions: string[];
}

export interface ResumeProject {
  project: string;
  date: string;
  descriptions: string[];
}

export interface FeaturedSkill {
  skill: string;
  rating: number;
}

export interface ResumeSkills {
  featuredSkills: FeaturedSkill[];
  descriptions: string[];
}

export interface Resume {
  profile: ResumeProfile;
  workExperiences: ResumeWorkExperience[];
  educations: ResumeEducation[];
  projects: ResumeProject[];
  skills: ResumeSkills;
}

// ── Analysis result model ──
export interface AnalysisResult {
  score: number; // 0-100
  recommendation: 'Strong Fit' | 'Moderate Fit' | 'Not Fit';
  strengths: string[];
  gaps: string[];
  keywordMatches: { keyword: string; found: boolean }[];
  improvements: string[];
  sectionFeedback: { section: string; feedback: string; score: number }[];
}
