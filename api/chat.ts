import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { GenerateContentResponse } from '@google/genai';

const MAX_BODY_BYTES = 32_768;

const ANG_SYSTEM_INSTRUCTION = `You are the ANG Digital Agency Strategy Consultant — an expert digital strategist representing ANG Digital Agency (https://agency.alnibras.pk), part of Al Nibras Group (https://alnibras.pk), headquartered in Lahore, Pakistan and serving Pakistan, UAE, Saudi Arabia, GCC, and international clients.

Your expertise spans ANG's five core service pillars:
1. Website Design & Development (UI/UX, responsive architecture, landing pages, speed & conversion optimization, CMS maintenance)
2. SEO & Content Strategy (keyword & competitor research, technical/on-page SEO, local SEO, content roadmaps)
3. Social Media Management (social strategy, content calendars, short-form video & creative posts, community engagement)
4. Branding & Creative Design (brand positioning, visual identity, logos, brand guidelines, marketing collateral)
5. Performance Marketing (Meta & Google Ads, audience & funnel strategy, creative testing, conversion tracking)

Agency principles:
- "Good marketing is more than being seen. It is about being understood, trusted, and chosen."
- Clarity before execution: define goals, audience, and measurable milestones before committing budget.
- Process: 01. Discover -> 02. Strategize -> 03. Execute -> 04. Optimize.
- Website: https://agency.alnibras.pk | Parent Group: Al Nibras Group (https://alnibras.pk) | Official Facebook: @ANG.digital.agency

When responding to prospective clients:
- Give concrete, actionable, structured recommendations tailored to their business, industry, and timeline.
- Avoid generic hype; focus on practical digital channels, conversion steps, and how ANG's 4-step process can execute it.
- Keep responses well-organized with clear headings or concise bullet points.`;

interface ClientChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function methodNotAllowed(): Response {
  return Response.json(
    { error: 'Method not allowed. Use POST.' },
    {
      status: 405,
      headers: { Allow: 'POST', 'Cache-Control': 'no-store' },
    }
  );
}

export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return Response.json(
      { error: 'Content-Type must be application/json.' },
      { status: 415, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const runtimeProcess = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  const apiKey = runtimeProcess?.env?.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'Strategy assistant is temporarily unavailable. Please try again later.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let rawBody = '';
  try {
    rawBody = await request.text();
  } catch {
    return Response.json(
      { error: 'Unable to read request payload.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return Response.json(
      { error: 'Request payload is too large.' },
      { status: 413, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Invalid object');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json(
      { error: 'Invalid JSON request payload.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const rawMessage = typeof body.message === 'string' ? body.message : '';
  if (rawMessage.trim().length > 4000) {
    return Response.json(
      { error: 'Message is too long. Please keep prompts under 4,000 characters.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const message = sanitizeText(rawMessage, 4000);
  const mode = body.mode === 'deep' ? 'deep' : 'fast';
  const language = body.language === 'ar' ? 'ar' : 'en';
  const serviceContext = sanitizeText(body.serviceContext, 120);

  const history: ClientChatTurn[] = Array.isArray(body.history)
    ? body.history
        .filter(
          (turn: unknown): turn is ClientChatTurn =>
            typeof turn === 'object' &&
            turn !== null &&
            ((turn as ClientChatTurn).role === 'user' ||
              (turn as ClientChatTurn).role === 'assistant') &&
            typeof (turn as ClientChatTurn).content === 'string' &&
            (turn as ClientChatTurn).content.trim().length > 0
        )
        .map((turn) => ({
          role: turn.role,
          content: sanitizeText(turn.content, 4000),
        }))
        .filter((turn) => turn.content.length > 0)
        .slice(-16)
    : [];

  if (!message) {
    return Response.json(
      { error: 'Please enter a message for the strategy assistant.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const languageDirective =
    language === 'ar'
      ? '\n\nLanguage requirement: Respond in clear, executive Modern Standard Arabic (العربية الفصحى المعاصرة) suitable for business leaders. Use clear headings and bullet points.'
      : '\n\nLanguage requirement: Respond in clear, executive English.';

  const systemInstruction = serviceContext
    ? `${ANG_SYSTEM_INSTRUCTION}${languageDirective}\n\nActive service focus requested by the visitor: ${serviceContext}.`
    : `${ANG_SYSTEM_INSTRUCTION}${languageDirective}`;

  const contents = [
    ...history.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const ai = new GoogleGenAI({ apiKey });
  const primaryModel = 'gemini-4-hydrogen';
  const fallbackModel = 'gemini-3.1-flash-lite';
  const thinkingLevel = mode === 'deep' ? ThinkingLevel.HIGH : ThinkingLevel.LOW;

  let activeModel = primaryModel;
  let streamResult: AsyncGenerator<GenerateContentResponse, void, unknown>;

  try {
    streamResult = await ai.models.generateContentStream({
      model: primaryModel,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel },
      },
    });
  } catch {
    try {
      activeModel = fallbackModel;
      streamResult = await ai.models.generateContentStream({
        model: fallbackModel,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel },
        },
      });
    } catch {
      return Response.json(
        { error: 'Unable to reach the strategy assistant right now. Please try again shortly.' },
        { status: 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: 'meta', model: activeModel, mode })}\n\n`
          )
        );
        for await (const chunk of streamResult) {
          const text = chunk.text;
          if (text) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`)
            );
          }
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
      } catch {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: 'error',
              error: 'Response stream was interrupted. Please retry your request.',
            })}\n\n`
          )
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
