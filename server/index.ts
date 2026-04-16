import { config as loadEnv } from 'dotenv';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { createPool, ensureSchema, seedCmsDefaults, toFirestoreLikeTs } from './db';
import {
  defaultOverviewMeta,
  defaultLocationPage,
  defaultLegalPage,
  defaultPaymentPage,
  defaultLandingHome,
  buildDefaultProjectPageDisplay,
} from './content-defaults';

loadEnv();
loadEnv({ path: '.env.local', override: true });

const PORT = Number(process.env.PORT) || 3001;
const COOKIE_NAME = 'sun_admin';
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const pool = createPool();

type AsyncReqHandler = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => Promise<void>;

function asyncHandler(fn: AsyncReqHandler): express.RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function readCookie(req: express.Request, name: string): string | undefined {
  const h = req.headers.cookie;
  if (!h) return;
  for (const p of h.split(';')) {
    const idx = p.indexOf('=');
    if (idx === -1) continue;
    const k = p.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(p.slice(idx + 1).trim());
  }
}

function signSession(secret: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(secret: string, token: string | undefined): boolean {
  if (!token) return false;
  const i = token.lastIndexOf('.');
  if (i <= 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sb = Buffer.from(sig, 'utf8');
  const eb = Buffer.from(expected, 'utf8');
  if (sb.length !== eb.length) return false;
  try {
    if (!crypto.timingSafeEqual(sb, eb)) return false;
  } catch {
    return false;
  }
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp: number };
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

function sessionSecret(): string | undefined {
  const s = process.env.ADMIN_SESSION_SECRET?.trim();
  return s && s.length >= 16 ? s : undefined;
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const secret = sessionSecret();
  if (!secret) {
    res.status(503).json({ error: 'ADMIN_SESSION_SECRET chưa cấu hình (tối thiểu 16 ký tự)' });
    return;
  }
  const token = readCookie(req, COOKIE_NAME);
  if (!verifySession(secret, token)) {
    res.status(401).json({ error: 'Chưa đăng nhập hoặc phiên hết hạn' });
    return;
  }
  next();
}

function rowToProperty(row: { id: string; data: Record<string, unknown>; updated_at: Date }) {
  const rawImages = row.data.images;
  const images = Array.isArray(rawImages)
    ? rawImages.map((x) => String(x || '').trim()).filter(Boolean)
    : typeof rawImages === 'string'
      ? rawImages
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      : [];

  return {
    id: row.id,
    ...row.data,
    images,
    updatedAt: toFirestoreLikeTs(new Date(row.updated_at)),
  };
}

function rowToContact(row: {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  property_id: string;
  created_at: Date;
}) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    message: row.message,
    propertyId: row.property_id,
    createdAt: toFirestoreLikeTs(new Date(row.created_at)),
  };
}

const PAGE_SECTIONS = ['location', 'legal', 'payment'] as const;
type PageSection = (typeof PAGE_SECTIONS)[number];

const PAGE_SETTING_ID: Record<PageSection, string> = {
  location: 'location_page',
  legal: 'legal_page',
  payment: 'payment_page',
};

function defaultPagePayload(section: PageSection): Record<string, unknown> {
  if (section === 'location') return { ...defaultLocationPage };
  if (section === 'legal') return { ...defaultLegalPage };
  return { ...defaultPaymentPage };
}

function normalizeOverviewContentType(value: unknown): 'project_article' | 'real_estate_products' {
  return value === 'real_estate_products' ? 'real_estate_products' : 'project_article';
}

function projectPageSettingId(slug: string): string | null {
  const s = slug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(s)) return null;
  return `project_page_${s}`;
}

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

function mergeDeepRecord(base: Record<string, unknown>, patch: unknown): Record<string, unknown> {
  if (!isPlainObject(patch)) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    const prev = out[k];
    if (Array.isArray(v)) {
      out[k] = v;
    } else if (isPlainObject(v) && isPlainObject(prev)) {
      out[k] = mergeDeepRecord(prev as Record<string, unknown>, v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function rowToOverviewCategory(row: {
  id: string;
  slug: string;
  name: string;
  count_label: string;
  description: string;
  image_url: string;
  icon_key: string;
  sort_order: number;
  content_type: string;
  detail_body: string;
  updated_at: Date;
}) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    countLabel: row.count_label,
    description: row.description,
    imageUrl: row.image_url,
    iconKey: row.icon_key,
    sortOrder: row.sort_order,
    contentType: normalizeOverviewContentType(row.content_type),
    detailBody: row.detail_body,
    updatedAt: toFirestoreLikeTs(new Date(row.updated_at)),
  };
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '512kb' }));
app.use('/api/uploads', express.static(UPLOAD_DIR));

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeExt = ext.length <= 8 ? ext : '.jpg';
      const id = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      cb(null, `${id}${safeExt}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
});

const fileUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
      const safeExt = ext.length <= 12 ? ext : '.bin';
      const id = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      cb(null, `${id}${safeExt}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
});

