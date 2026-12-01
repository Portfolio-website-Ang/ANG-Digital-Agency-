export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Invalid JSON request payload.' }, { status: 400 });
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 180) {
    return Response.json(
      { error: 'Please enter a valid email address to subscribe.' },
      { status: 400 }
    );
  }

  return Response.json(
    {
      ok: true,
      message: `Subscribed ${email} to ANG Digital Agency insights.`,
    },
    { status: 200 }
  );
}
