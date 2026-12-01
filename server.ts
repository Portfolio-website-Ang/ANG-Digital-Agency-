import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { GenerateContentResponse } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_SERVICES = new Set([
  'Website Design & Development',
  'SEO & Content Strategy',
  'Social Media Management',
  'Branding & Creative Design',
  'Performance Marketing',
  'Multiple Services / Strategy',
]);

const ANG_SYSTEM_INSTRUCTION = `You are the ANG Digital Agency Strategy Consultant — an expert digital strategist representing ANG Digital Agency (agency.alnibras.pk), a proud partner of Al Nibras Group.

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
- Contact: hello@angdigital.com | agency.alnibras.pk

When responding to prospective clients:
- Give concrete, actionable, structured recommendations tailored to their business, industry, and timeline.
- Avoid generic hype; focus on practical digital channels, conversion steps, and how ANG's 4-step process can execute it.
- Keep responses well-organized with clear headings or concise bullet points.`;

interface ClientChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';

    // Bound map memory in long-running production instances
    if (buckets.size > 2000) {
      for (const [key, value] of buckets.entries()) {
        if (value.resetAt <= now) {
          buckets.delete(key);
        }
      }
    }

    const existing = buckets.get(clientIp);
    if (!existing || existing.resetAt <= now) {
      buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
    }

    existing.count += 1;
    return next();
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Production security headers (iframe-compatible)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  // Handle malformed JSON payloads cleanly without leaking stack traces
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request payload.' });
    }
    return next(err);
  });

  const formLimiter = createRateLimiter(15, 10 * 60 * 1000);
  const chatLimiter = createRateLimiter(25, 5 * 60 * 1000);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'ang-digital-agency' });
  });

  app.post('/api/enquiries', formLimiter, (req: Request, res: Response) => {
    const { fullName, email, businessName, service, details } = req.body ?? {};
    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanBusiness = typeof businessName === 'string' ? businessName.trim() : '';
    const cleanService = typeof service === 'string' ? service.trim() : '';
    const cleanDetails = typeof details === 'string' ? details.trim() : '';

    if (
      cleanName.length < 2 ||
      cleanName.length > 120 ||
      cleanEmail.length < 3 ||
      cleanEmail.length > 180 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanBusiness.length > 120 ||
      !ALLOWED_SERVICES.has(cleanService) ||
      cleanDetails.length < 10 ||
      cleanDetails.length > 3000
    ) {
      return res.status(400).json({
        error:
          'Please provide a valid name (2–120 chars), email address, supported service selection, and project details (10–3000 chars).',
      });
    }

    const referenceId = `ANG-${Date.now().toString(36).toUpperCase()}`;
    return res.status(201).json({
      referenceId,
      receivedAt: new Date().toISOString(),
      fullName: cleanName,
      email: cleanEmail,
      businessName: cleanBusiness,
      service: cleanService,
      message:
        'Your project brief has been received by ANG Digital Agency. Our strategy team will review it shortly.',
    });
  });

  app.post('/api/newsletter', formLimiter, (req: Request, res: Response) => {
    const { email, source } = req.body ?? {};
    if (typeof email !== 'string') {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (
      cleanEmail.length < 3 ||
      cleanEmail.length > 180 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    const cleanSource =
      typeof source === 'string' && source.trim().length > 0
        ? source.trim().slice(0, 40)
        : 'footer';

    const referenceId = `NEWS-${Date.now().toString(36).toUpperCase()}`;
    return res.status(201).json({
      referenceId,
      email: cleanEmail,
      source: cleanSource,
      subscribedAt: new Date().toISOString(),
      message:
        'You are subscribed to ANG Digital Agency insights on digital strategy, web design, SEO, and growth.',
    });
  });

  app.post('/api/chat', chatLimiter, async (req: Request, res: Response) => {
    const { message, history = [], mode = 'fast', serviceContext, language } = req.body ?? {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const cleanMessage = message.trim();
    if (cleanMessage.length > 4000) {
      return res.status(400).json({
        error: 'Message is too long. Please keep prompts under 4,000 characters.',
      });
    }

    const cleanMode = mode === 'deep' ? 'deep' : 'fast';

    // Free-tier Gemini models only (no paid-only models):
    // Deep Strategy uses Gemini 4 Flash (gemini-4-hydrogen) with High Thinking,
    // with automatic fallback to Gemini 3.1 Flash Lite (gemini-3.1-flash-lite).
    const modelCandidates: Array<{
      model: string;
      thinkingLevel?: ThinkingLevel;
    }> =
      cleanMode === 'deep'
        ? [
            { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.HIGH },
            { model: 'gemini-3.1-flash-lite' },
          ]
        : [
            { model: 'gemini-3.1-flash-lite' },
            { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
          ];

    const sanitizedHistory = Array.isArray(history)
      ? (history as ClientChatTurn[])
          .filter(
            (turn) =>
              turn &&
              (turn.role === 'user' || turn.role === 'assistant') &&
              typeof turn.content === 'string' &&
              turn.content.trim().length > 0
          )
          .slice(-20)
          .map((turn) => ({
            role: turn.role === 'assistant' ? ('model' as const) : ('user' as const),
            parts: [{ text: turn.content.trim().slice(0, 4000) }],
          }))
      : [];

    const languageInstruction =
      language === 'ar'
        ? '\n\nPreferred response language: Arabic (العربية). Respond in clear, executive Modern Standard Arabic suitable for business strategy discussions while keeping brand names like ANG Digital Agency and Al Nibras Group clear.'
        : '';

    const cleanServiceContext =
      typeof serviceContext === 'string' && serviceContext.trim()
        ? serviceContext.trim().slice(0, 120)
        : '';

    const contextualInstruction = cleanServiceContext
      ? `${ANG_SYSTEM_INSTRUCTION}\n\nActive visitor focus area: ${cleanServiceContext}.${languageInstruction}`
      : `${ANG_SYSTEM_INSTRUCTION}${languageInstruction}`;

    try {
      const ai = getGeminiClient();
      let activeStream: AsyncGenerator<GenerateContentResponse> | null = null;
      let resolvedModel = modelCandidates[0].model;
      let lastError: unknown = null;

      for (const candidate of modelCandidates) {
        try {
          const chat = ai.chats.create({
            model: candidate.model,
            history: sanitizedHistory,
            config: {
              systemInstruction: contextualInstruction,
              ...(candidate.thinkingLevel
                ? { thinkingConfig: { thinkingLevel: candidate.thinkingLevel } }
                : {}),
            },
          });

          activeStream = await chat.sendMessageStream({
            message: cleanMessage,
          });
          resolvedModel = candidate.model;
          break;
        } catch (candidateError: unknown) {
          lastError = candidateError;
          const msg =
            candidateError instanceof Error ? candidateError.message : String(candidateError);
          const isRetryableQuotaOrTransient =
            /429|RESOURCE_EXHAUSTED|503|UNAVAILABLE|overloaded|quota/i.test(msg);
          if (!isRetryableQuotaOrTransient) {
            throw candidateError;
          }
          console.warn(
            `Gemini free model ${candidate.model} unavailable/rate-limited, falling back to next free model:`,
            msg
          );
        }
      }

      if (!activeStream) {
        throw lastError ?? new Error('Unable to reach Gemini free model.');
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      res.write(
        `data: ${JSON.stringify({
          type: 'meta',
          model: resolvedModel,
          mode: cleanMode,
          tier: 'free',
        })}\n\n`
      );

      for await (const chunk of activeStream) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    } catch (error: unknown) {
      const errMessage =
        error instanceof Error ? error.message : 'Unable to reach Gemini strategy assistant.';
      console.error('Gemini /api/chat error:', error);
      if (!res.headersSent) {
        return res.status(502).json({ error: errMessage });
      }
      res.write(`data: ${JSON.stringify({ type: 'error', error: errMessage })}\n\n`);
      res.end();
    }
  });

  // Explicit 404 JSON response for unknown API routes
  app.all('/api/*', (_req: Request, res: Response) => {
    return res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distPath, {
        maxAge: '1d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ANG Digital Agency server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