app.post('/api/admin/login', (req, res) => {
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!password) {
    res.status(503).json({ error: 'ADMIN_PASSWORD chưa đặt trong .env' });
    return;
  }
  const secret = sessionSecret();
  if (!secret) {
    res.status(503).json({ error: 'ADMIN_SESSION_SECRET chưa cấu hình (tối thiểu 16 ký tự)' });
    return;
  }
  const body = req.body as { password?: string };
  const got = typeof body.password === 'string' ? body.password : '';
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(got, 'utf8');
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) {
    res.status(401).json({ error: 'Mật khẩu không đúng' });
    return;
  }
  const token = signSession(secret);
  const maxAge = 7 * 24 * 60 * 60;
  const secure = process.env.NODE_ENV === 'production';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`
  );
  res.json({ ok: true });
});

app.post('/api/admin/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`);
  res.json({ ok: true });
});

app.get(
  '/api/public/properties',
  asyncHandler(async (req, res) => {
    const featuredOnly = req.query.featured === 'true' || req.query.featured === '1';
    const r = await pool.query(
      featuredOnly
        ? `SELECT id, data, updated_at FROM properties
           WHERE COALESCE((data->>'featured')::boolean, false) = true
           ORDER BY updated_at DESC`
        : `SELECT id, data, updated_at FROM properties ORDER BY updated_at DESC`
    );
    res.json(r.rows.map((row) => rowToProperty(row as never)));
  })
);

app.get(
  '/api/public/settings/general',
  asyncHandler(async (_req, res) => {
    const r = await pool.query(`SELECT data FROM site_settings WHERE id = 'general'`);
    if (r.rowCount === 0) {
      res.json({});
      return;
    }
    res.json(r.rows[0].data as Record<string, unknown>);
  })
);

app.get(
  '/api/public/landing-home',
  asyncHandler(async (_req, res) => {
    const r = await pool.query(`SELECT data FROM site_settings WHERE id = 'landing_home'`);
    const data = r.rowCount ? (r.rows[0].data as Record<string, unknown>) : defaultLandingHome;
    res.json(data);
  })
);

app.get(
  '/api/public/project/:slug',
  asyncHandler(async (req, res) => {
    const pid = projectPageSettingId(req.params.slug);
    if (!pid) {
      res.status(400).json({ error: 'Slug không hợp lệ' });
      return;
    }
    const catR = await pool.query(
      `SELECT id, slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body, updated_at
       FROM overview_categories WHERE lower(slug) = lower($1)`,
      [req.params.slug.trim()]
    );
    if (catR.rowCount === 0) {
      res.status(404).json({ error: 'Không tìm thấy danh mục' });
      return;
    }
    const category = rowToOverviewCategory(catR.rows[0] as never);
    const defaults = buildDefaultProjectPageDisplay(category.name) as Record<string, unknown>;
    const pageR = await pool.query(`SELECT data FROM site_settings WHERE id = $1`, [pid]);
    const stored = pageR.rowCount ? (pageR.rows[0].data as Record<string, unknown>) : {};
    const page = mergeDeepRecord(defaults, stored);
    res.json({ category, page });
  })
);

app.get(
  '/api/public/overview',
  asyncHandler(async (_req, res) => {
    const metaR = await pool.query(`SELECT data FROM site_settings WHERE id = 'overview_meta'`);
    const meta = metaR.rowCount ? (metaR.rows[0].data as Record<string, unknown>) : defaultOverviewMeta;
    const cats = await pool.query(
      `SELECT id, slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body, updated_at
       FROM overview_categories ORDER BY sort_order ASC, name ASC`
    );
    res.json({
      meta,
      categories: cats.rows.map((row) => rowToOverviewCategory(row as never)),
    });
  })
);

app.get(
  '/api/public/page/:section',
  asyncHandler(async (req, res) => {
    const section = req.params.section as string;
    if (!PAGE_SECTIONS.includes(section as PageSection)) {
      res.status(404).json({ error: 'Unknown section' });
      return;
    }
    const key = PAGE_SETTING_ID[section as PageSection];
    const r = await pool.query(`SELECT data FROM site_settings WHERE id = $1`, [key]);
    const data = r.rowCount ? (r.rows[0].data as Record<string, unknown>) : defaultPagePayload(section as PageSection);
    res.json(data);
  })
);

