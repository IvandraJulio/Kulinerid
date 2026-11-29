import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isValidCitySlug } from '@/lib/cities';
import {
  formatPublicUser,
  getCurrentUser,
  getCurrentUserWithStats,
  getUserStats,
  setAuthCookie,
  signAuthToken,
} from '@/lib/auth';

const MAX_NAME_LENGTH = 100;

export async function GET() {
  try {
    const user = await getCurrentUserWithStats();
    if (!user) {
      return NextResponse.json(
        { ok: false, error: 'Belum masuk. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true, data: { user } });
  } catch (error) {
    console.error('[API GET /api/auth/me]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat informasi akun.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { ok: false, error: 'Silakan masuk terlebih dahulu untuk mengubah profil.' },
        { status: 401 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format data pembaruan profil tidak valid.' },
        { status: 400 }
      );
    }

    const nextName =
      typeof body?.name === 'string' ? body.name.trim() : currentUser.name;
    const nextCitySlug =
      typeof body?.default_city_slug === 'string'
        ? body.default_city_slug.trim()
        : currentUser.default_city_slug;

    if (nextName.length < 2 || nextName.length > MAX_NAME_LENGTH) {
      return NextResponse.json(
        { ok: false, error: 'Nama lengkap harus terdiri dari 2 hingga 100 karakter.' },
        { status: 400 }
      );
    }

    if (!isValidCitySlug(nextCitySlug)) {
      return NextResponse.json(
        { ok: false, error: 'Pilihan kota default tidak valid.' },
        { status: 400 }
      );
    }

    const updatedRows = await sql`
      UPDATE users
      SET name = ${nextName}, default_city_slug = ${nextCitySlug}
      WHERE id = ${currentUser.id}
      RETURNING id, name, email, role, default_city_slug, created_at
    `;

    if (updatedRows.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Akun tidak ditemukan.' },
        { status: 404 }
      );
    }

    const stats = await getUserStats(currentUser.id);
    const updatedUser = formatPublicUser(updatedRows[0], stats);
    const response = NextResponse.json({ ok: true, data: { user: updatedUser } });

    if (nextName !== currentUser.name) {
      const refreshedToken = await signAuthToken(updatedUser);
      return setAuthCookie(response, refreshedToken);
    }

    return response;
  } catch (error) {
    console.error('[API PATCH /api/auth/me]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal menyimpan perubahan profil.' },
      { status: 500 }
    );
  }
}
