import { NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { HTTP_CACHE_CONTROL, invalidateCatalogCache } from '@/lib/cache';
import { getCityBySlug, getFilteredPlaces } from '@/lib/places-db';
import { createPlaceRecord, getAllPlacesForAdmin } from '@/lib/admin-db';
import { validatePlaceInput } from '@/lib/admin-places';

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
    const includeUnpublished = searchParams.get('includeUnpublished') === 'true';

    if (includeUnpublished) {
      const adminCheck = await getAdminUser();
      if (!adminCheck.user) {
        return NextResponse.json(
          { ok: false, error: adminCheck.error },
          { status: adminCheck.status }
        );
      }

      const adminPlaces = await getAllPlacesForAdmin({
        city: searchParams.get('city'),
        q: searchParams.get('q'),
      });
      return NextResponse.json(
        { ok: true, data: adminPlaces },
        { headers: { 'Cache-Control': HTTP_CACHE_CONTROL.NO_STORE } }
      );
    }

    const maxPriceResult = parseMaxPriceParam(searchParams.get('maxPrice'));
    if (!maxPriceResult.valid) {
      return NextResponse.json(
        { ok: false, error: 'Parameter maxPrice harus berupa angka bulat positif.' },
        { status: 400 }
      );
    }

    const places = await getFilteredPlaces({
      city: searchParams.get('city'),
      area: searchParams.get('area'),
      category: searchParams.get('category'),
      maxPrice: maxPriceResult.value,
      q: searchParams.get('q'),
      tag: searchParams.get('tag'),
    });

    return NextResponse.json(
      { ok: true, data: places },
      { headers: { 'Cache-Control': HTTP_CACHE_CONTROL.PLACES } }
    );
  } catch (error) {
    console.error('[API GET /api/places]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat daftar tempat kuliner.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const adminCheck = await getAdminUser();
    if (!adminCheck.user) {
      return NextResponse.json(
        { ok: false, error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format data tempat kuliner tidak valid.' },
        { status: 400 }
      );
    }

    const validation = validatePlaceInput(body);
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstError || 'Periksa kembali data tempat kuliner yang diisi.',
          fieldErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    const cityRecord = await getCityBySlug(validation.sanitized.citySlug);
    if (!cityRecord) {
      return NextResponse.json(
        { ok: false, error: 'Kota yang dipilih belum tersedia di KulinerID.' },
        { status: 400 }
      );
    }

    const createdPlace = await createPlaceRecord(cityRecord, validation.sanitized);
    invalidateCatalogCache(createdPlace.slug);
    return NextResponse.json({ ok: true, data: createdPlace }, { status: 201 });
  } catch (error) {
    console.error('[API POST /api/places]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal menambahkan tempat kuliner baru.' },
      { status: 500 }
    );
  }
}