const adminRouter = express.Router();
adminRouter.use(requireAdmin);

adminRouter.get('/me', (_req, res) => {
  res.json({ ok: true });
});

adminRouter.post('/uploads/image', imageUpload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Thiếu file ảnh' });
    return;
  }
  if (!file.mimetype.startsWith('image/')) {
    fs.unlink(file.path, () => {});
    res.status(400).json({ error: 'Chỉ hỗ trợ upload ảnh' });
    return;
  }
  res.json({ url: `/api/uploads/${file.filename}` });
});

adminRouter.post('/uploads/file', fileUpload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Thiếu file' });
    return;
  }
  res.json({ url: `/api/uploads/${file.filename}`, name: file.originalname || file.filename });
});

adminRouter.get(
  '/properties',
  asyncHandler(async (_req, res) => {
    const r = await pool.query(`SELECT id, data, updated_at FROM properties ORDER BY updated_at DESC`);
    res.json(r.rows.map((row) => rowToProperty(row as never)));
  })
);

adminRouter.post(
  '/properties',
  asyncHandler(async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const { id: _id, updatedAt: _u, ...rest } = body;
    const { rows } = await pool.query(
      `INSERT INTO properties (data) VALUES ($1::jsonb) RETURNING id, data, updated_at`,
      [JSON.stringify(rest)]
    );
    res.status(201).json(rowToProperty(rows[0] as never));
  })
);

adminRouter.patch(
  '/properties/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const body = req.body as Record<string, unknown>;
    const { id: _id, updatedAt: _u, ...rest } = body;
    const cur = await pool.query(`SELECT data FROM properties WHERE id = $1::uuid`, [id]);
    if (cur.rowCount === 0) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    const prev = cur.rows[0].data as Record<string, unknown>;
    const merged = { ...prev, ...rest };
    const { rows } = await pool.query(
      `UPDATE properties SET data = $1::jsonb, updated_at = now() WHERE id = $2::uuid RETURNING id, data, updated_at`,
      [JSON.stringify(merged), id]
    );
    res.json(rowToProperty(rows[0] as never));
  })
);

adminRouter.delete(
  '/properties/:id',
  asyncHandler(async (req, res) => {
    const r = await pool.query(`DELETE FROM properties WHERE id = $1::uuid`, [req.params.id]);
    if (r.rowCount === 0) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.status(204).send();
  })
);

adminRouter.get(
  '/settings/general',
  asyncHandler(async (_req, res) => {
    const r = await pool.query(`SELECT data FROM site_settings WHERE id = 'general'`);
    if (r.rowCount === 0) {
      res.json({});
      return;
    }
    res.json(r.rows[0].data as Record<string, unknown>);
  })
);

adminRouter.put(
  '/settings/general',
  asyncHandler(async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const cur = await pool.query(`SELECT data FROM site_settings WHERE id = 'general'`);
    const prev = cur.rowCount ? (cur.rows[0].data as Record<string, unknown>) : {};
    const merged = { ...prev, ...body };
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ('general', $1::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [JSON.stringify(merged)]
    );
    res.json(merged);
  })
);

adminRouter.get(
  '/contacts',
  asyncHandler(async (_req, res) => {
    const r = await pool.query(
      `SELECT id, name, phone, email, message, property_id, created_at FROM contacts ORDER BY created_at DESC`
    );
    res.json(r.rows.map((row) => rowToContact(row as never)));
  })
);

adminRouter.delete(
  '/contacts/:id',
  asyncHandler(async (req, res) => {
    const r = await pool.query(`DELETE FROM contacts WHERE id = $1::uuid`, [req.params.id]);
    if (r.rowCount === 0) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.status(204).send();
  })
);

adminRouter.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const metaR = await pool.query(`SELECT data FROM site_settings WHERE id = 'overview_meta'`);
    const meta = metaR.rowCount ? (metaR.rows[0].data as Record<string, unknown>) : defaultOverviewMeta;
    const cats = await pool.query(
      `SELECT id, slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body, updated_at
       FROM overview_categories ORDER BY sort_order ASC, name ASC`
    );
    res.json({
      meta,
      categories: cats.rows.map((row) => rowToOverviewCategory(row as never)),
    });
  })
);

adminRouter.get(
  '/landing-home',
  asyncHandler(async (_req, res) => {
    const r = await pool.query(`SELECT data FROM site_settings WHERE id = 'landing_home'`);
    res.json(r.rowCount ? r.rows[0].data : defaultLandingHome);
  })
);

