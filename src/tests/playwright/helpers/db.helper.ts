import bcrypt from 'bcrypt';
import { Pool } from 'pg';

import { getDatabaseUrl } from '../config/env';

export interface TrackedResources {
  vehicleIds: string[];
  engineIds: string[];
  manufacturerIds: string[];
  userIds: string[];
}

export interface CreatedDbUser {
  id: string;
  name: string;
  email: string;
}

let pool: Pool | null = null;

export function getTestDbPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: getDatabaseUrl(),
      max: 5,
    });
  }
  return pool;
}

export async function closeTestDbPool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export async function checkDbConnection(): Promise<void> {
  const db = getTestDbPool();
  await db.query('SELECT 1');
}

export async function createDbUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<CreatedDbUser> {
  const db = getTestDbPool();
  const normalizedEmail = input.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 10);

  const result = await db.query<CreatedDbUser>(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, name, email`,
    [input.name, normalizedEmail, passwordHash],
  );

  return result.rows[0];
}

export async function findVehicleByIdInDb(id: string): Promise<{ id: string } | null> {
  const db = getTestDbPool();
  const result = await db.query<{ id: string }>('SELECT id FROM vehicles WHERE id = $1 LIMIT 1', [
    id,
  ]);
  return result.rows[0] ?? null;
}

export async function deleteVehiclesByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = getTestDbPool();
  await db.query('DELETE FROM vehicles WHERE id = ANY($1::uuid[])', [ids]);
}

export async function deleteEnginesByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = getTestDbPool();
  await db.query('DELETE FROM engines WHERE id = ANY($1::uuid[])', [ids]);
}

export async function deleteManufacturersByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = getTestDbPool();
  await db.query('DELETE FROM manufacturers WHERE id = ANY($1::uuid[])', [ids]);
}

export async function deleteUsersByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = getTestDbPool();
  await db.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [ids]);
}

export async function cleanupTrackedResources(resources: TrackedResources): Promise<void> {
  // Delete in reverse foreign-key dependency order: vehicles -> engines -> manufacturers -> users
  await deleteVehiclesByIds([...new Set(resources.vehicleIds)]);
  await deleteEnginesByIds([...new Set(resources.engineIds)]);
  await deleteManufacturersByIds([...new Set(resources.manufacturerIds)]);
  await deleteUsersByIds([...new Set(resources.userIds)]);
}

export async function cleanupOrphanedTestRecords(prefix: string): Promise<void> {
  const db = getTestDbPool();
  const likePattern = `${prefix}%`;

  await db.query(
    `DELETE FROM vehicles
     WHERE model LIKE $1
        OR engine_id IN (SELECT id FROM engines WHERE code LIKE $1)
        OR manufacturer_id IN (SELECT id FROM manufacturers WHERE name LIKE $1)`,
    [likePattern],
  );

  await db.query(
    `DELETE FROM engines
     WHERE code LIKE $1
        OR manufacturer_id IN (SELECT id FROM manufacturers WHERE name LIKE $1)`,
    [likePattern],
  );

  await db.query('DELETE FROM manufacturers WHERE name LIKE $1', [likePattern]);
  await db.query("DELETE FROM users WHERE email LIKE 'pw-test-%@br-autos.test'");
}
