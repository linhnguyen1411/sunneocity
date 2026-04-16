import { useState, useEffect, useCallback, useRef } from 'react';
import { adminFetch, uploadAdminImage } from '../../lib/api';
import type {
  LegalCard,
  LegalPageContent,
  LocationHighlight,
  LocationPageContent,
  OverviewCategory,
  OverviewPayload,
  PaymentStep,
  PaymentPageContent,
  ProjectPageCustomSection,
  ProjectPageDisplay,
  ProjectPageSectionKey,
} from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CMS_ICON_OPTIONS } from '../../lib/cms-icons';
import RichTextEditor from './RichTextEditor';

const SECTION_LABELS: { key: ProjectPageSectionKey; label: string }[] = [
  { key: 'overview', label: 'Tổng quan (bài viết / giới thiệu)' },
  { key: 'tour360', label: 'Tour xem 360° (iframe link)' },
  { key: 'location', label: 'Vị trí' },
  { key: 'legal', label: 'Pháp lý' },
  { key: 'payment', label: 'Thanh toán' },
  { key: 'calculator', label: 'Tính lãi vay' },
  { key: 'contact', label: 'Liên hệ' },
  { key: 'products', label: 'Danh sách sản phẩm (loại BĐS)' },
];
const DEFAULT_SECTION_ORDER = SECTION_LABELS.map((item) => item.key);
const SECTION_LABEL_MAP = Object.fromEntries(SECTION_LABELS.map((item) => [item.key, item.label])) as Record<
  ProjectPageSectionKey,
  string
>;

