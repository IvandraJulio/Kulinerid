import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getUserFavoritePlaces } from '@/lib/places-db';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(value) {
  return typeof value === 'string' && UUID_PATTERN.test(value.trim());
}

async function extractPlaceIdFromRequest(request) {
  const { searchParams } = new URL(request.url);
  const fromQuery = searchParams.get('placeId') || searchParams.get('place_id');
  if (fromQuery) {
    return fromQuery.trim();
  }

  try {
    const body = await request.json();
    const rawId = body?.placeId ?? body?.place_id;
    return typeof rawId === 'string' ? rawId.trim() : '';
  } catch {
    return '';
  }
}

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { ok: false, error: 'Silakan masuk terlebih dahulu untuk melihat daftar favorit.' },
        { status: 401 }
      );
    }

    const favorites = await getUserFavoritePlaces(currentUser.id);
    return NextResponse.json({ ok: true, data: favorites });
  } catch (error) {
    console.error('[API GET /api/favorites]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat daftar tempat favorit.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { ok: false, error: 'Silakan masuk terlebih dahulu untuk menyimpan favorit.' },
        { status: 401 }
      );
    }

    const placeId = await extractPlaceIdFromRequest(request);
    if (!isValidUuid(placeId)) {
      return NextResponse.json(
        { ok: false, error: 'ID tempat kuliner tidak valid.' },
        { status: 400 }
      );
    }

    const existingPlaces = await sql`
      SELECT id FROM places
      WHERE id = ${placeId} AND is_published = TRUE
      LIMIT 1
    `;

    if (existingPlaces.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Tempat kuliner tidak ditemukan.' },
        { status: 404 }
      );
    }

    await sql`
      INSERT INTO favorites (user_id, place_id)
      VALUES (${currentUser.id}, ${placeId})
      ON CONFLICT (user_id, place_id) DO NOTHING
    `;

    return NextResponse.json(
      { ok: true, data: { placeId, saved: true } },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API POST /api/favorites]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal menyimpan tempat ke daftar favorit.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { ok: false, error: 'Silakan masuk terlebih dahulu untuk menghapus favorit.' },
        { status: 401 }
      );
    }

    const placeId = await extractPlaceIdFromRequest(request);
    if (!isValidUuid(placeId)) {
      return NextResponse.json(
        { ok: false, error: 'ID tempat kuliner tidak valid.' },
        { status: 400 }
      );
    }

    await sql`
      DELETE FROM favorites
      WHERE user_id = ${currentUser.id}
        AND place_id = ${placeId}
    `;

    return NextResponse.json({
      ok: true,
      data: { placeId, removed: true },
    });
  } catch (error) {
    console.error('[API DELETE /api/favorites]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal menghapus tempat dari daftar favorit.' },
      { status: 500 }
    );
  }
}
