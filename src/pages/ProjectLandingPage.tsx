import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSeoMeta, DEFAULT_KEYWORDS, BASE_URL } from '../lib/seo';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Location from '../components/Location';
import Legal from '../components/Legal';
import PaymentSchedule from '../components/PaymentSchedule';
import LoanCalculator from '../components/LoanCalculator';
import ContactForm from '../components/ContactForm';
import Footer from '../components/Footer';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Map, MapPin, Building2, Info, FileText, Calendar, DollarSign } from 'lucide-react';
import { fetchPublicGeneralSettings, fetchPublicProjectPage, fetchPublicProperties } from '../lib/api';
import { filterPropertiesForCategory, inferTypesFromCategory } from '../lib/project-filters';
import type {
  OverviewCategory,
  ProjectPageDisplay,
  ProjectPageSectionKey,
  Property,
  SiteSettings,
} from '../types';
import { getCmsIcon } from '../lib/cms-icons';
import RichContent from '../components/RichContent';
import VirtualTourSection from '../components/VirtualTourSection';

const DEFAULT_SECTION_ORDER: ProjectPageSectionKey[] = [
  'overview',
  'tour360',
  'location',
  'legal',
  'payment',
  'calculator',
  'contact',
  'products',
];

const SECTION_NAV_LABEL: Record<ProjectPageSectionKey, string> = {
  overview: 'Tổng quan',
  tour360: '360°',
  location: 'Vị trí',
  legal: 'Pháp lý',
  payment: 'Thanh toán',
  calculator: 'Tính lãi vay',
  contact: 'Liên hệ',
  products: 'Sản phẩm',
};

const SECTION_ANCHOR: Record<ProjectPageSectionKey, string> = {
  overview: '#overview',
  tour360: '#tour-360',
  location: '#location',
  legal: '#legal',
  payment: '#payment',
  calculator: '#calculator',
  contact: '#contact',
  products: '#products',
};

function sectionOn(page: ProjectPageDisplay | null, key: ProjectPageSectionKey): boolean {
  if (!page?.sectionVisibility) return true;
  return page.sectionVisibility[key] !== false;
}

function normalizeSectionOrder(order?: ProjectPageSectionKey[]): ProjectPageSectionKey[] {
  const clean = Array.isArray(order) ? order.filter((k): k is ProjectPageSectionKey => DEFAULT_SECTION_ORDER.includes(k)) : [];
  const seen = new Set<ProjectPageSectionKey>();
  const result: ProjectPageSectionKey[] = [];
  for (const key of clean) {
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(key);
  }
  for (const key of DEFAULT_SECTION_ORDER) {
    if (seen.has(key)) continue;
    result.push(key);
  }
  return result;
}

function normalizeSettings(raw: Record<string, unknown>): SiteSettings {
  const showHeroPrimaryButton =
    typeof raw.showHeroPrimaryButton === 'boolean' ? raw.showHeroPrimaryButton : true;
  const showHeroConsultButton =
    typeof raw.showHeroConsultButton === 'boolean' ? raw.showHeroConsultButton : true;
  return {
    heroTitle: String(raw.heroTitle ?? ''),
    heroSubtitle: String(raw.heroSubtitle ?? ''),
    heroImageUrl: String(raw.heroImageUrl ?? '').trim() || undefined,
    showHeroPrimaryButton,
    showHeroConsultButton,
    tour360Url: String(raw.tour360Url ?? '').trim() || undefined,
    tour360Title: String(raw.tour360Title ?? '').trim() || undefined,
    aboutUs: String(raw.aboutUs ?? ''),
    contactPhone: String(raw.contactPhone ?? ''),
    contactEmail: String(raw.contactEmail ?? ''),
    address: String(raw.address ?? ''),
    zaloUrl: String(raw.zaloUrl ?? '').trim() || undefined,
  };
}

function productTypeLabel(type: Property['type']): string {
  if (type === 'apartment') return 'Chung cư';
  if (type === 'land') return 'Đất';
  if (type === 'house') return 'Nhà phố';
  if (type === 'shophouse') return 'Đất phố/Shophouse';
  if (type === 'warehouse') return 'Kho xưởng';
  return 'BĐS';
}

function legalTypeLabel(value?: string, fallbackInfo?: string): string {
  const raw = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/-/g, '_')
    .replace(/[^a-z0-9_]/g, '');
  if (raw === 'so_do' || raw === 'sodo') return 'Sổ đỏ';
  if (raw === 'so_hong' || raw === 'sohong') return 'Sổ hồng';
  if (raw === 'du_an' || raw === 'duan') return 'Pháp lý dự án';
  if (raw === 'giay_to_tay' || raw === 'giaytotay') return 'Giấy tờ tay';
  if (raw === 'khac') return 'Khác';
  const info = String(fallbackInfo || '').trim();
  return info || 'Đang cập nhật';
}

