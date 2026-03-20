# HireCandidatesNotConfusion

*Because spreadsheets and instincts deserve better company*

**Automated screening by Rashul.** This is an advanced AI-powered Resume Screening System built with Next.js 16. It allows you to drag-and-drop unlimited PDF resumes, compare them against a Job Description, and get instant, detailed ATS scoring and feedback.

## ✨ Features

- **Unlimited Resume Uploads**: Upload as many resumes as you want to check ATS scores, see what they fit in, and what they do not fit in.
- **Multi-Provider AI**: Choose your preferred AI brain:
  - **Gemini** (`gemini-2.0-flash`): Get your free API key from [Google AI Studio](https://aistudio.google.com/).
  - **OpenAI** (`gpt-4o`)
  - **Anthropic Claude** (`claude-sonnet-4`)
- **Smart JD Fetcher**: Paste your job description manually or simply drop a URL to automatically fetch the text.
- **100% Private Processing**: Resumes are parsed entirely inside your browser. Your API keys are only sent securely to the AI provider and are **never** stored.

## 🏗️ How It Works

1. **PDF Parsing**: When you drop a PDF, the local `pdfjs-dist` engine extracts the text and spatial coordinates directly inside your browser.
2. **Structuring**: The engine groups the raw text into logical lines and identifies sections (Experience, Education, Skills, Projects) using intelligent formatting heuristics.
3. **AI Analysis**: The structured resume data and your job description are sent securely to your chosen AI provider.
4. **Visualization**: The AI returns a precise evaluation, which is rendered into beautiful UI widgets including a visual score gauge, keyword match pills, and section-by-section feedback.

## 📂 Project Structure

```text
resume-screener/
├── app/                      # Next.js App Router (Frontend UI)
│   ├── components/           # UI widgets (ScoreGauge, ResultCards, etc.)
│   ├── api/                  # Backend API Routes (LLM connectors & JD fetcher)
│   ├── globals.css           # Global design system & dark theme
│   └── page.tsx              # Main application dashboard
├── src/lib/
│   └── parse-resume-from-pdf/ # Core engine: converts raw PDF to structured JSON
└── public/                   # Static assets & PDF.js worker
```

## 🚀 How to Run Locally

You can easily run this on your own computer!

1. **Clone/Download** this project folder to your machine.
2. **Install dependencies**:
   Ensure you have Node.js installed, then run:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Open your browser** to [http://localhost:3000](http://localhost:3000).
5. **Add your API Key**, paste a job description, and start dropping resumes!

## 🔮 Customization

If in the future you want me to build a custom resume or improve the UI structures based on the job description, let me know!
