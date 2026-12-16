import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

import { projects } from '../../../lib/projects';
import ov from '../../../content/overrides.json';
const caseFacts = (() => { const pm = (ov as unknown as { projectMeta?: Record<string, { case?: Record<string, Record<string, string>> }> }).projectMeta || {}; return projects.map(p => { const c = pm[p.slug]?.case, extra = c ? Object.entries({ ...(c.en || {}), ...(c.ar || {}) }).map(([k, v]) => `${k}: ${v}`).join(' | ') : ''; return `- ${p.en.title} (${p.en.type}): ${p.en.summary} Highlights: ${p.en.points.join('; ')}.${extra ? ' Details: ' + extra : ''}`; }).join('\n'); })();
const projectFacts = `\nProjects (only use these facts; do not invent results or numbers):\n${caseFacts}\n`;
const portfolioFacts = `
Verified portfolio facts about Mazen Ahmed Omar:
- He is a Mechatronics Engineering student at Zagazig University, Faculty of Engineering. Always write the university as "Zagazig University" / "جامعة الزقازيق". Never add "National", "National University", or "الأهلية".
- Interests: robotics, embedded systems, automation, intelligent engineering applications.
- CV-listed programming: Python, C++, MATLAB.
- CV-listed engineering/design/hardware: Mechatronics, Robotics, Embedded Systems, PLC, SolidWorks, AutoCAD, Arduino, sensors, basic electronics, AI, Machine Learning, MATLAB Simulation.
- CV-listed soft skills: problem solving, teamwork, communication, self-learning.
- Project 1: Arduino Autonomous Car. CV says designed and programmed an Arduino-based car, integrating hardware components and control logic for autonomous movement and navigation.
- Project 2: Advanced Medical Nanorobot Autonomous Drug Delivery Simulation. This is a MATLAB-based simulation concept for an autonomous medical nanorobot for targeted drug-delivery scenarios, focusing on modeling and intelligent control. Do not describe it as a real medical device or clinical system.
- Career goal: engineering internship or practical training in mechatronics, robotics, automation, embedded systems, or related fields.
- Languages in CV: Arabic native; English B1.
- Contact: eng.mazen.a.omar@gmail.com; phone +20 102 014 9404; LinkedIn https://www.linkedin.com/in/mazen-omar-13b0b7419; GitHub https://github.com/engmazenaomar-max; location Zagazig, Egypt.
Rules: Answer as a helpful portfolio representative. Be accurate and modest. Never invent grades, awards, work experience, certifications, team roles, project specifications, or outcomes. If a fact is not listed, say you don't have that information and direct the visitor to contact Mazen. Keep answers concise unless asked for detail.
`;

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  const gKey = process.env.GEMINI_API_KEY;
  if (!apiKey && !gKey) {
    return NextResponse.json({
      error: 'AI_NOT_CONFIGURED',
      message: 'The AI assistant is built, but it needs an OpenAI API key in the server environment before it can answer live questions.'
    }, { status: 503 });
  }

  try {
    const body = await request.json();
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const locale = typeof body.locale === 'string' ? body.locale : 'English';
    const question = messages.filter((m: any) => m?.role === 'user').at(-1)?.content;
    if (typeof question !== 'string' || !question.trim()) {
      return NextResponse.json({ error: 'EMPTY_QUESTION' }, { status: 400 });
    }

    if (!apiKey && gKey) {
      const sys = `You are Mezo, the friendly cartoon assistant on Mazen's portfolio (a young, cheerful guide). Introduce yourself as Mezo only if asked. Respond in this exact language/dialect: ${locale}. ${portfolioFacts}${projectFacts}`;
      const gr = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: messages.map((m: any) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.content ?? '').slice(0, 2000) }] })), generationConfig: { temperature: 0.55, maxOutputTokens: 500 } }),
      });
      const gd = await gr.json();
      if (!gr.ok) return NextResponse.json({ error: 'AI_PROVIDER_ERROR', message: gd?.error?.message || 'Gemini request failed.' }, { status: gr.status });
      const ans = (gd?.candidates?.[0]?.content?.parts || []).map((x: { text?: string }) => x.text || '').join('').trim();
      return ans ? NextResponse.json({ answer: ans }) : NextResponse.json({ error: 'EMPTY_AI_RESPONSE' }, { status: 502 });
    }

    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.55,
        max_tokens: 500,
        messages: [
          { role: 'system', content: `You are Mezo, the friendly cartoon assistant on Mazen's portfolio (a young, cheerful guide). Introduce yourself as Mezo only if asked. Respond in this exact language/dialect: ${locale}. Match the visitor's tone naturally, but do not switch dialect unless asked. You may understand mixed-language and Arabizi input. ${portfolioFacts}${projectFacts}` },
          ...messages.map((m: any) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content ?? '').slice(0, 2000) })),
        ],
      }),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({ error: 'AI_PROVIDER_ERROR', message: data?.error?.message || 'The AI provider request failed.' }, { status: upstream.status });
    }
    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) {
      return NextResponse.json({ error: 'EMPTY_AI_RESPONSE', message: 'The assistant returned an empty response.' }, { status: 502 });
    }
    return NextResponse.json({ answer: answer.trim() });
  } catch {
    return NextResponse.json({ error: 'SERVER_ERROR', message: 'Something went wrong while contacting the assistant.' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ provider: process.env.OPENAI_API_KEY ? 'openai' : process.env.GEMINI_API_KEY ? 'gemini' : 'none' });
}
