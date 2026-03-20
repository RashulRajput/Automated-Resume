import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Use Jina Reader API to get clean markdown from the job posting URL
    const jinaUrl = `https://r.jina.ai/${encodeURI(url)}`;
    
    const response = await fetch(jinaUrl, {
      method: 'GET',
      headers: {
        'Accept': 'text/plain',
        'X-Return-Format': 'markdown'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch job description. Status: ${response.status}`);
    }

    const text = await response.text();
    
    // In some cases Jina returns error text if the block fails
    if (text.includes('Client error') || text.trim() === '') {
       throw new Error('Could not extract text from this URL. Please paste the job description manually.');
    }

    return NextResponse.json({ text });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Fetch JD error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
