import { NextResponse } from 'next/server';
import { getRandomPlace } from '@/lib/places-db';

function parseMaxPriceParam(rawValue) {
  if (rawValue === null || rawValue.trim() === '') {
    return { valid: true, value: null };
  }

  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed < 0 || !Number.isInteger(parsed)) {
    return { valid: false, value: null };
  }

  return { valid: true, value: parsed };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const maxPriceResult = parseMaxPriceParam(searchParams.get('maxPrice'));

    if (!maxPriceResult.valid) {
      return NextResponse.json(
        { ok: false, error: 'Parameter maxPrice harus berupa angka bulat positif.' },
        { status: 400 }
      );
    }

    const result = await getRandomPlace({
      city: searchParams.get('city'),
      area: searchParams.get('area'),
      maxPrice: maxPriceResult.value,
      excludeId: searchParams.get('excludeId'),
    });

    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (error) {
    console.error('[API GET /api/places/random]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal mengacak rekomendasi tempat kuliner.' },
      { status: 500 }
    );
  }
}
