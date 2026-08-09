import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/api';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60, // 1 hour — matches JWT_EXPIRES_IN
};

export async function POST(request) {
  try {
    const body = await request.json();

    const backendRes = await backendFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    const data = await backendRes.json();

    if (!backendRes.ok) {
      return NextResponse.json(
        { success: false, message: data.message || 'Registration failed' },
        { status: backendRes.status }
      );
    }

    const response = NextResponse.json({ success: true, data: data.data });
    response.cookies.set('token', data.token, COOKIE_OPTIONS);
    return response;
  } catch {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
