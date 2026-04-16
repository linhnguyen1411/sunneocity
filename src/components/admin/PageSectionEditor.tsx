import { useState, useEffect, useCallback, useRef } from 'react';
import { adminFetch, uploadAdminImage } from '../../lib/api';
import type { LocationPageContent, LegalPageContent, PaymentPageContent, LocationHighlight, LegalCard, PaymentStep } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CMS_ICON_OPTIONS } from '../../lib/cms-icons';
import RichTextEditor from './RichTextEditor';

type Section = 'location' | 'legal' | 'payment';

const emptyHighlight = (): LocationHighlight => ({ iconKey: 'compass', title: '', desc: '' });
const emptyCard = (): LegalCard => ({ iconKey: 'file-text', title: '', subtitle: '' });
const emptyStep = (): PaymentStep => ({ iconKey: 'wallet', title: '', desc: '' });

export default function PageSectionEditor({ section, title }: { section: Section; title: string }) {
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<LocationPageContent>({
    badge: '',
    title: '',
    intro: '',
    imageUrl: '',
    highlights: [emptyHighlight()],
  });
  const [legal, setLegal] = useState<LegalPageContent>({
    kicker: '',
    title: '',
    intro: '',
    points: [''],
    cards: [emptyCard(), emptyCard()],
  });
  const [payment, setPayment] = useState<PaymentPageContent>({
    title: '',
    intro: '',
    steps: [emptyStep(), emptyStep(), emptyStep(), emptyStep()],
    promoTitle: '',
    promoText: '',
    promoCta: '',
  });
  const locationImageRef = useRef<HTMLInputElement | null>(null);
  const [uploadingLocationImage, setUploadingLocationImage] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await adminFetch(`/page/${section}`)) as Record<string, unknown>;
      if (section === 'location') {
        setLocation({
          badge: String(data.badge ?? ''),
          title: String(data.title ?? ''),
          intro: String(data.intro ?? ''),
          imageUrl: String(data.imageUrl ?? ''),
          highlights: Array.isArray(data.highlights) && data.highlights.length
            ? (data.highlights as LocationHighlight[])
            : [emptyHighlight()],
        });
      } else if (section === 'legal') {
        setLegal({
          kicker: String(data.kicker ?? ''),
          title: String(data.title ?? ''),
          intro: String(data.intro ?? ''),
          points: Array.isArray(data.points) && data.points.length ? (data.points as string[]) : [''],
          cards: Array.isArray(data.cards) && data.cards.length ? (data.cards as LegalCard[]) : [emptyCard(), emptyCard()],
        });
      } else {
        setPayment({
          title: String(data.title ?? ''),
          intro: String(data.intro ?? ''),
          steps: Array.isArray(data.steps) && data.steps.length ? (data.steps as PaymentStep[]) : [emptyStep()],
          promoTitle: String(data.promoTitle ?? ''),
          promoText: String(data.promoText ?? ''),
          promoCta: String(data.promoCta ?? ''),
        });
      }
    } catch (e) {
      console.error(e);
      toast.error('Không tải được nội dung');
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body =
        section === 'location'
          ? {
              ...location,
              highlights: location.highlights.filter((h) => h.title.trim() || h.desc.trim()),
            }
          : section === 'legal'
            ? {
                ...legal,
                points: legal.points.map((p) => p.trim()).filter(Boolean),
                cards: legal.cards.filter((c) => c.title.trim() || c.subtitle.trim()),
              }
            : {
                ...payment,
                steps: payment.steps.filter((s) => s.title.trim() || s.desc.trim()),
              };
      await adminFetch(`/page/${section}`, { method: 'PUT', body: JSON.stringify(body) });
      toast.success('Đã lưu');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu');
    }
  };

  const onUploadLocationImage = async (file?: File) => {
    if (!file) return;
    try {
      setUploadingLocationImage(true);
      const url = await uploadAdminImage(file);
      setLocation((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Đã upload ảnh');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload ảnh thất bại');
    } finally {
      setUploadingLocationImage(false);
      if (locationImageRef.current) locationImageRef.current.value = '';
    }
  };

  if (loading) return <p className="text-slate-500">Đang tải…</p>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-6 max-w-3xl">
          {section === 'location' && (
            <>
              <div className="space-y-2">
                <Label>Badge</Label>
                <Input value={location.badge} onChange={(e) => setLocation({ ...location, badge: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Tiêu đề</Label>
                <Input value={location.title} onChange={(e) => setLocation({ ...location, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Đoạn giới thiệu</Label>
                <RichTextEditor value={location.intro} onChange={(next) => setLocation({ ...location, intro: next })} />
              </div>
              <div className="space-y-2">
                <Label>URL ảnh bản đồ / khu vực</Label>
                <div className="flex gap-2">
                  <Input value={location.imageUrl} onChange={(e) => setLocation({ ...location, imageUrl: e.target.value })} />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => locationImageRef.current?.click()}
                    disabled={uploadingLocationImage}
                  >
                    {uploadingLocationImage ? 'Đang upload...' : 'Upload ảnh'}
                  </Button>
                </div>
                <input
                  ref={locationImageRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void onUploadLocationImage(e.target.files?.[0])}
                />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Điểm nhấn (icon + tiêu đề + mô tả)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setLocation({ ...location, highlights: [...location.highlights, emptyHighlight()] })}
                  >
                    <Plus className="w-4 h-4" /> Thêm
                  </Button>
                </div>
                {location.highlights.map((h, i) => (
                  <div key={i} className="border rounded-lg p-4 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() =>
                        setLocation({
                          ...location,
                          highlights: location.highlights.filter((_, j) => j !== i),
                        })
                      }
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                    <Select value={h.iconKey} onValueChange={(v) => {
                      const next = [...location.highlights];
                      next[i] = { ...next[i], iconKey: v };
                      setLocation({ ...location, highlights: next });
                    }}>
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
                    <Input placeholder="Tiêu đề" value={h.title} onChange={(e) => {
                      const next = [...location.highlights];
                      next[i] = { ...next[i], title: e.target.value };
                      setLocation({ ...location, highlights: next });
                    }} />
                    <Textarea placeholder="Mô tả" value={h.desc} onChange={(e) => {
                      const next = [...location.highlights];
                      next[i] = { ...next[i], desc: e.target.value };
                      setLocation({ ...location, highlights: next });
                    }} />
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'legal' && (
            <>
              <div className="space-y-2">
                <Label>Nhãn trên (kicker)</Label>
                <Input value={legal.kicker} onChange={(e) => setLegal({ ...legal, kicker: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Tiêu đề</Label>
                <Input value={legal.title} onChange={(e) => setLegal({ ...legal, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Đoạn giới thiệu</Label>
                <RichTextEditor value={legal.intro} onChange={(next) => setLegal({ ...legal, intro: next })} />
              </div>
              <div className="space-y-2">
                <Label>Gạch đầu dòng (mỗi dòng một ý — lưu thành danh sách)</Label>
                <Textarea
                  rows={6}
                  value={legal.points.join('\n')}
                  onChange={(e) => setLegal({ ...legal, points: e.target.value.split('\n') })}
                />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Thẻ bên phải (icon, tiêu đề, phụ đề)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setLegal({ ...legal, cards: [...legal.cards, emptyCard()] })}
                  >
                    <Plus className="w-4 h-4" /> Thêm thẻ
                  </Button>
                </div>
                {legal.cards.map((c, i) => (
                  <div key={i} className="border rounded-lg p-4 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => setLegal({ ...legal, cards: legal.cards.filter((_, j) => j !== i) })}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                    <Select value={c.iconKey} onValueChange={(v) => {
                      const next = [...legal.cards];
                      next[i] = { ...next[i], iconKey: v };
                      setLegal({ ...legal, cards: next });
                    }}>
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
                    <Input placeholder="Tiêu đề" value={c.title} onChange={(e) => {
                      const next = [...legal.cards];
                      next[i] = { ...next[i], title: e.target.value };
                      setLegal({ ...legal, cards: next });
                    }} />
                    <Input placeholder="Phụ đề" value={c.subtitle} onChange={(e) => {
                      const next = [...legal.cards];
                      next[i] = { ...next[i], subtitle: e.target.value };
                      setLegal({ ...legal, cards: next });
                    }} />
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'payment' && (
            <>
              <div className="space-y-2">
                <Label>Tiêu đề khu vực</Label>
                <Input value={payment.title} onChange={(e) => setPayment({ ...payment, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Mô tả dưới tiêu đề</Label>
                <RichTextEditor value={payment.intro} onChange={(next) => setPayment({ ...payment, intro: next })} />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label>Các bước thanh toán</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPayment({ ...payment, steps: [...payment.steps, emptyStep()] })}
                  >
                    <Plus className="w-4 h-4" /> Thêm bước
                  </Button>
                </div>
                {payment.steps.map((s, i) => (
                  <div key={i} className="border rounded-lg p-4 space-y-2 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => setPayment({ ...payment, steps: payment.steps.filter((_, j) => j !== i) })}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                    <Select value={s.iconKey} onValueChange={(v) => {
                      const next = [...payment.steps];
                      next[i] = { ...next[i], iconKey: v };
                      setPayment({ ...payment, steps: next });
                    }}>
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
                    <Input placeholder="Tên bước" value={s.title} onChange={(e) => {
                      const next = [...payment.steps];
                      next[i] = { ...next[i], title: e.target.value };
                      setPayment({ ...payment, steps: next });
                    }} />
                    <Textarea placeholder="Mô tả" value={s.desc} onChange={(e) => {
                      const next = [...payment.steps];
                      next[i] = { ...next[i], desc: e.target.value };
                      setPayment({ ...payment, steps: next });
                    }} />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label>Tiêu đề khối ưu đãi</Label>
                <Input value={payment.promoTitle} onChange={(e) => setPayment({ ...payment, promoTitle: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Nội dung ưu đãi</Label>
                <RichTextEditor
                  value={payment.promoText}
                  onChange={(next) => setPayment({ ...payment, promoText: next })}
                  minHeightClassName="min-h-[140px]"
                />
              </div>
              <div className="space-y-2">
                <Label>Chữ nút CTA</Label>
                <Input value={payment.promoCta} onChange={(e) => setPayment({ ...payment, promoCta: e.target.value })} />
              </div>
            </>
          )}

          <Button type="submit">Lưu nội dung</Button>
        </form>
      </CardContent>
    </Card>
  );
}
