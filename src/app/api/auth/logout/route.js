import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';

export async function POST() {
  try {
    const response = NextResponse.json({ ok: true, data: { loggedOut: true } });
    return clearAuthCookie(response);
  } catch (error) {
    console.error('[API POST /api/auth/logout]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal keluar dari akun.' },
      { status: 500 }
    );
  }
}
