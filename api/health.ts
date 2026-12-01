export async function GET(): Promise<Response> {
  return Response.json(
    { status: 'ok', service: 'ang-digital-agency' },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
