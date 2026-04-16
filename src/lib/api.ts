import type { LandingHomeLayout, OverviewPayload, PublicProjectPayload } from '../types';

const API_ORIGIN = (import.meta.env.VITE_API_URL as string | undefined) || '';

function apiUrl(path: string): string {
  return API_ORIGIN ? `${API_ORIGIN.replace(/\/$/, '')}${path}` : path;
}

function parseError(text: string, res: Response): string {
  let msg = text;
  try {
    const j = JSON.parse(text) as { error?: string; hint?: string };
    const parts = [j.error, j.hint].filter(Boolean);
    if (parts.length) msg = parts.join('\n\n');
  } catch {
    /* use raw */
  }
  return msg || res.statusText;
}

export async function adminLogin(password: string): Promise<void> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ password }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(parseError(text, res));
}

export async function adminLogout(): Promise<void> {
  await fetch(apiUrl('/api/admin/logout'), {
    method: 'POST',
    credentials: 'include',
  });
}

export async function adminFetch(path: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body != null && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(apiUrl(`/api/admin${path}`), { ...init, headers, credentials: 'include' });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(parseError(text, res));
  }
  if (res.status === 204 || !text) return null;
  return JSON.parse(text) as unknown;
}

export async function uploadAdminImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(apiUrl('/api/admin/uploads/image'), {
    method: 'POST',
    credentials: 'include',
    body: fd,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(parseError(text, res));
  const data = JSON.parse(text) as { url?: string };
  if (!data.url) throw new Error('Upload ảnh thất bại');
  return apiUrl(data.url);
}

export async function uploadAdminFile(file: File): Promise<{ url: string; name: string }> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(apiUrl('/api/admin/uploads/file'), {
    method: 'POST',
    credentials: 'include',
    body: fd,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(parseError(text, res));
  const data = JSON.parse(text) as { url?: string; name?: string };
  if (!data.url) throw new Error('Upload file thất bại');
  return { url: apiUrl(data.url), name: data.name || file.name };
}

export async function submitPublicContact(body: Record<string, unknown>): Promise<void> {
  const res = await fetch(apiUrl('/api/public/contacts'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(j.error || 'Gửi thất bại');
  }
}

export async function fetchPublicFeaturedProperties(): Promise<unknown> {
  const res = await fetch(apiUrl('/api/public/properties?featured=true'));
  if (!res.ok) throw new Error('Không tải được danh sách dự án');
  return res.json() as Promise<unknown>;
}

export async function fetchPublicProperties(): Promise<unknown> {
  const res = await fetch(apiUrl('/api/public/properties'));
  if (!res.ok) throw new Error('Không tải được danh sách sản phẩm');
  return res.json() as Promise<unknown>;
}

export async function fetchPublicGeneralSettings(): Promise<Record<string, unknown>> {
  const res = await fetch(apiUrl('/api/public/settings/general'));
  if (!res.ok) throw new Error('Không tải được cài đặt');
  return (await res.json()) as Record<string, unknown>;
}

export async function fetchPublicOverview(): Promise<OverviewPayload> {
  const res = await fetch(apiUrl('/api/public/overview'));
  if (!res.ok) throw new Error('Không tải được tổng quan');
  return (await res.json()) as OverviewPayload;
}

export async function fetchPublicLandingHome(): Promise<LandingHomeLayout> {
  const res = await fetch(apiUrl('/api/public/landing-home'));
  if (!res.ok) throw new Error('Không tải được cấu hình trang chủ');
  return (await res.json()) as LandingHomeLayout;
}

export async function fetchPublicProjectPage(slug: string): Promise<PublicProjectPayload> {
  const res = await fetch(apiUrl(`/api/public/project/${encodeURIComponent(slug)}`));
  if (!res.ok) throw new Error('Không tải được trang dự án');
  return (await res.json()) as PublicProjectPayload;
}

export async function fetchPublicPage<T>(section: 'location' | 'legal' | 'payment'): Promise<T> {
  const res = await fetch(apiUrl(`/api/public/page/${section}`));
  if (!res.ok) throw new Error('Không tải được nội dung trang');
  return (await res.json()) as T;
}