adminRouter.put(
  '/landing-home',
  asyncHandler(async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const cur = await pool.query(`SELECT data FROM site_settings WHERE id = 'landing_home'`);
    const prev = cur.rowCount ? (cur.rows[0].data as Record<string, unknown>) : { ...defaultLandingHome };
    const merged = { ...prev, ...body };
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ('landing_home', $1::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [JSON.stringify(merged)]
    );
    res.json(merged);
  })
);

adminRouter.get(
  '/project-page/:slug',
  asyncHandler(async (req, res) => {
    const pid = projectPageSettingId(req.params.slug);
    if (!pid) {
      res.status(400).json({ error: 'Slug không hợp lệ' });
      return;
    }
    const catR = await pool.query(`SELECT name FROM overview_categories WHERE lower(slug) = lower($1)`, [
      req.params.slug.trim(),
    ]);
    if (catR.rowCount === 0) {
      res.status(404).json({ error: 'Không tìm thấy danh mục' });
      return;
    }
    const name = String((catR.rows[0] as { name: string }).name);
    const defaults = buildDefaultProjectPageDisplay(name) as Record<string, unknown>;
    const pageR = await pool.query(`SELECT data FROM site_settings WHERE id = $1`, [pid]);
    const stored = pageR.rowCount ? (pageR.rows[0].data as Record<string, unknown>) : {};
    res.json(mergeDeepRecord(defaults, stored));
  })
);

