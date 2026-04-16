import { Property, type OverviewCategory, type OverviewMeta } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';
import { Map, ArrowRight, Info, FileText, Calendar, DollarSign } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { useState } from 'react';
import { getCmsIcon } from '../lib/cms-icons';
import { Link } from 'react-router-dom';

const DEFAULT_META: OverviewMeta = {
  sectionTitle: 'Tổng Quan Dự Án',
  sectionSubtitle:
    'Sun Property mang đến những sản phẩm bất động sản đa dạng, tọa lạc tại những vị trí đắc địa nhất khu vực Nam Đà Nẵng.',
};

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

const FALLBACK_CATEGORIES: OverviewCategory[] = [
  {
    id: '',
    slug: 'apartment',
    name: 'Chung cư cao cấp',
    countLabel: '12 Tòa',
    description:
      'Hệ thống 12 tòa chung cư thuộc 3 dự án trọng điểm với thiết kế hiện đại, tầm nhìn panorama.',
    imageUrl: 'https://picsum.photos/seed/apartment/800/600',
    iconKey: 'building2',
    sortOrder: 0,
    contentType: 'project_article',
    detailBody: '',
  },
  {
    id: '',
    slug: 'land',
    name: 'Đất nền dự án',
    countLabel: '700 Lô',
    description: '700 lô đất nền sổ đỏ trao tay, hạ tầng hoàn thiện, tiềm năng tăng giá vượt trội.',
    imageUrl: 'https://picsum.photos/seed/land/800/600',
    iconKey: 'map',
    sortOrder: 1,
    contentType: 'project_article',
    detailBody: '',
  },
  {
    id: '',
    slug: 'house',
    name: 'Nhà phố & Biệt thự',
    countLabel: 'Đa dạng',
    description: 'Các căn nhà phố, biệt thự đơn lập và song lập với không gian sống xanh, yên bình.',
    imageUrl: 'https://picsum.photos/seed/house/800/600',
    iconKey: 'home',
    sortOrder: 2,
    contentType: 'real_estate_products',
    detailBody: '',
  },
];

interface ProjectOverviewProps {
  properties: Property[];
  overviewMeta?: OverviewMeta | null;
  categories?: OverviewCategory[] | null;
  /** Hiển thị lưới sản phẩm nổi bật (mặc định true). */
  showFeaturedBlock?: boolean;
  /** Đưa khối nổi bật lên trên danh sách loại hình. */
  featuredFirst?: boolean;
  /** Đường dẫn tới trang dự án (mặc định /du-an). */
  categoryLinkBase?: string;
  /** Hiển thị lưới loại hình / liên kết tới từng dự án. */
  showCategoryCards?: boolean;
}

function categoryGridClass(n: number) {
  if (n <= 1) return 'grid-cols-1';
  if (n === 2) return 'grid-cols-1 md:grid-cols-2';
  return 'grid-cols-1 md:grid-cols-3';
}

