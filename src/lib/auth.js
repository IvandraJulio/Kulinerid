import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { sql } from '@/lib/db';
import { DEFAULT_CITY_SLUG } from '@/lib/cities';

export const AUTH_COOKIE_NAME = 'kulinerid_token';
export const BCRYPT_SALT_ROUNDS = 10;
export const AUTH_TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
export const MIN_PASSWORD_LENGTH = 6;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getJwtSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET belum diatur dengan benar di environment variables.');
  }

  return new TextEncoder().encode(secret);
}

export function normalizeEmail(rawEmail) {
  if (typeof rawEmail !== 'string') {
    return '';
  }

  return rawEmail.trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email);
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  if (!plainPassword || !passwordHash) {
    return false;
  }

  return bcrypt.compare(plainPassword, passwordHash);
}

export async function signAuthToken(user) {
  const secretKey = getJwtSecretKey();

  return new SignJWT({
    email: user.email,
    role: user.role,
    name: user.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

export async function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }

  try {
    const secretKey = getJwtSecretKey();
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ['HS256'],
    });

    if (!payload?.sub) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function buildAuthCookieOptions(maxAge = AUTH_TOKEN_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function setAuthCookie(response, token) {
  response.cookies.set(AUTH_COOKIE_NAME, token, buildAuthCookieOptions());
  return response;
}

export function clearAuthCookie(response) {
  response.cookies.set(AUTH_COOKIE_NAME, '', buildAuthCookieOptions(0));
  return response;
}

export function formatPublicUser(row, stats = {}) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    default_city_slug: row.default_city_slug || DEFAULT_CITY_SLUG,
    created_at: row.created_at,
    favorites_count: Number(stats.favoritesCount ?? row.favorites_count ?? 0),
    submissions_count: Number(stats.submissionsCount ?? row.submissions_count ?? 0),
  };
}

export async function getUserStats(userId) {
  const [favoritesResult, submissionsResult] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM favorites WHERE user_id = ${userId}`,
    sql`SELECT COUNT(*)::int AS count FROM submissions WHERE user_id = ${userId}`,
  ]);

  return {
    favoritesCount: Number(favoritesResult[0]?.count || 0),
    submissionsCount: Number(submissionsResult[0]?.count || 0),
  };
}

async function getTokenPayloadFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  return verifyAuthToken(token);
}

export async function getCurrentUser() {
  const payload = await getTokenPayloadFromCookies();
  if (!payload?.sub) {
    return null;
  }

  const rows = await sql`
    SELECT id, name, email, role, default_city_slug, created_at
    FROM users
    WHERE id = ${payload.sub}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return null;
  }

  return formatPublicUser(rows[0]);
}

export async function getCurrentUserWithStats() {
  const payload = await getTokenPayloadFromCookies();
  if (!payload?.sub) {
    return null;
  }

  const rows = await sql`
    SELECT
      u.id,
      u.name,
      u.email,
      u.role,
      u.default_city_slug,
      u.created_at,
      (SELECT COUNT(*)::int FROM favorites f WHERE f.user_id = u.id) AS favorites_count,
      (SELECT COUNT(*)::int FROM submissions s WHERE s.user_id = u.id) AS submissions_count
    FROM users u
    WHERE u.id = ${payload.sub}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return null;
  }

  return formatPublicUser(rows[0]);
}

export async function getAdminUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, status: 401, error: 'Silakan masuk terlebih dahulu.' };
  }

  if (user.role !== 'admin') {
    return {
      user: null,
      status: 403,
      error: 'Akses ditolak. Fitur ini hanya untuk admin.',
    };
  }

  return { user, status: 200, error: null };
}
