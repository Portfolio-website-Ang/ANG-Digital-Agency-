const MAX_BODY_BYTES = 16_384;

const ALLOWED_SERVICES = new Set([
  'Website Design & Development',
  'SEO & Content Strategy',
  'Social Media Management',
  'Branding & Creative Design',
  'Performance Marketing',
  'Multiple Services / Strategy',
]);

function sanitizeInput(value: unknown, maxLen: number): string {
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

  const fullName = sanitizeInput(body.fullName, 121);
  const email = sanitizeInput(body.email, 181).toLowerCase();
  const businessName = sanitizeInput(body.businessName, 121);
  const service = sanitizeInput(body.service, 80);
  const details = sanitizeInput(body.details, 3001);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    fullName.length < 2 ||
    fullName.length > 120 ||
    email.length > 180 ||
    !emailRegex.test(email) ||
    businessName.length > 120 ||
    !ALLOWED_SERVICES.has(service) ||
    details.length < 10 ||
    details.length > 3000
  ) {
    return Response.json(
      {
        error:
          'Please provide a valid name (2–120 chars), email address, supported service selection, and project details (10–3000 chars).',
      },
      { status: 400, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const referenceId = `ANG-${Date.now().toString(36).toUpperCase()}`;
  return Response.json(
    {
      ok: true,
      referenceId,
      message: `Enquiry received for ${service}. Our team at ANG Digital Agency will respond to ${email} shortly.`,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