adminRouter.put(
  '/project-page/:slug',
  asyncHandler(async (req, res) => {
    const pid = projectPageSettingId(req.params.slug);
    if (!pid) {
      res.status(400).json({ error: 'Slug không hợp lệ' });
      return;
    }
    const catR = await pool.query(`SELECT 1 FROM overview_categories WHERE lower(slug) = lower($1)`, [req.params.slug.trim()]);
    if (catR.rowCount === 0) {
      res.status(404).json({ error: 'Không tìm thấy danh mục' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ($1, $2::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [pid, JSON.stringify(body)]
    );
    res.json(body);
  })
);

adminRouter.put(
  '/overview/meta',
  asyncHandler(async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const cur = await pool.query(`SELECT data FROM site_settings WHERE id = 'overview_meta'`);
    const prev = cur.rowCount ? (cur.rows[0].data as Record<string, unknown>) : { ...defaultOverviewMeta };
    const merged = { ...prev, ...body };
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ('overview_meta', $1::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [JSON.stringify(merged)]
    );
    res.json(merged);
  })
);

adminRouter.post(
  '/overview-categories',
  asyncHandler(async (req, res) => {
    const b = req.body as Record<string, unknown>;
    const slug = typeof b.slug === 'string' ? b.slug.trim() : '';
    const name = typeof b.name === 'string' ? b.name.trim() : '';
    if (!slug || !name) {
      res.status(400).json({ error: 'slug và name là bắt buộc' });
      return;
    }
    const { rows } = await pool.query(
      `INSERT INTO overview_categories (slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body, updated_at`,
      [
        slug,
        name,
        typeof b.countLabel === 'string' ? b.countLabel : '',
        typeof b.description === 'string' ? b.description : '',
        typeof b.imageUrl === 'string' ? b.imageUrl : '',
        typeof b.iconKey === 'string' ? b.iconKey : 'building2',
        typeof b.sortOrder === 'number' ? b.sortOrder : 0,
        normalizeOverviewContentType(b.contentType),
        typeof b.detailBody === 'string' ? b.detailBody : '',
      ]
    );
    const created = rows[0] as never as { slug: string; name: string };
    const ppId = projectPageSettingId(created.slug);
    if (ppId) {
      const pageData = buildDefaultProjectPageDisplay(created.name);
      await pool.query(
        `INSERT INTO site_settings (id, data) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING`,
        [ppId, JSON.stringify(pageData)]
      );
    }
    res.status(201).json(rowToOverviewCategory(rows[0] as never));
  })
);

adminRouter.patch(
  '/overview-categories/:id',
  asyncHandler(async (req, res) => {
    const cur = await pool.query(
      `SELECT slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body
       FROM overview_categories WHERE id = $1::uuid`,
      [req.params.id]
    );
    if (cur.rowCount === 0) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    const row = cur.rows[0] as never as {
      slug: string;
      name: string;
      count_label: string;
      description: string;
      image_url: string;
      icon_key: string;
      sort_order: number;
      content_type: string;
      detail_body: string;
    };
    const b = req.body as Record<string, unknown>;
    const slug = typeof b.slug === 'string' ? b.slug.trim() : row.slug;
    const name = typeof b.name === 'string' ? b.name.trim() : row.name;
    const count_label = typeof b.countLabel === 'string' ? b.countLabel : row.count_label;
    const description = typeof b.description === 'string' ? b.description : row.description;
    const image_url = typeof b.imageUrl === 'string' ? b.imageUrl : row.image_url;
    const icon_key = typeof b.iconKey === 'string' ? b.iconKey : row.icon_key;
    const sort_order = typeof b.sortOrder === 'number' ? b.sortOrder : row.sort_order;
    const content_type = normalizeOverviewContentType(
      typeof b.contentType === 'string' ? b.contentType : row.content_type
    );
    const detail_body = typeof b.detailBody === 'string' ? b.detailBody : row.detail_body;
    const { rows } = await pool.query(
      `UPDATE overview_categories
       SET slug = $1, name = $2, count_label = $3, description = $4, image_url = $5, icon_key = $6, sort_order = $7, content_type = $8, detail_body = $9, updated_at = now()
       WHERE id = $10::uuid
       RETURNING id, slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body, updated_at`,
      [slug, name, count_label, description, image_url, icon_key, sort_order, content_type, detail_body, req.params.id]
    );
    res.json(rowToOverviewCategory(rows[0] as never));
  })
);

adminRouter.delete(
  '/overview-categories/:id',
  asyncHandler(async (req, res) => {
    const r = await pool.query(`DELETE FROM overview_categories WHERE id = $1::uuid`, [req.params.id]);
    if (r.rowCount === 0) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.status(204).send();
  })
);

adminRouter.get(
  '/page/:section',
  asyncHandler(async (req, res) => {
    const section = req.params.section as string;
    if (!PAGE_SECTIONS.includes(section as PageSection)) {
      res.status(404).json({ error: 'Unknown section' });
      return;
    }
    const key = PAGE_SETTING_ID[section as PageSection];
    const r = await pool.query(`SELECT data FROM site_settings WHERE id = $1`, [key]);
    const data = r.rowCount ? (r.rows[0].data as Record<string, unknown>) : defaultPagePayload(section as PageSection);
    res.json(data);
  })
);

adminRouter.put(
  '/page/:section',
  asyncHandler(async (req, res) => {
    const section = req.params.section as string;
    if (!PAGE_SECTIONS.includes(section as PageSection)) {
      res.status(404).json({ error: 'Unknown section' });
      return;
    }
    const key = PAGE_SETTING_ID[section as PageSection];
    const body = (req.body || {}) as Record<string, unknown>;
    await pool.query(
      `INSERT INTO site_settings (id, data) VALUES ($1, $2::jsonb)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
      [key, JSON.stringify(body)]
    );
    res.json(body);
  })
);

app.use('/api/admin', adminRouter);

app.post(
  '/api/public/contacts',
  asyncHandler(async (req, res) => {
    const { name, phone, email, message, propertyId } = req.body as Record<string, unknown>;
    if (typeof name !== 'string' || name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Tên không hợp lệ' });
      return;
    }
    if (typeof phone !== 'string' || phone.length < 8 || phone.length > 20) {
      res.status(400).json({ error: 'Số điện thoại không hợp lệ' });
      return;
    }
    if (email != null && email !== '' && typeof email !== 'string') {
      res.status(400).json({ error: 'Email không hợp lệ' });
      return;
    }
    if (message != null && typeof message !== 'string') {
      res.status(400).json({ error: 'Nội dung không hợp lệ' });
      return;
    }
    const msg = typeof message === 'string' ? message.slice(0, 1000) : '';
    await pool.query(
      `INSERT INTO contacts (name, phone, email, message, property_id) VALUES ($1, $2, $3, $4, $5)`,
      [name, phone, typeof email === 'string' ? email : '', msg, typeof propertyId === 'string' ? propertyId : '']
    );
    res.json({ ok: true });
  })
);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[API]', err);
  const message = err instanceof Error ? err.message : 'Lỗi máy chủ';
  const dbIssue = /DATABASE_URL|ECONNREFUSED|password authentication|relation .* does not exist/i.test(message);
  res.status(dbIssue ? 503 : 500).json({
    error: message,
    hint: dbIssue ? 'Kiểm tra PostgreSQL đang chạy và DATABASE_URL trong .env.' : undefined,
  });
});

async function main() {
  await ensureSchema(pool);
  await seedCmsDefaults(pool);
  const httpServer = app.listen(PORT, '127.0.0.1', () => {
    console.log(`API server http://127.0.0.1:${PORT} (PostgreSQL CMS)`);
  });

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `\n[API] Port ${PORT} đang bị dùng (EADDRINUSE).\n` +
          `  → Tắt process cũ hoặc đổi PORT trong .env.\n`
      );
      process.exit(1);
    }
    throw err;
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
