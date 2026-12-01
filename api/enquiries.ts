const ALLOWED_SERVICES = new Set([
  'Website Design & Development',
  'SEO & Content Strategy',
  'Social Media Management',
  'Branding & Creative Design',
  'Performance Marketing',
  'Multiple Services / Strategy',
]);

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Invalid JSON request payload.' }, { status: 400 });
  }

  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const businessName =
    typeof body?.businessName === 'string' ? body.businessName.trim() : '';
  const service = typeof body?.service === 'string' ? body.service.trim() : '';
  const details = typeof body?.details === 'string' ? body.details.trim() : '';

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
      { status: 400 }
    );
  }

  const referenceId = `ANG-${Date.now().toString(36).toUpperCase()}`;
  return Response.json(
    {
      ok: true,
      referenceId,
      message: `Enquiry received for ${service}. Our team at ANG Digital Agency will respond to ${email} shortly.`,
    },
    { status: 200 }
  );
}
