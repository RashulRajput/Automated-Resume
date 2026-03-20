import { NextRequest, NextResponse } from 'next/server';

// ── Shared prompt ──
function buildPrompt(resumeJson: string, jobDescription: string): string {
  return `You are an expert ATS (Applicant Tracking System) and hiring specialist. Analyze the following resume against the provided job description.

RESUME (structured JSON):
${resumeJson}

JOB DESCRIPTION:
${jobDescription}

Provide your analysis as a JSON object with EXACTLY this structure (no markdown, no code fences, just raw JSON):
{
  "score": <number 0-100>,
  "recommendation": "<one of: Strong Fit, Moderate Fit, Not Fit>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "gaps": ["<gap 1>", "<gap 2>", ...],
  "keywordMatches": [{"keyword": "<keyword from JD>", "found": <true/false>}, ...],
  "improvements": ["<actionable suggestion 1>", "<actionable suggestion 2>", ...],
  "sectionFeedback": [
    {"section": "Profile/Summary", "feedback": "<feedback>", "score": <0-100>},
    {"section": "Work Experience", "feedback": "<feedback>", "score": <0-100>},
    {"section": "Education", "feedback": "<feedback>", "score": <0-100>},
    {"section": "Skills", "feedback": "<feedback>", "score": <0-100>},
    {"section": "Projects", "feedback": "<feedback>", "score": <0-100>}
  ]
}

Be thorough but constructive. Identify at least 5 keyword matches, 3 strengths, 3 gaps, and 5 improvement suggestions.`;
}

// ── Provider adapters ──

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

async function analyzeWithGemini(resumeJson: string, jd: string, apiKey: string, retries = 2): Promise<string> {
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(apiKey);
  // ✅ Updated to gemini-2.5-flash (current stable free tier model)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  try {
    const result = await model.generateContent(buildPrompt(resumeJson, jd));
    const response = result.response;
    return response.text();
  } catch (error: unknown) {
    const isRateLimit = error instanceof Error && error.message.includes('429');
    if (retries > 0 && isRateLimit) {
      console.log(`Rate limit hit. Waiting 4 seconds and retrying... (${retries} retries left)`);
      await delay(4000);
      return analyzeWithGemini(resumeJson, jd, apiKey, retries - 1);
    }
    throw error;
  }
}

async function analyzeWithClaude(resumeJson: string, jd: string, apiKey: string) {
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: false });
  const message = await client.messages.create({
    // ✅ FIX: updated to current Claude model string
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    messages: [{ role: 'user', content: buildPrompt(resumeJson, jd) }],
  });
  const block = message.content[0];
  if (block.type === 'text') return block.text;
  throw new Error('Unexpected response format from Claude');
}

async function analyzeWithOpenAI(resumeJson: string, jd: string, apiKey: string) {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: buildPrompt(resumeJson, jd) }],
    max_tokens: 4096,
  });
  return response.choices[0]?.message?.content || '';
}

// ── Parse JSON from LLM response (may have markdown fences) ──

function parseJsonResponse(text: string) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return JSON.parse(cleaned);
}

// ── Route handler ──

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resume, jobDescription, provider, apiKey } = body;

    if (!resume || !jobDescription || !provider || !apiKey) {
      return NextResponse.json(
        { error: 'Missing required fields: resume, jobDescription, provider, apiKey' },
        { status: 400 }
      );
    }

    const resumeJson = JSON.stringify(resume, null, 2);
    let rawResponse: string;

    switch (provider) {
      case 'gemini':
        rawResponse = await analyzeWithGemini(resumeJson, jobDescription, apiKey);
        break;
      case 'claude':
        rawResponse = await analyzeWithClaude(resumeJson, jobDescription, apiKey);
        break;
      case 'openai':
        rawResponse = await analyzeWithOpenAI(resumeJson, jobDescription, apiKey);
        break;
      default:
        return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
    }

    const analysis = parseJsonResponse(rawResponse);
    return NextResponse.json({ analysis });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Analysis error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}