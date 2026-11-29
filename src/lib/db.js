import { neon } from '@neondatabase/serverless';

let cachedSqlClient = null;

export function getDbClient() {
  if (cachedSqlClient) {
    return cachedSqlClient;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL belum diatur di environment variables.');
  }

  cachedSqlClient = neon(databaseUrl);
  return cachedSqlClient;
}

/**
 * Tagged template SQL helper untuk Neon PostgreSQL.
 * Inisialisasi dilakukan lazily agar build Next.js tetap aman sebelum env terpasang.
 */
export function sql(strings, ...values) {
  const client = getDbClient();
  return client(strings, ...values);
}
