import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { DEFAULT_CITY_SLUG, isValidCitySlug } from '@/lib/cities';
import {
  MIN_PASSWORD_LENGTH,
  formatPublicUser,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  setAuthCookie,
  signAuthToken,
} from '@/lib/auth';

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 150;

function validateRegisterPayload(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  const requestedCity =
    typeof body?.default_city_slug === 'string' ? body.default_city_slug.trim() : '';

  if (name.length < 2 || name.length > MAX_NAME_LENGTH) {
    return { error: 'Nama lengkap harus terdiri dari 2 hingga 100 karakter.' };
  }

  if (!email || email.length > MAX_EMAIL_LENGTH || !isValidEmail(email)) {
    return { error: 'Masukkan alamat email yang valid.' };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.` };
  }

  const defaultCitySlug = isValidCitySlug(requestedCity) ? requestedCity : DEFAULT_CITY_SLUG;

  return { name, email, password, defaultCitySlug };
}

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format data pendaftaran tidak valid.' },
        { status: 400 }
      );
    }

    const validated = validateRegisterPayload(body);
    if (validated.error) {
      return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
    }

    const existingUsers = await sql`
      SELECT id
      FROM users
      WHERE LOWER(email) = ${validated.email}
      LIMIT 1
    `;

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { ok: false, error: 'Email sudah terdaftar. Silakan masuk dengan akun tersebut.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(validated.password);

    const insertedRows = await sql`
      INSERT INTO users (name, email, password_hash, role, default_city_slug)
      VALUES (${validated.name}, ${validated.email}, ${passwordHash}, 'user', ${validated.defaultCitySlug})
      RETURNING id, name, email, role, default_city_slug, created_at
    `;

    const publicUser = formatPublicUser(insertedRows[0], {
      favoritesCount: 0,
      submissionsCount: 0,
    });

    const token = await signAuthToken(publicUser);
    const response = NextResponse.json(
      { ok: true, data: { user: publicUser } },
      { status: 201 }
    );

    return setAuthCookie(response, token);
  } catch (error) {
    if (error?.code === '23505') {
      return NextResponse.json(
        { ok: false, error: 'Email sudah terdaftar. Silakan masuk dengan akun tersebut.' },
        { status: 409 }
      );
    }

    console.error('[API POST /api/auth/register]', error);
    return NextResponse.json(
      { ok: false, error: 'Terjadi kesalahan saat mendaftarkan akun. Coba lagi nanti.' },
      { status: 500 }
    );
  }
}