function normalizeSectionOrder(order?: ProjectPageSectionKey[]): ProjectPageSectionKey[] {
  const clean = Array.isArray(order) ? order.filter((k): k is ProjectPageSectionKey => DEFAULT_SECTION_ORDER.includes(k)) : [];
  const seen = new Set<ProjectPageSectionKey>();
  const out: ProjectPageSectionKey[] = [];
  for (const k of clean) {
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  for (const k of DEFAULT_SECTION_ORDER) {
    if (seen.has(k)) continue;
    out.push(k);
  }
  return out;
}

const emptyHighlight = (): LocationHighlight => ({ iconKey: 'compass', title: '', desc: '' });
const emptyCard = (): LegalCard => ({ iconKey: 'file-text', title: '', subtitle: '' });
const emptyStep = (): PaymentStep => ({ iconKey: 'wallet', title: '', desc: '' });

export default function ProjectPageEditor() {
  const [categories, setCategories] = useState<OverviewCategory[]>([]);
  const [slug, setSlug] = useState('');
  const [page, setPage] = useState<ProjectPageDisplay | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const heroFileRef = useRef<HTMLInputElement | null>(null);
  const locImgRef = useRef<HTMLInputElement | null>(null);
  const [uploadingLoc, setUploadingLoc] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const data = (await adminFetch('/overview')) as OverviewPayload;
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (e) {
      console.error(e);
      toast.error('Không tải danh mục');
    }
  }, []);

  const loadPage = useCallback(async (s: string) => {
    if (!s) {
      setPage(null);
      return;
    }
    setLoading(true);
    try {
      const data = (await adminFetch(`/project-page/${encodeURIComponent(s)}`)) as ProjectPageDisplay;
      setPage({ ...data, sectionOrder: normalizeSectionOrder(data.sectionOrder) });
    } catch (e) {
      console.error(e);
      toast.error('Không tải cấu hình trang dự án');
      setPage(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    void loadPage(slug);
  }, [slug, loadPage]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !page) return;
    try {
      await adminFetch(`/project-page/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        body: JSON.stringify(page),
      });
      toast.success('Đã lưu trang dự án');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu');
    }
  };

  const pullGlobal = async (section: 'location' | 'legal' | 'payment') => {
    try {
      if (section === 'location') {
        const data = (await adminFetch('/page/location')) as LocationPageContent;
        setPage((p) => (p ? { ...p, location: data } : p));
      } else if (section === 'legal') {
        const data = (await adminFetch('/page/legal')) as LegalPageContent;
        setPage((p) => (p ? { ...p, legal: data } : p));
      } else {
        const data = (await adminFetch('/page/payment')) as PaymentPageContent;
        setPage((p) => (p ? { ...p, payment: data } : p));
      }
      toast.success(`Đã sao chép nội dung ${section} từ mẫu chung`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi');
    }
  };

  const onHeroUpload = async (file?: File) => {
    if (!file || !page) return;
    try {
      setUploadingHero(true);
      const url = await uploadAdminImage(file);
      setPage({ ...page, heroImageUrl: url });
      toast.success('Đã upload ảnh hero');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload thất bại');
    } finally {
      setUploadingHero(false);
      if (heroFileRef.current) heroFileRef.current.value = '';
    }
  };

  const onLocImg = async (file?: File) => {
    if (!file || !page) return;
    try {
      setUploadingLoc(true);
      const url = await uploadAdminImage(file);
      setPage({ ...page, location: { ...page.location, imageUrl: url } });
      toast.success('Đã upload ảnh');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload thất bại');
    } finally {
      setUploadingLoc(false);
      if (locImgRef.current) locImgRef.current.value = '';
    }
  };

  const toggleSection = (key: ProjectPageSectionKey, checked: boolean) => {
    if (!page) return;
    setPage({
      ...page,
      sectionVisibility: { ...page.sectionVisibility, [key]: checked },
    });
  };

  const moveSection = (key: ProjectPageSectionKey, direction: 'up' | 'down') => {
    if (!page) return;
    const current = normalizeSectionOrder(page.sectionOrder);
    const idx = current.indexOf(key);
    if (idx < 0) return;
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= current.length) return;
    const next = [...current];
    [next[idx], next[target]] = [next[target], next[idx]];
    setPage({ ...page, sectionOrder: next });
  };

  const addCustom = () => {
    if (!page) return;
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `c-${Date.now()}`;
    const next: ProjectPageCustomSection = {
      id,
      title: 'Khối mới',
      body: '',
      enabled: true,
      sortOrder: page.customSections.length,
    };
    setPage({ ...page, customSections: [...page.customSections, next] });
  };

  if (!slug) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Trang dự án (/du-an/…)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 max-w-md">
          <p className="text-sm text-slate-500">Chọn một danh mục từ CMS Tổng quan để chỉnh hero, bật/tắt section và nội dung.</p>
          <div className="space-y-2">
            <Label>Danh mục</Label>
            <Select value={slug} onValueChange={setSlug}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn slug…" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id || c.slug} value={c.slug}>
                    {c.name} ({c.slug})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trang dự án — {slug}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-8">
          <div className="flex flex-wrap gap-4 items-end max-w-xl">
            <div className="space-y-2 flex-1 min-w-[200px]">
              <Label>Đổi danh mục</Label>
              <Select value={slug} onValueChange={setSlug}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id || c.slug} value={c.slug}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading || !page ? (
            <p className="text-slate-500">Đang tải…</p>
          ) : (
            <>
              <div className="space-y-3">
                <Label>Hiển thị & thứ tự section trên trang dự án</Label>
                <p className="text-xs text-slate-500">Dùng mũi tên để đổi vị trí section trên menu và trang public.</p>
                <div className="space-y-2 max-w-3xl">
                  {normalizeSectionOrder(page.sectionOrder).map((key, idx, arr) => (
                    <div key={key} className="border rounded-md px-3 py-2 flex items-center gap-3">
                      <label className="flex items-center gap-2 text-sm cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          className="w-4 h-4"
                          checked={page.sectionVisibility[key] !== false}
                          onChange={(e) => toggleSection(key, e.target.checked)}
                        />
                        {SECTION_LABEL_MAP[key]}
                      </label>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={idx === 0}
                        onClick={() => moveSection(key, 'up')}
                      >
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={idx === arr.length - 1}
                        onClick={() => moveSection(key, 'down')}
                      >
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 max-w-3xl">
                <div className="space-y-2">
                  <Label>Tiêu đề Hero</Label>
                  <Input value={page.heroTitle} onChange={(e) => setPage({ ...page, heroTitle: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Phụ đề Hero</Label>
                  <Input value={page.heroSubtitle} onChange={(e) => setPage({ ...page, heroSubtitle: e.target.value })} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Ảnh nền Hero (URL hoặc upload)</Label>
                  <div className="flex gap-2">
                    <Input value={page.heroImageUrl} onChange={(e) => setPage({ ...page, heroImageUrl: e.target.value })} />
                    <Button type="button" variant="outline" disabled={uploadingHero} onClick={() => heroFileRef.current?.click()}>
                      {uploadingHero ? '…' : 'Upload'}
                    </Button>
                  </div>
                  <input
                    ref={heroFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void onHeroUpload(e.target.files?.[0])}
                  />
                </div>
                <div className="md:col-span-2 grid sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={page.showHeroPrimaryButton !== false}
                      onChange={(e) => setPage({ ...page, showHeroPrimaryButton: e.target.checked })}
                    />
                    Hiện nút &quot;Khám phá&quot; (riêng trang này)
                  </label>
                  <label className="flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={page.showHeroConsultButton !== false}
                      onChange={(e) => setPage({ ...page, showHeroConsultButton: e.target.checked })}
                    />
                    Hiện nút &quot;Tư vấn ngay&quot; (riêng trang này)
                  </label>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Tiêu đề khối 360°</Label>
                  <Input
                    value={page.tour360Title ?? ''}
                    onChange={(e) => setPage({ ...page, tour360Title: e.target.value })}
                    placeholder="Tham quan 360°"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Link tour 360° (https)</Label>
                  <Input
                    value={page.tour360Url ?? ''}
                    onChange={(e) => setPage({ ...page, tour360Url: e.target.value })}
                    placeholder="https://… (Matterport, Kuula, …)"
                  />
                  <p className="text-xs text-slate-500">Bật section &quot;Tour xem 360°&quot; ở trên. Hiển thị sau mục Tổng quan.</p>
                </div>
              </div>

              <div className="space-y-3 max-w-3xl">
                <div className="flex justify-between items-center">
                  <Label>Section tùy chỉnh (thêm khối nội dung)</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addCustom}>
                    <Plus className="w-4 h-4" /> Thêm
                  </Button>
                </div>
                {page.customSections.map((block, i) => (
                  <div key={block.id} className="border rounded-lg p-4 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() =>
                        setPage({
                          ...page,
                          customSections: page.customSections.filter((_, j) => j !== i),
                        })
                      }
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={block.enabled}
                        onChange={(e) => {
                          const next = [...page.customSections];
                          next[i] = { ...next[i], enabled: e.target.checked };
                          setPage({ ...page, customSections: next });
                        }}
                      />
                      Hiển thị
                    </label>
                    <Input
                      placeholder="Tiêu đề khối"
                      value={block.title}
                      onChange={(e) => {
                        const next = [...page.customSections];
                        next[i] = { ...next[i], title: e.target.value };
                        setPage({ ...page, customSections: next });
                      }}
                    />
                    <Input
                      type="number"
                      placeholder="Thứ tự"
                      value={block.sortOrder}
                      onChange={(e) => {
                        const next = [...page.customSections];
                        next[i] = { ...next[i], sortOrder: Number(e.target.value) || 0 };
                        setPage({ ...page, customSections: next });
                      }}
                    />
                    <RichTextEditor
                      value={block.body}
                      onChange={(html) => {
                        const next = [...page.customSections];
                        next[i] = { ...next[i], body: html };
                        setPage({ ...page, customSections: next });
                      }}
                    />
                  </div>
                ))}
              </div>

              <Tabs defaultValue="location" className="max-w-3xl">
                <TabsList className="flex flex-wrap h-auto gap-1">
                  <TabsTrigger value="location">Vị trí</TabsTrigger>
                  <TabsTrigger value="legal">Pháp lý</TabsTrigger>
                  <TabsTrigger value="payment">Thanh toán</TabsTrigger>
                </TabsList>
                <TabsContent value="location" className="space-y-4 pt-4">
                  <Button type="button" variant="outline" size="sm" onClick={() => void pullGlobal('location')}>
                    Sao chép từ mẫu chung (location_page)
                  </Button>
                  <div className="space-y-2">
                    <Label>Badge</Label>
                    <Input
                      value={page.location.badge}
                      onChange={(e) => setPage({ ...page, location: { ...page.location, badge: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tiêu đề</Label>
                    <Input
                      value={page.location.title}
                      onChange={(e) => setPage({ ...page, location: { ...page.location, title: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Giới thiệu</Label>
                    <RichTextEditor
                      value={page.location.intro}
                      onChange={(next) => setPage({ ...page, location: { ...page.location, intro: next } })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Ảnh bản đồ</Label>
                    <div className="flex gap-2">
                      <Input
                        value={page.location.imageUrl}
                        onChange={(e) => setPage({ ...page, location: { ...page.location, imageUrl: e.target.value } })}
                      />
                      <Button type="button" variant="outline" disabled={uploadingLoc} onClick={() => locImgRef.current?.click()}>
                        Upload
                      </Button>
                    </div>
                    <input
                      ref={locImgRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => void onLocImg(e.target.files?.[0])}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Điểm nhấn</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setPage({
                            ...page,
                            location: { ...page.location, highlights: [...page.location.highlights, emptyHighlight()] },
                          })
                        }
                      >
                        <Plus className="w-4 h-4" /> Thêm
                      </Button>
                    </div>
                    {page.location.highlights.map((h, i) => (
                      <div key={i} className="border rounded p-3 space-y-2 relative">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute top-1 right-1"
                          onClick={() =>
                            setPage({
                              ...page,
                              location: {
                                ...page.location,
                                highlights: page.location.highlights.filter((_, j) => j !== i),
                              },
                            })
                          }
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                        <Select
                          value={h.iconKey}
                          onValueChange={(v) => {
                            const next = [...page.location.highlights];
                            next[i] = { ...next[i], iconKey: v };
                            setPage({ ...page, location: { ...page.location, highlights: next } });
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CMS_ICON_OPTIONS.map((k) => (
                              <SelectItem key={k} value={k}>
                                {k}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Tiêu đề"
                          value={h.title}
                          onChange={(e) => {
                            const next = [...page.location.highlights];
                            next[i] = { ...next[i], title: e.target.value };
                            setPage({ ...page, location: { ...page.location, highlights: next } });
                          }}
                        />
                        <Textarea
                          placeholder="Mô tả"
                          value={h.desc}
                          onChange={(e) => {
                            const next = [...page.location.highlights];
                            next[i] = { ...next[i], desc: e.target.value };
                            setPage({ ...page, location: { ...page.location, highlights: next } });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="legal" className="space-y-4 pt-4">
                  <Button type="button" variant="outline" size="sm" onClick={() => void pullGlobal('legal')}>
                    Sao chép từ mẫu chung
                  </Button>
                  <div className="space-y-2">
                    <Label>Kicker</Label>
                    <Input value={page.legal.kicker} onChange={(e) => setPage({ ...page, legal: { ...page.legal, kicker: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Tiêu đề</Label>
                    <Input value={page.legal.title} onChange={(e) => setPage({ ...page, legal: { ...page.legal, title: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Giới thiệu</Label>
                    <RichTextEditor value={page.legal.intro} onChange={(next) => setPage({ ...page, legal: { ...page.legal, intro: next } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Gạch đầu dòng (mỗi dòng một ý)</Label>
                    <Textarea
                      rows={5}
                      value={page.legal.points.join('\n')}
                      onChange={(e) => setPage({ ...page, legal: { ...page.legal, points: e.target.value.split('\n') } })}
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <Label>Thẻ</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPage({ ...page, legal: { ...page.legal, cards: [...page.legal.cards, emptyCard()] } })}
                    >
                      <Plus className="w-4 h-4" /> Thêm
                    </Button>
                  </div>
                  {page.legal.cards.map((c, i) => (
                    <div key={i} className="border rounded p-3 space-y-2 relative">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-1 right-1"
                        onClick={() =>
                          setPage({
                            ...page,
                            legal: { ...page.legal, cards: page.legal.cards.filter((_, j) => j !== i) },
                          })
                        }
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                      <Select
                        value={c.iconKey}
                        onValueChange={(v) => {
                          const next = [...page.legal.cards];
                          next[i] = { ...next[i], iconKey: v };
                          setPage({ ...page, legal: { ...page.legal, cards: next } });
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CMS_ICON_OPTIONS.map((k) => (
                            <SelectItem key={k} value={k}>
                              {k}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        value={c.title}
                        onChange={(e) => {
                          const next = [...page.legal.cards];
                          next[i] = { ...next[i], title: e.target.value };
                          setPage({ ...page, legal: { ...page.legal, cards: next } });
                        }}
                      />
                      <Input
                        value={c.subtitle}
                        onChange={(e) => {
                          const next = [...page.legal.cards];
                          next[i] = { ...next[i], subtitle: e.target.value };
                          setPage({ ...page, legal: { ...page.legal, cards: next } });
                        }}
                      />
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="payment" className="space-y-4 pt-4">
                  <Button type="button" variant="outline" size="sm" onClick={() => void pullGlobal('payment')}>
                    Sao chép từ mẫu chung
                  </Button>
                  <div className="space-y-2">
                    <Label>Tiêu đề</Label>
                    <Input
                      value={page.payment.title}
                      onChange={(e) => setPage({ ...page, payment: { ...page.payment, title: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Mô tả</Label>
                    <RichTextEditor
                      value={page.payment.intro}
                      onChange={(next) => setPage({ ...page, payment: { ...page.payment, intro: next } })}
                    />
                  </div>
                  <div className="flex justify-between">
                    <Label>Các bước</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPage({
                          ...page,
                          payment: { ...page.payment, steps: [...page.payment.steps, emptyStep()] },
                        })
                      }
                    >
                      <Plus className="w-4 h-4" /> Thêm
                    </Button>
                  </div>
                  {page.payment.steps.map((s, i) => (
                    <div key={i} className="border rounded p-3 space-y-2 relative">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-1 right-1"
                        onClick={() =>
                          setPage({
                            ...page,
                            payment: { ...page.payment, steps: page.payment.steps.filter((_, j) => j !== i) },
                          })
                        }
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                      <Select
                        value={s.iconKey}
                        onValueChange={(v) => {
                          const next = [...page.payment.steps];
                          next[i] = { ...next[i], iconKey: v };
                          setPage({ ...page, payment: { ...page.payment, steps: next } });
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CMS_ICON_OPTIONS.map((k) => (
                            <SelectItem key={k} value={k}>
                              {k}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Tên bước"
                        value={s.title}
                        onChange={(e) => {
                          const next = [...page.payment.steps];
                          next[i] = { ...next[i], title: e.target.value };
                          setPage({ ...page, payment: { ...page.payment, steps: next } });
                        }}
                      />
                      <Textarea
                        placeholder="Mô tả"
                        value={s.desc}
                        onChange={(e) => {
                          const next = [...page.payment.steps];
                          next[i] = { ...next[i], desc: e.target.value };
                          setPage({ ...page, payment: { ...page.payment, steps: next } });
                        }}
                      />
                    </div>
                  ))}
                  <div className="space-y-2">
                    <Label>Tiêu đề khối ưu đãi</Label>
                    <Input
                      value={page.payment.promoTitle}
                      onChange={(e) => setPage({ ...page, payment: { ...page.payment, promoTitle: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Nội dung ưu đãi</Label>
                    <RichTextEditor
                      value={page.payment.promoText}
                      onChange={(next) => setPage({ ...page, payment: { ...page.payment, promoText: next } })}
                      minHeightClassName="min-h-[120px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>CTA</Label>
                    <Input
                      value={page.payment.promoCta}
                      onChange={(e) => setPage({ ...page, payment: { ...page.payment, promoCta: e.target.value } })}
                    />
                  </div>
                </TabsContent>
              </Tabs>

              <Button type="submit">Lưu toàn bộ trang dự án</Button>
            </>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
