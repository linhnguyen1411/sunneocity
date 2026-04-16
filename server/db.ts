import pg from 'pg';
import {
  defaultOverviewMeta,
  defaultOverviewCategories,
  defaultLocationPage,
  defaultLegalPage,
  defaultPaymentPage,
  defaultLandingHome,
  buildDefaultProjectPageDisplay,
} from './content-defaults';

export function createPool(): pg.Pool {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error('Thiếu DATABASE_URL trong .env (PostgreSQL, ví dụ postgresql://user:pass@localhost:5432/sun_tower)');
  }
  return new pg.Pool({ connectionString: url });
}

export async function ensureSchema(pool: pg.Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS properties (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      data JSONB NOT NULL DEFAULT '{}',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS contacts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      property_id TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL DEFAULT '{}'
    );
    CREATE TABLE IF NOT EXISTS overview_categories (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      count_label TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      icon_key TEXT NOT NULL DEFAULT 'building2',
      sort_order INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(`
    ALTER TABLE overview_categories
    ADD COLUMN IF NOT EXISTS content_type TEXT NOT NULL DEFAULT 'project_article',
    ADD COLUMN IF NOT EXISTS detail_body TEXT NOT NULL DEFAULT '';
  `);
}

export async function seedCmsDefaults(pool: pg.Pool): Promise<void> {
  for (const row of defaultOverviewCategories) {
    await pool.query(
      `INSERT INTO overview_categories (slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (slug) DO NOTHING`,
      [
        row.slug,
        row.name,
        row.count_label,
        row.description,
        row.image_url,
        row.icon_key,
        row.sort_order,
        row.content_type,
        row.detail_body,
      ]
    );
  }

  const seeds: { id: string; data: Record<string, unknown> }[] = [
    { id: 'overview_meta', data: defaultOverviewMeta },
    { id: 'location_page', data: defaultLocationPage },
    { id: 'legal_page', data: defaultLegalPage },
    { id: 'payment_page', data: defaultPaymentPage },
    { id: 'landing_home', data: defaultLandingHome },
  ];
  for (const { id, data } of seeds) {
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING`,
      [id, JSON.stringify(data)]
    );
  }

  for (const row of defaultOverviewCategories) {
    const pid = `project_page_${row.slug}`;
    const pageData = buildDefaultProjectPageDisplay(row.name);
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING`,
      [pid, JSON.stringify(pageData)]
    );
  }
}

export function toFirestoreLikeTs(date: Date): { seconds: number; nanoseconds: number } {
  const ms = date.getTime();
  return { seconds: Math.floor(ms / 1000), nanoseconds: (ms % 1000) * 1_000_000 };
}
