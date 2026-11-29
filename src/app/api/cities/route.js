import { NextResponse } from 'next/server';
import { HTTP_CACHE_CONTROL } from '@/lib/cache';
import { getActiveCities } from '@/lib/places-db';

export async function GET() {
  try {
    const cities = await getActiveCities();
    return NextResponse.json(
      { ok: true, data: cities },
      { headers: { 'Cache-Control': HTTP_CACHE_CONTROL.CITIES } }
    );
  } catch (error) {
    console.error('[API GET /api/cities]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat daftar kota.' },
      { status: 500 }
    );
  }
}
