import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getAdminUser, getCurrentUser } from '@/lib/auth';
import { getCityBySlug } from '@/lib/places-db';
import { getSubmissionsForAdmin } from '@/lib/admin-db';
import { validateSubmissionInput } from '@/lib/submissions';

export async function GET(request) {
  try {
    const adminCheck = await getAdminUser();
    if (!adminCheck.user) {
      return NextResponse.json(
        { ok: false, error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'pending';
    const submissions = await getSubmissionsForAdmin(status);

    return NextResponse.json({ ok: true, data: submissions });
  } catch (error) {
    console.error('[API GET /api/submissions]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat daftar usulan tempat.' },
      { status: 500 }
    );
  }
}

function normalizeSubmissionPayload(body) {
  return {
    placeName: body?.placeName ?? body?.place_name ?? '',
    citySlug: body?.citySlug ?? body?.city_slug ?? '',
    area: body?.area ?? '',
    category: body?.category ?? '',
    priceRange: body?.priceRange ?? body?.price_range ?? '',
    gmapsUrl: body?.gmapsUrl ?? body?.gmaps_url ?? '',
    signatureMenu: body?.signatureMenu ?? body?.signature_menu ?? '',
    notes: body?.notes ?? '',
  };
}

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format data usulan tidak valid.' },
        { status: 400 }
      );
    }

    const validation = validateSubmissionInput(normalizeSubmissionPayload(body));
    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstError || 'Periksa kembali data usulan tempat yang diisi.',
          fieldErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    const { sanitized } = validation;
    const cityRecord = await getCityBySlug(sanitized.citySlug);
    if (!cityRecord) {
      return NextResponse.json(
        { ok: false, error: 'Kota yang dipilih belum tersedia di KulinerID.' },
        { status: 400 }
      );
    }

    // Usulan bersifat publik, namun tautkan ke akun jika pengguna sedang login.
    let currentUser = null;
    try {
      currentUser = await getCurrentUser();
    } catch {
      currentUser = null;
    }

    const insertedRows = await sql`
      INSERT INTO submissions (
        user_id,
        city_id,
        place_name,
        area,
        category,
        price_range,
        gmaps_url,
        signature_menu,
        notes,
        status
      ) VALUES (
        ${currentUser ? currentUser.id : null},
        ${cityRecord.id},
        ${sanitized.placeName},
        ${sanitized.area},
        ${sanitized.category},
        ${sanitized.priceRange},
        ${sanitized.gmapsUrl},
        ${sanitized.signatureMenu},
        ${sanitized.notes},
        'pending'
      )
      RETURNING id, place_name, area, category, price_range, status, created_at
    `;

    const submission = insertedRows[0];
    return NextResponse.json(
      {
        ok: true,
        data: {
          ...submission,
          city_name: cityRecord.name,
          city_slug: cityRecord.slug,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API POST /api/submissions]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal mengirim usulan tempat. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