function normalizeImageList(images: unknown, seed: string): string[] {
  const list = Array.isArray(images)
    ? images.map((x) => String(x || '').trim()).filter(Boolean)
    : typeof images === 'string'
      ? images
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
      : [];
  if (list.length > 0) return list;
  return [`https://picsum.photos/seed/${seed}/1200/800`];
}

function youtubeEmbedUrl(raw?: string): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return u.href;
      const id = u.searchParams.get('v')?.trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

function googleMapUrls(raw?: string, fallbackQuery?: string): { embedUrl?: string; openUrl: string } | null {
  const srcMatch = String(raw || '').match(/src=["']([^"']+)["']/i);
  const base = srcMatch?.[1] || String(raw || '').trim();
  const fallback = String(fallbackQuery || '').trim();
  if (!base && !fallback) return null;

  if (!base) {
    const openUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallback)}`;
    return { openUrl, embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(fallback)}&output=embed` };
  }

  let openUrl = base;
  if (!/^https?:\/\//i.test(openUrl)) {
    if (openUrl.includes('google.com/maps/embed')) {
      openUrl = `https://${openUrl.replace(/^\/+/, '')}`;
    } else {
      openUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(openUrl)}`;
    }
  }

  try {
    const u = new URL(openUrl);
    const host = u.hostname.toLowerCase();
    const isGoogleMapHost = host.includes('google.') || host.includes('maps.app.goo.gl');

    if (isGoogleMapHost && u.pathname.includes('/maps/embed')) {
      return { openUrl, embedUrl: u.href };
    }
    if (u.searchParams.get('output') === 'embed') {
      return { openUrl, embedUrl: u.href };
    }

    const q = u.searchParams.get('q') || u.searchParams.get('query');
    if (q) return { openUrl, embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed` };

    const atMatch = u.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (atMatch) {
      const latLng = `${atMatch[1]},${atMatch[2]}`;
      return { openUrl, embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(latLng)}&output=embed` };
    }

    if (fallback) {
      return { openUrl, embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(fallback)}&output=embed` };
    }

    if (isGoogleMapHost) return { openUrl };
  } catch {
    if (fallback) {
      return {
        openUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallback)}`,
        embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(fallback)}&output=embed`,
      };
    }
    return { openUrl };
  }

  return {
    openUrl,
    embedUrl: fallback ? `https://www.google.com/maps?q=${encodeURIComponent(fallback)}&output=embed` : undefined,
  };
}

