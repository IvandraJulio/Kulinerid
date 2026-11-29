import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import {
  formatPublicUser,
  getUserStats,
  isValidEmail,
  normalizeEmail,
  setAuthCookie,
  signAuthToken,
  verifyPassword,
} from '@/lib/auth';

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format data login tidak valid.' },
        { status: 400 }
      );
    }

    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: 'Masukkan alamat email yang valid.' },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { ok: false, error: 'Kata sandi wajib diisi.' },
        { status: 400 }
      );
    }

    const rows = await sql`
      SELECT id, name, email, password_hash, role, default_city_slug, created_at
      FROM users
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Email atau kata sandi salah.' },
        { status: 401 }
      );
    }

    const userRow = rows[0];
    const isPasswordValid = await verifyPassword(password, userRow.password_hash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { ok: false, error: 'Email atau kata sandi salah.' },
        { status: 401 }
      );
    }

    const stats = await getUserStats(userRow.id);
    const publicUser = formatPublicUser(userRow, stats);
    const token = await signAuthToken(publicUser);

    const response = NextResponse.json({ ok: true, data: { user: publicUser } });
    return setAuthCookie(response, token);
  } catch (error) {
    console.error('[API POST /api/auth/login]', error);
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan saat masuk. Coba lagi nanti.' },
      { status: 500 }
    );
  }
}