export default function ProjectOverview({
  properties,
  overviewMeta,
  categories,
  showFeaturedBlock = true,
  featuredFirst = false,
  categoryLinkBase = '/du-an',
  showCategoryCards = true,
}: ProjectOverviewProps) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const meta: OverviewMeta = {
    ...DEFAULT_META,
    ...(overviewMeta || {}),
  };
  const cats = categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  const featuredInner = showFeaturedBlock ? (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Sản phẩm nổi bật</h3>
          <p className="text-slate-500">Những lựa chọn đầu tư và an cư tốt nhất hiện nay</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {properties.length > 0 ? (
          properties.map((prop) => (
            <Dialog key={prop.id}>
              <DialogTrigger asChild>
                <Card
                  className="overflow-hidden group cursor-pointer"
                  onClick={() => {
                    setSelectedProperty(prop);
                    setSelectedImageIndex(0);
                  }}
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img
                      src={normalizeImageList(prop.images, prop.id)[0]}
                      alt={prop.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <Badge className="absolute top-2 right-2 bg-sky-500 text-white border-0">
                      {prop.type === 'apartment'
                        ? 'Chung cư'
                        : prop.type === 'land'
                          ? 'Đất nền'
                          : prop.type === 'shophouse'
                            ? 'Đất phố/Shophouse'
                            : prop.type === 'warehouse'
                              ? 'Kho xưởng'
                              : 'Nhà phố'}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h4 className="font-bold text-lg mb-1 truncate">{prop.name}</h4>
                    <p className="text-slate-500 text-sm mb-3 flex items-center gap-1">
                      <Map className="w-3 h-3" /> {prop.location || 'Nam Đà Nẵng'}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-sky-600 font-bold">
                        {prop.price ? `${prop.price.toLocaleString()} tỷ` : 'Liên hệ'}
                      </span>
                      <Badge variant="outline" className="text-[10px] uppercase">
                        {prop.status === 'available' ? 'Đang bán' : prop.status === 'sold' ? 'Đã bán' : 'Sắp ra mắt'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-none">
                {selectedProperty && (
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
                        <Badge className="mb-2 bg-sky-500 text-white border-0">{selectedProperty.type.toUpperCase()}</Badge>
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
                            <img src={img} alt={`thumb-${idx + 1}`} className="w-20 h-14 object-cover rounded-sm" referrerPolicy="no-referrer" />
                          </button>
                        ))}
                      </div>
                    ) : null}

                    <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-6">
                        <div>
                          <h4 className="font-bold text-lg mb-2 flex items-center gap-2">
                            <Info className="w-5 h-5 text-sky-600" /> Mô tả dự án
                          </h4>
                          <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{selectedProperty.description}</p>
                        </div>
                        {yt ? (
                          <div className="space-y-2">
                            <h4 className="font-bold text-lg flex items-center gap-2 text-slate-800">Video giới thiệu</h4>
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
                              <p className="text-sm text-slate-500">Sản phẩm này hiện không công bố phương án thanh toán.</p>
                            ) : (
                              <>
                                <p className="text-sm text-slate-600">
                                  {selectedProperty.paymentSchedule || 'Linh hoạt theo tiến độ xây dựng.'}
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
                          <div className="text-sky-600 text-xs font-bold uppercase mb-1">Giá bán dự kiến</div>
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
                )}
              </DialogContent>
            </Dialog>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400 italic">Đang cập nhật danh sách sản phẩm...</div>
        )}
      </div>
    </div>
  ) : null;

  const categoriesInner = showCategoryCards ? (
    <>
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4 text-slate-800">{meta.sectionTitle}</h2>
        <p className="text-slate-600 max-w-2xl mx-auto">{meta.sectionSubtitle}</p>
      </div>

      <div className={`grid gap-8 mb-20 ${categoryGridClass(cats.length)}`}>
          {cats.map((cat, idx) => {
            const Icon = getCmsIcon(cat.iconKey);
            const key = cat.id || cat.slug;
            return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow overflow-hidden group">
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={cat.imageUrl || `https://picsum.photos/seed/${cat.slug}/800/600`}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-800/55 via-slate-800/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold">{cat.countLabel}</span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{cat.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4 text-sm">{cat.description}</p>
                  <Button asChild variant="link" className="p-0 text-sky-600 group-hover:gap-2 transition-all">
                    <Link to={`${categoryLinkBase.replace(/\/$/, '')}/${cat.slug}`}>
                      Xem chi tiết <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
            );
          })}
        </div>
    </>
  ) : null;

  if (!showFeaturedBlock && !showCategoryCards) return null;

  const sectionClass = 'py-24 bg-gradient-to-b from-sky-50/50 via-white to-sky-50/30';

  const featuredSection = showFeaturedBlock ? (
    <section id="featured" className={sectionClass}>
      <div className="max-w-7xl mx-auto px-6">{featuredInner}</div>
    </section>
  ) : null;

  const overviewSection = showCategoryCards ? (
    <section id="overview" className={sectionClass}>
      <div className="max-w-7xl mx-auto px-6">{categoriesInner}</div>
    </section>
  ) : null;

  return (
    <>
      {featuredFirst ? (
        <>
          {featuredSection}
          {overviewSection}
        </>
      ) : (
        <>
          {overviewSection}
          {featuredSection}
        </>
      )}
    </>
  );
}