export default function ProjectLandingPage() {
  const { slug = '' } = useParams();
  const [category, setCategory] = useState<OverviewCategory | null>(null);
  const [page, setPage] = useState<ProjectPageDisplay | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [proj, allProps, gen] = await Promise.all([
          fetchPublicProjectPage(slug),
          fetchPublicProperties() as Promise<Property[]>,
          fetchPublicGeneralSettings(),
        ]);
        if (cancelled) return;
        if (gen && typeof gen === 'object') setSettings(normalizeSettings(gen));
        setCategory(proj.category);
        const p = proj.page as ProjectPageDisplay;
        const vis = { ...(p.sectionVisibility || {}) } as Record<string, boolean>;
        for (const k of DEFAULT_SECTION_ORDER) {
          if (vis[k] === undefined) vis[k] = true;
        }
        setPage({
          ...p,
          sectionVisibility: vis as ProjectPageDisplay['sectionVisibility'],
          sectionOrder: normalizeSectionOrder(p.sectionOrder),
        });
        setProperties(Array.isArray(allProps) ? allProps : []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Không tải được trang');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const navAnchors = useMemo(() => {
    if (!page) return [];
    const order = normalizeSectionOrder(page.sectionOrder);
    const list: { name: string; href: string }[] = [];
    for (const key of order) {
      if (!sectionOn(page, key)) continue;
      if (key === 'tour360' && !page.tour360Url?.trim()) continue;
      if (key === 'products' && category?.contentType !== 'real_estate_products') continue;
      list.push({ name: SECTION_NAV_LABEL[key], href: SECTION_ANCHOR[key] });
    }
    return list;
  }, [page, category?.contentType]);

  const filteredProducts = useMemo(() => {
    if (!category || !page) return [];
    const types = inferTypesFromCategory(category);
    return filterPropertiesForCategory(properties, category, types);
  }, [category, properties, page]);

  useSeoMeta({
    title: category
      ? `${category.name} – Fours Tower | Nam Đà Nẵng`
      : 'Dự Án – Fours Tower | Nam Đà Nẵng',
    description: category
      ? `${category.description?.trim() || category.countLabel?.trim() || category.name} – Dự án tại Nam Đà Nẵng do Sun Property phát triển. ${page?.heroSubtitle?.trim() || ''}`.trim()
      : `Chi tiết dự án Fours Tower – Tháp Bốn Mùa tại Nam Đà Nẵng do Sun Property phát triển.`,
    keywords: category
      ? `${category.name}, Fours Tower, ${DEFAULT_KEYWORDS}`
      : DEFAULT_KEYWORDS,
    ogImage: (page?.heroImageUrl?.trim() || category?.imageUrl?.trim()) || undefined,
    canonical: category ? `${BASE_URL}/du-an/${encodeURIComponent(slug)}` : undefined,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 bg-white">
        Đang tải trang dự án…
      </div>
    );
  }

  if (error || !category || !page) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-white p-6">
        <p className="text-red-600">{error || 'Không tìm thấy dự án'}</p>
        <Link to="/" className="text-sky-600 underline">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const Icon = getCmsIcon(category.iconKey);
  const articleHtml = category.detailBody || category.description || '';
  const heroTitle = page.heroTitle?.trim() || category.name;
  const heroSubtitle = page.heroSubtitle?.trim() || '';
  const heroImg = page.heroImageUrl?.trim() || category.imageUrl;
  const heroSize = category.contentType === 'real_estate_products' ? 'compact' : 'full';
  const showHeroPrimaryButton = page.showHeroPrimaryButton ?? (settings?.showHeroPrimaryButton !== false);
  const showHeroConsultButton = page.showHeroConsultButton ?? (settings?.showHeroConsultButton !== false);

  const customSorted = [...(page.customSections || [])]
    .filter((c) => c.enabled)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const orderedSections = normalizeSectionOrder(page.sectionOrder);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-sky-50/30 to-white font-sans text-slate-800">
      <Navbar mode="project" sectionAnchors={navAnchors} zaloUrl={settings?.zaloUrl} />
      <main>
        <Hero
          settings={settings}
          titleOverride={heroTitle}
          subtitleOverride={heroSubtitle}
          imageUrlOverride={heroImg}
          primaryCtaHref="#overview"
          primaryCtaLabel="Khám phá"
          size={heroSize}
          showPrimaryButton={showHeroPrimaryButton}
          showConsultButton={showHeroConsultButton}
        />

        {orderedSections.map((key) => {
          if (!sectionOn(page, key)) return null;

          if (key === 'overview') {
            return (
              <section
                key={key}
                id="overview"
                className="py-20 bg-gradient-to-b from-sky-50/40 to-white border-b border-sky-100/80"
              >
                <div className="max-w-4xl mx-auto px-6">
                  <div className="flex items-center gap-3 text-sky-600 font-semibold text-sm uppercase tracking-wide mb-4">
                    <Icon className="w-6 h-6" /> Tổng quan
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">{category.name}</h2>
                  <p className="text-slate-500 mb-8">{category.countLabel}</p>
                  {category.contentType === 'project_article' ? (
                    articleHtml.trim() ? (
                      <RichContent html={articleHtml} className="text-slate-700 leading-relaxed" />
                    ) : (
                      <p className="text-slate-500">
                        Chưa có nội dung bài viết. Cập nhật trong CMS → Tổng quan → danh mục này.
                      </p>
                    )
                  ) : (
                    <div className="space-y-4 text-slate-600">
                      <p>{category.description}</p>
                      <p>
                        <a href="#products" className="text-sky-600 font-medium hover:underline">
                          Xem danh sách sản phẩm
                        </a>
                      </p>
                    </div>
                  )}
                </div>
              </section>
            );
          }

          if (key === 'tour360') {
            if (!page.tour360Url?.trim()) return null;
            return <VirtualTourSection key={key} url={page.tour360Url} title={page.tour360Title} />;
          }
          if (key === 'location') return <Location key={key} content={page.location} />;
          if (key === 'legal') return <Legal key={key} content={page.legal} />;
          if (key === 'payment') return <PaymentSchedule key={key} content={page.payment} />;
          if (key === 'calculator') return <LoanCalculator key={key} />;
          if (key === 'contact') return <ContactForm key={key} />;
          if (key === 'products') {
            if (category.contentType !== 'real_estate_products') return null;
            return (
              <section key={key} id="products" className="py-20 bg-gradient-to-b from-white to-sky-50/30">
                <div className="max-w-7xl mx-auto px-6">
                  <h2 className="text-3xl font-bold text-slate-800 mb-2">Sản phẩm</h2>
                  <p className="text-slate-600 mb-10">Danh sách theo danh mục &amp; loại sản phẩm.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((item) => (
                        <Dialog key={item.id}>
                          <DialogTrigger asChild>
                            <Card
                              className="overflow-hidden border-sky-100 cursor-pointer group"
                              onClick={() => {
                                setSelectedProperty(item);
                                setSelectedImageIndex(0);
                              }}
                            >
                              <div className="aspect-[4/3] relative overflow-hidden">
                                <img
                                  src={normalizeImageList(item.images, item.id)[0]}
                                  alt={item.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  referrerPolicy="no-referrer"
                                />
                                <Badge className="absolute top-3 right-3 bg-sky-500 border-0 text-white">
                                  {productTypeLabel(item.type)}
                                </Badge>
                              </div>
                              <CardContent className="p-4 space-y-2">
                                <h3 className="font-semibold text-slate-800">{item.name}</h3>
                                <p className="text-sm text-slate-500 flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5" /> {item.location || 'Nam Đà Nẵng'}
                                </p>
                                <p className="text-sm text-slate-600 line-clamp-3">{item.description || 'Đang cập nhật mô tả'}</p>
                              </CardContent>
                            </Card>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-none">
                            {selectedProperty ? (
                              <div className="flex flex-col">
                                {(() => {
                                  const images = normalizeImageList(selectedProperty.images, selectedProperty.id);
                                  const active = images[Math.min(selectedImageIndex, images.length - 1)];
                                  const yt = youtubeEmbedUrl(selectedProperty.videoUrl);
                                  const mapUrls = googleMapUrls(selectedProperty.googleMapUrl, selectedProperty.location);
                                  return (
                                    <>
                                <div className="relative aspect-video">
                                  <img
                                    src={active}
                                    alt={selectedProperty.name}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                  <div className="absolute bottom-6 left-6 text-white">
                                    <Badge className="mb-2 bg-sky-500 text-white border-0">
                                      {productTypeLabel(selectedProperty.type)}
                                    </Badge>
                                    <h2 className="text-3xl font-bold">{selectedProperty.name}</h2>
                                  </div>
                                </div>
                                {images.length > 1 ? (
                                  <div className="px-6 pt-4 flex gap-2 overflow-x-auto">
                                    {images.map((img, idx) => (
                                      <button
                                        key={`${img}-${idx}`}
                                        type="button"
                                        className={`shrink-0 rounded border-2 ${idx === selectedImageIndex ? 'border-sky-500' : 'border-transparent'}`}
                                        onClick={() => setSelectedImageIndex(idx)}
                                      >
                                        <img
                                          src={img}
                                          alt={`thumb-${idx + 1}`}
                                          className="w-20 h-14 object-cover rounded-sm"
                                          referrerPolicy="no-referrer"
                                        />
                                      </button>
                                    ))}
                                  </div>
                                ) : null}

                                <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                                  <div className="lg:col-span-2 space-y-6">
                                    <div>
                                      <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                                        <Info className="w-5 h-5 text-sky-600" /> Mô tả sản phẩm
                                      </h4>
                                      <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                                        {selectedProperty.description || 'Đang cập nhật mô tả sản phẩm.'}
                                      </p>
                                    </div>
                                    {yt ? (
                                      <div className="space-y-2">
                                        <h4 className="font-bold text-lg flex items-center gap-2 text-slate-800">
                                          Video giới thiệu
                                        </h4>
                                        <div className="rounded-xl overflow-hidden border border-slate-200">
                                          <div className="aspect-video">
                                            <iframe
                                              title={`youtube-${selectedProperty.id}`}
                                              src={yt}
                                              className="w-full h-full border-0"
                                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                              allowFullScreen
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    ) : null}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                      <div className="p-4 bg-slate-50 rounded-xl">
                                        <h5 className="font-bold text-sm mb-2 flex items-center gap-2">
                                          <FileText className="w-4 h-4 text-sky-600" /> Pháp lý
                                        </h5>
                                        <p className="text-sm text-slate-600">
                                          {legalTypeLabel(selectedProperty.legalType, selectedProperty.legalInfo)}
                                        </p>
                                        {selectedProperty.legalInfo ? (
                                          <p className="text-sm text-slate-600 mt-1">{selectedProperty.legalInfo}</p>
                                        ) : null}
                                      </div>
                                      <div className="p-4 bg-slate-50 rounded-xl">
                                        <h5 className="font-bold text-sm mb-2 flex items-center gap-2">
                                          <Calendar className="w-4 h-4 text-sky-600" /> Thanh toán
                                        </h5>
                                        {selectedProperty.paymentEnabled === false ? (
                                          <p className="text-sm text-slate-500">
                                            Sản phẩm này hiện không công bố phương án thanh toán.
                                          </p>
                                        ) : (
                                          <>
                                            <p className="text-sm text-slate-600">
                                              {selectedProperty.paymentSchedule || 'Đang cập nhật chính sách thanh toán.'}
                                            </p>
                                            {selectedProperty.paymentProcessImageUrl ? (
                                              <img
                                                src={selectedProperty.paymentProcessImageUrl}
                                                alt="Quy trình thanh toán"
                                                className="mt-3 rounded-md border border-slate-200 max-h-40 w-full object-cover"
                                                referrerPolicy="no-referrer"
                                              />
                                            ) : null}
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="space-y-6">
                                    <div className="p-6 bg-sky-50 rounded-2xl border border-sky-100">
                                      <div className="text-sky-600 text-xs font-bold uppercase mb-1">Giá bán tham khảo</div>
                                      <div className="text-3xl font-bold text-slate-800 mb-6">
                                        {selectedProperty.price ? `${selectedProperty.price.toLocaleString()} tỷ` : 'Liên hệ'}
                                      </div>
                                      {selectedProperty.showQuoteButton === false ? null : selectedProperty.quoteFileUrl ? (
                                        <Button asChild className="w-full bg-sky-500 hover:bg-sky-600 text-white h-12 border-0">
                                          <a
                                            href={selectedProperty.quoteFileUrl}
                                            download={selectedProperty.quoteFileName || 'bao-gia-chi-tiet'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            Nhận báo giá chi tiết
                                          </a>
                                        </Button>
                                      ) : (
                                        <Button className="w-full bg-sky-500 hover:bg-sky-600 text-white h-12 border-0" disabled>
                                          Chưa có file báo giá
                                        </Button>
                                      )}
                                    </div>

                                    {selectedProperty.showExtraInfo === false ? null : (
                                      <div className="space-y-4">
                                        <h5 className="font-bold text-sm">Thông tin thêm</h5>
                                        <div className="flex items-center gap-3 text-sm text-slate-600">
                                          <Map className="w-4 h-4" /> {selectedProperty.location || 'Nam Đà Nẵng'}
                                        </div>
                                        <div className="flex items-center gap-3 text-sm text-slate-600">
                                          <DollarSign className="w-4 h-4" /> Hỗ trợ vay 70%
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {mapUrls ? (
                                  <div className="px-8 pb-8">
                                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                                      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
                                        <h4 className="font-semibold text-slate-800">Vị trí trên Google Maps</h4>
                                        <a
                                          href={mapUrls.openUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-sm text-sky-600 hover:underline"
                                        >
                                          Mở Google Maps
                                        </a>
                                      </div>
                                      {mapUrls.embedUrl ? (
                                        <div className="aspect-video">
                                          <iframe
                                            title={`google-map-${selectedProperty.id}`}
                                            src={mapUrls.embedUrl}
                                            className="w-full h-full border-0"
                                            loading="lazy"
                                            referrerPolicy="no-referrer-when-downgrade"
                                          />
                                        </div>
                                      ) : (
                                        <div className="px-4 py-6 text-sm text-slate-500">
                                          Link này không hỗ trợ nhúng trực tiếp. Vui lòng bấm &quot;Mở Google Maps&quot;.
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ) : null}
                                    </>
                                  );
                                })()}
                              </div>
                            ) : null}
                          </DialogContent>
                        </Dialog>
                      ))
                    ) : (
                      <Card className="col-span-full border-dashed border-sky-200">
                        <CardContent className="py-10 text-center text-slate-500 space-y-2">
                          <Building2 className="w-6 h-6 mx-auto text-sky-500" />
                          <p>Chưa có sản phẩm trong danh mục này.</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </section>
            );
          }
          return null;
        })}

        {customSorted.map((block) => (
          <section
            key={block.id}
            id={`custom-${block.id}`}
            className="py-16 bg-white border-b border-sky-100/60"
          >
            <div className="max-w-4xl mx-auto px-6">
              <h3 className="text-2xl font-bold text-slate-800 mb-4">{block.title}</h3>
              <RichContent html={block.body} className="text-slate-700" />
            </div>
          </section>
        ))}

      </main>
      <Footer settings={settings} />
    </div>
  );
}
