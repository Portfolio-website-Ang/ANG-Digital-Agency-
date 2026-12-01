function methodNotAllowed(): Response {
  return Response.json(
    { error: 'Method not allowed. Use GET.' },
    {
      status: 405,
      headers: { Allow: 'GET', 'Cache-Control': 'no-store' },
    }
  );
}

export const POST = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;

export async function GET(): Promise<Response> {
  return Response.json(
    { status: 'ok', service: 'ang-digital-agency' },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
