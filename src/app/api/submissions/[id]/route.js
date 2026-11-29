import { NextResponse } from 'next/server';
import { getAdminUser } from '@/lib/auth';
import { invalidateCatalogCache } from '@/lib/cache';
import { getSubmissionById, moderateSubmissionRecord } from '@/lib/admin-db';
import { isValidUuid } from '@/lib/admin-places';

function resolveModerationStatus(body) {
  const rawAction = String(body?.action ?? body?.status ?? '')
    .trim()
    .toLowerCase();

  if (rawAction === 'approve' || rawAction === 'approved') {
    return 'approved';
  }

  if (rawAction === 'reject' || rawAction === 'rejected') {
    return 'rejected';
  }

  return null;
}

export async function PATCH(request, { params }) {
  try {
    const adminCheck = await getAdminUser();
    if (!adminCheck.user) {
      return NextResponse.json(
        { ok: false, error: adminCheck.error },
        { status: adminCheck.status }
      );
    }

    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json(
        { ok: false, error: 'ID usulan tidak valid.' },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Format permintaan moderasi tidak valid.' },
        { status: 400 }
      );
    }

    const nextStatus = resolveModerationStatus(body);
    if (!nextStatus) {
      return NextResponse.json(
        { ok: false, error: 'Aksi moderasi harus bernilai approve atau reject.' },
        { status: 400 }
      );
    }

    const existingSubmission = await getSubmissionById(id);
    if (!existingSubmission) {
      return NextResponse.json(
        { ok: false, error: 'Data usulan tempat tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (existingSubmission.status !== 'pending') {
      return NextResponse.json(
        { ok: false, error: 'Usulan tempat ini sudah ditinjau sebelumnya.' },
        { status: 409 }
      );
    }

    const result = await moderateSubmissionRecord(existingSubmission, nextStatus);
    if (nextStatus === 'approved') {
      invalidateCatalogCache(result?.createdPlace?.slug);
    }
    return NextResponse.json({ ok: true, data: result });
  } catch (error) {
    console.error('[API PATCH /api/submissions/[id]]', error);
    return NextResponse.json(
      { ok: false, error: 'Gagal memproses moderasi usulan tempat.' },
      { status: 500 }
    );
  }
}
