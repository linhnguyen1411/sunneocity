import { useState, useEffect, useCallback, useRef } from 'react';
import { adminFetch, uploadAdminImage } from '../../lib/api';
import type { OverviewCategory, OverviewMeta, OverviewPayload } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ArrowDown, ArrowUp, Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CMS_ICON_OPTIONS } from '../../lib/cms-icons';
import RichTextEditor from './RichTextEditor';

export default function OverviewManager() {
  const [meta, setMeta] = useState<OverviewMeta>({ sectionTitle: '', sectionSubtitle: '' });
  const [categories, setCategories] = useState<OverviewCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OverviewCategory | null>(null);
  const [reordering, setReordering] = useState(false);
  const [form, setForm] = useState({
    slug: '',
    name: '',
    countLabel: '',
    description: '',
    imageUrl: '',
    iconKey: 'building2',
    sortOrder: 0,
    contentType: 'project_article' as 'project_article' | 'real_estate_products',
    detailBody: '',
  });
  const imageFileRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = (await adminFetch('/overview')) as OverviewPayload;
      setMeta({
        sectionTitle: String(data.meta?.sectionTitle ?? ''),
        sectionSubtitle: String(data.meta?.sectionSubtitle ?? ''),
      });
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (e) {
      console.error(e);
      toast.error('Không tải được tổng quan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/overview/meta', {
        method: 'PUT',
        body: JSON.stringify(meta),
      });
      toast.success('Đã lưu tiêu đề tổng quan');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu');
    }
  };

  const openNew = () => {
    setEditing(null);
    setForm({
      slug: '',
      name: '',
      countLabel: '',
      description: '',
      imageUrl: '',
      iconKey: 'building2',
      sortOrder: categories.length,
      contentType: 'project_article',
      detailBody: '',
    });
    setDialogOpen(true);
  };

  const openEdit = (c: OverviewCategory) => {
    setEditing(c);
    setForm({
      slug: c.slug,
      name: c.name,
      countLabel: c.countLabel,
      description: c.description,
      imageUrl: c.imageUrl,
      iconKey: c.iconKey,
      sortOrder: c.sortOrder,
      contentType: c.contentType,
      detailBody: c.detailBody,
    });
    setDialogOpen(true);
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await adminFetch(`/overview-categories/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        });
        toast.success('Đã cập nhật');
      } else {
        await adminFetch('/overview-categories', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        toast.success('Đã thêm');
      }
      setDialogOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu');
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Xóa danh mục này?')) return;
    try {
      await adminFetch(`/overview-categories/${id}`, { method: 'DELETE' });
      toast.success('Đã xóa');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi xóa');
    }
  };

  const orderedCategories = [...categories].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name)
  );

  const moveCategory = async (index: number, direction: 'up' | 'down') => {
    if (reordering) return;
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= orderedCategories.length) return;

    const swapped = [...orderedCategories];
    [swapped[index], swapped[target]] = [swapped[target], swapped[index]];
    const next = swapped.map((cat, i) => ({ ...cat, sortOrder: i }));
    setCategories(next);

    setReordering(true);
    try {
      await Promise.all(
        next.map((cat, i) =>
          adminFetch(`/overview-categories/${cat.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ sortOrder: i }),
          })
        )
      );
      toast.success('Đã cập nhật thứ tự danh mục');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi sắp xếp');
      await load();
    } finally {
      setReordering(false);
    }
  };

  if (loading) return <p className="text-slate-500">Đang tải…</p>;

  const onUploadCategoryImage = async (file?: File) => {
    if (!file) return;
    try {
      setUploadingImage(true);
      const url = await uploadAdminImage(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Đã upload ảnh danh mục');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload ảnh thất bại');
    } finally {
      setUploadingImage(false);
      if (imageFileRef.current) imageFileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Tiêu đề khu vực &quot;Tổng quan dự án&quot;</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveMeta} className="space-y-4 max-w-2xl">
            <div className="space-y-2">
              <Label>Tiêu đề</Label>
              <Input
                value={meta.sectionTitle}
                onChange={(e) => setMeta({ ...meta, sectionTitle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Mô tả ngắn (dưới tiêu đề)</Label>
              <Textarea
                rows={3}
                value={meta.sectionSubtitle}
                onChange={(e) => setMeta({ ...meta, sectionSubtitle: e.target.value })}
              />
            </div>
            <Button type="submit">Lưu tiêu đề</Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-xl font-semibold">Danh mục (Chung cư, Đất nền, Nhà phố…)</h2>
        <Button onClick={openNew} className="gap-2">
          <Plus className="w-4 h-4" /> Thêm danh mục
        </Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Sửa danh mục' : 'Thêm danh mục'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveCategory} className="space-y-3 py-2">
              <div className="space-y-2">
                <Label>Slug (không dấu, vd apartment)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  required
                  disabled={!!editing}
                />
              </div>
              <div className="space-y-2">
                <Label>Tên hiển thị</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Nhãn số lượng (vd 12 Tòa)</Label>
                <Input
                  value={form.countLabel}
                  onChange={(e) => setForm({ ...form, countLabel: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Mô tả</Label>
                <Textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>URL ảnh</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://... hoặc upload ảnh"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => imageFileRef.current?.click()}
                    disabled={uploadingImage}
                  >
                    {uploadingImage ? 'Đang upload...' : 'Upload ảnh'}
                  </Button>
                </div>
                <input
                  ref={imageFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void onUploadCategoryImage(e.target.files?.[0])}
                />
              </div>
              <div className="space-y-2">
                <Label>Icon</Label>
                <Select value={form.iconKey} onValueChange={(v) => setForm({ ...form, iconKey: v })}>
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
              </div>
              <div className="space-y-2">
                <Label>Thứ tự</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Kiểu trang chi tiết</Label>
                <Select
                  value={form.contentType}
                  onValueChange={(v: 'project_article' | 'real_estate_products') =>
                    setForm({ ...form, contentType: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="project_article">Bài viết dự án (chung cư, đất nền)</SelectItem>
                    <SelectItem value="real_estate_products">Danh sách sản phẩm BĐS (nhà, đất, kho xưởng...)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nội dung chi tiết</Label>
                <RichTextEditor
                  value={form.detailBody}
                  onChange={(next) => setForm({ ...form, detailBody: next })}
                  placeholder="Nội dung hiển thị trong trang chi tiết của danh mục..."
                />
              </div>
              <Button type="submit" className="w-full">
                Lưu
              </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {orderedCategories.map((c, idx) => (
          <Card key={c.id}>
            <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {c.name}{' '}
                  <span className="text-slate-400 font-normal text-sm">({c.slug})</span>
                </p>
                <p className="text-sm text-slate-500">{c.countLabel}</p>
                <p className="text-xs text-slate-400">
                  {c.contentType === 'project_article' ? 'Bài viết dự án' : 'Danh sách sản phẩm BĐS'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={idx === 0 || reordering}
                  onClick={() => void moveCategory(idx, 'up')}
                >
                  <ArrowUp className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={idx === orderedCategories.length - 1 || reordering}
                  onClick={() => void moveCategory(idx, 'down')}
                >
                  <ArrowDown className="w-4 h-4" />
                </Button>
                <Button type="button" variant="outline" size="icon" onClick={() => openEdit(c)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button type="button" variant="outline" size="icon" className="text-red-600" onClick={() => remove(c.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
