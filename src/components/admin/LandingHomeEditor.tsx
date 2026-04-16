import { useState, useEffect, useCallback } from 'react';
import { adminFetch } from '../../lib/api';
import type { LandingHomeLayout } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { toast } from 'sonner';

export default function LandingHomeEditor() {
  const [layout, setLayout] = useState<LandingHomeLayout>({
    showOverview: true,
    showFeatured: true,
    showContact: true,
  });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = (await adminFetch('/landing-home')) as LandingHomeLayout;
      setLayout({
        showOverview: data.showOverview !== false,
        showFeatured: data.showFeatured !== false,
        showContact: data.showContact !== false,
      });
    } catch (e) {
      console.error(e);
      toast.error('Không tải được cấu hình trang chủ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/landing-home', { method: 'PUT', body: JSON.stringify(layout) });
      toast.success('Đã lưu trang chủ');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu');
    }
  };

  if (loading) return <p className="text-slate-500">Đang tải…</p>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trang chủ — hiển thị khối</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-4 max-w-md">
          <p className="text-sm text-slate-500">
            Hero luôn hiển thị. Thứ tự trên trang: Tổng quan trước, sau đó mới tới Sản phẩm nổi bật (nếu bật).
          </p>
          {(
            [
              ['showOverview', 'Tổng quan (thẻ loại hình → trang dự án)'],
              ['showFeatured', 'Sản phẩm nổi bật (dưới tổng quan khi bật)'],
              ['showContact', 'Form liên hệ'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-300"
                checked={Boolean(layout[key])}
                onChange={(e) => setLayout({ ...layout, [key]: e.target.checked })}
              />
              <span className="text-sm font-medium text-slate-800">{label}</span>
            </label>
          ))}
          <Button type="submit">Lưu</Button>
        </form>
      </CardContent>
    </Card>
  );
}
