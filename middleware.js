import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req) {
  const token = req.headers.get('authorization')?.split(' ')[1];

  if (!token) {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    const headers = new Headers(req.headers);
    headers.set('X-User-Id', payload.userId);
    headers.set('X-User-Role', payload.role);
    headers.set('X-Tenant-Id', payload.tenantId);

    return NextResponse.next({
      request: {
        headers,
      },
    });
  } catch (error) {
    return new NextResponse(JSON.stringify({ error: 'Invalid token' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export const config = {
  matcher: ['/api/notes/:path*', '/api/tenants/:path*'],
};