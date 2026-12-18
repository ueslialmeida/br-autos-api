import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { createEngineSchema } from '../modules/engines/dtos/create-engine.dto';
import { createManufacturerSchema } from '../modules/manufacturers/dtos/create-manufacturer.dto';
import { createVehicleSchema } from '../modules/vehicles/dtos/create-vehicle.dto';

// Reads seeds/data/*.json, validates everything with the API DTOs and writes seeds/seed.sql.
// Any problem aborts the generation, so seed.sql only ever contains valid data.

const DATA_DIR = './seeds/data';
const OUTPUT_FILE = './seeds/seed.sql';

// Never change this value: every seeded ID is derived from it.
const ID_NAMESPACE = 'b7a0c1de-5f0e-4a55-9c39-0d6f2b1e7a10';

// Accepted values, so the same thing is never written in two different ways.
const VOCABULARY: Record<string, string[]> = {
  fuelType: ['Flex', 'Gasolina', 'Etanol', 'Diesel'],
  synchronism: ['Correia dentada', 'Correia dentada banhada a óleo', 'Corrente', 'Engrenagens'],
  aspiration: ['Aspirado natural', 'Turbo', 'Compressor'],
  layout: ['Transversal dianteiro', 'Longitudinal dianteiro', 'Longitudinal traseiro'],
  category: ['Compacto', 'Médio', 'Grande', 'Esportivo'],
  bodyType: ['Hatch', 'Sedã', 'Perua', 'SUV', 'Minivan', 'Picape', 'Furgão', 'Cupê', 'Conversível'],
};

interface SeedManufacturer {
  key: string;
  name: string;
}

interface SeedRecord {
  manufacturer: string;
  sources?: string[];
  review?: string;
  [field: string]: unknown;
}

interface SeedFile {
  manufacturers?: SeedManufacturer[];
  engines?: (SeedRecord & { key: string })[];
  vehicles?: (SeedRecord & { model: string; engine: string })[];
}

type Row = Record<string, unknown>;

interface Schema {
  safeParse(
    data: unknown,
  ):
    | { success: true; data: Row }
    | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } };
}

const errors: string[] = [];
const reviews: string[] = [];

// Deterministic UUID (v5): the same key produces the same ID in every environment.
const uuidFrom = (name: string): string => {
  const hash = createHash('sha1')
    .update(Buffer.from(ID_NAMESPACE.replaceAll('-', ''), 'hex'))
    .update(name)
    .digest();

  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;

  return hash
    .toString('hex')
    .slice(0, 32)
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
};

const toColumn = (field: string) => field.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);

const toSql = (value: unknown): string => {
  if (value === undefined || value === null) return 'NULL';
  if (typeof value === 'number') return String(value);
  return `'${String(value).replaceAll("'", "''")}'`;
};

const toInsert = (table: string, fields: string[], rows: Row[]): string => {
  const columns = fields.map((field) => `"${toColumn(field)}"`).join(', ');
  const values = rows.map((row) => `  (${fields.map((field) => toSql(row[field])).join(', ')})`);

  return `INSERT INTO "${table}" (${columns}) VALUES\n${values.join(',\n')}\nON CONFLICT ("id") DO NOTHING;\n`;
};

const collect = (rows: Map<string, Row>, schema: Schema, key: string, data: Row) => {
  if (rows.has(key)) errors.push(`${key}: registro duplicado`);

  for (const [field, accepted] of Object.entries(VOCABULARY)) {
    if (field in data && !accepted.includes(String(data[field]))) {
      errors.push(
        `${key}: ${field} "${data[field]}" não é um valor aceito (${accepted.join(', ')})`,
      );
    }
  }

  const result = schema.safeParse(data);

  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push(`${key}: ${issue.path.map(String).join('.')} - ${issue.message}`);
    }
    return;
  }

  // Zod drops unknown fields silently, which would hide a typo in an optional one.
  for (const field of Object.keys(data)) {
    if (!(field in result.data)) errors.push(`${key}: campo desconhecido "${field}"`);
  }

  rows.set(key, { id: uuidFrom(key), ...result.data });
};

const files = readdirSync(DATA_DIR)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => JSON.parse(readFileSync(join(DATA_DIR, file), 'utf8')) as SeedFile);

const manufacturers = new Map<string, Row>();
const engines = new Map<string, Row>();
const vehicles = new Map<string, Row>();

const resolveId = (rows: Map<string, Row>, owner: string, key: string) => {
  const row = rows.get(key);
  if (!row) errors.push(`${owner}: referência inexistente "${key}"`);
  return row?.id;
};

const checkOrigin = (key: string, sources?: string[], review?: string) => {
  if (!sources?.length) errors.push(`${key}: informe ao menos uma fonte em "sources"`);
  if (review) reviews.push(`${key}: ${review}`);
};

for (const { key, name } of files.flatMap((file) => file.manufacturers ?? [])) {
  collect(manufacturers, createManufacturerSchema, `manufacturer:${key}`, { name });
}

for (const item of files.flatMap((file) => file.engines ?? [])) {
  const { key, manufacturer, sources, review, ...data } = item;
  const id = `engine:${key}`;

  checkOrigin(id, sources, review);
  collect(engines, createEngineSchema, id, {
    ...data,
    manufacturerId: resolveId(manufacturers, id, `manufacturer:${manufacturer}`),
  });
}

for (const item of files.flatMap((file) => file.vehicles ?? [])) {
  const { manufacturer, engine, sources, review, ...data } = item;
  // The same engine can have more than one calibration in a model, so power is part of the key.
  // The years are not, so fixing a period does not change the vehicle ID.
  const id = `vehicle:${[manufacturer, data.model, data.generation, data.bodyType, engine, data.power].join('|')}`;

  if (Number(data.manufacturingPeriodEnd) < Number(data.manufacturingPeriodStart)) {
    errors.push(`${id}: período termina antes de começar`);
  }

  checkOrigin(id, sources, review);
  collect(vehicles, createVehicleSchema, id, {
    ...data,
    manufacturerId: resolveId(manufacturers, id, `manufacturer:${manufacturer}`),
    engineId: resolveId(engines, id, `engine:${engine}`),
  });
}

if (errors.length > 0) {
  console.error(`❌ Seed não gerado. ${errors.length} problema(s):`);
  errors.forEach((error) => console.error(`  - ${error}`));
  process.exit(1);
}

const engineFields = ['id', ...Object.keys(createEngineSchema.shape)];
const vehicleFields = ['id', ...Object.keys(createVehicleSchema.shape)];

writeFileSync(
  OUTPUT_FILE,
  [
    '-- Arquivo gerado por "npm run db:seed:generate". Não edite à mão: altere seeds/data/*.json.\n',
    'BEGIN;\n',
    toInsert('manufacturers', ['id', 'name'], [...manufacturers.values()]),
    toInsert('engines', engineFields, [...engines.values()]),
    toInsert('vehicles', vehicleFields, [...vehicles.values()]),
    'COMMIT;\n',
  ].join('\n'),
);

console.log(
  `✅ ${OUTPUT_FILE}: ${manufacturers.size} fabricantes, ${engines.size} motores, ${vehicles.size} veículos.`,
);

if (reviews.length > 0) {
  console.log(`⚠️  ${reviews.length} registro(s) para revisar:`);
  reviews.forEach((review) => console.log(`  - ${review}`));
}
