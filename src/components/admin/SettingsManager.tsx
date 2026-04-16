import { useState, useEffect, useCallback, useRef } from 'react';
import { adminFetch, uploadAdminImage } from '../../lib/api';
import { SiteSettings } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings>({
    heroTitle: '',
    heroSubtitle: '',
    heroImageUrl: '',
    showHeroPrimaryButton: true,
    showHeroConsultButton: true,
    tour360Url: '',
    tour360Title: '',
    aboutUs: '',
    contactPhone: '',
    contactEmail: '',
    address: '',
    zaloUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [uploadingHero, setUploadingHero] = useState(false);
  const heroFileRef = useRef<HTMLInputElement | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      const data = (await adminFetch('/settings/general')) as Partial<SiteSettings> | null;
      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error(error);
      toast.error('Không tải được cài đặt');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const onHeroUpload = async (file?: File) => {
    if (!file) return;
    try {
      setUploadingHero(true);
      const url = await uploadAdminImage(file);
      setSettings((s) => ({ ...s, heroImageUrl: url }));
      toast.success('Đã upload ảnh nền Hero');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Upload thất bại');
    } finally {
      setUploadingHero(false);
      if (heroFileRef.current) heroFileRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/settings/general', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      toast.success('Đã lưu cài đặt hệ thống');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error(error instanceof Error ? error.message : 'Lỗi khi lưu cài đặt');
    }
  };

  if (loading) return <div>Đang tải cài đặt...</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <h2 className="text-xl font-semibold">Cài đặt website</h2>
      
      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Nội dung trang chủ (Hero Section)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Tiêu đề chính</Label>
              <Input 
                value={settings.heroTitle} 
                onChange={e => setSettings({ ...settings, heroTitle: e.target.value })} 
                placeholder="Kiệt Tác Nghỉ Dưỡng Nam Đà Nẵng"
              />
            </div>
            <div className="space-y-2">
              <Label>Tiêu đề phụ</Label>
              <Textarea 
                value={settings.heroSubtitle} 
                onChange={e => setSettings({ ...settings, heroSubtitle: e.target.value })} 
                placeholder="Khám phá không gian sống đẳng cấp..."
              />
            </div>
            <div className="space-y-2">
              <Label>Ảnh nền Hero trang chủ (URL hoặc upload)</Label>
              <div className="flex flex-wrap gap-2">
                <Input
                  value={settings.heroImageUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, heroImageUrl: e.target.value })}
                  placeholder="https://… hoặc /api/uploads/…"
                  className="min-w-[200px] flex-1"
                />
                <Button type="button" variant="outline" disabled={uploadingHero} onClick={() => heroFileRef.current?.click()}>
                  {uploadingHero ? 'Đang tải…' : 'Upload ảnh'}
                </Button>
              </div>
              <input
                ref={heroFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void onHeroUpload(e.target.files?.[0])}
              />
              <p className="text-xs text-slate-500">Để trống thì dùng ảnh mặc định. Trang từng dự án có ảnh Hero riêng trong CMS Trang dự án.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showHeroPrimaryButton !== false}
                  onChange={(e) => setSettings({ ...settings, showHeroPrimaryButton: e.target.checked })}
                />
                Hiện nút &quot;Khám phá&quot;
              </label>
              <label className="flex items-center gap-2 text-sm border rounded-md px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showHeroConsultButton !== false}
                  onChange={(e) => setSettings({ ...settings, showHeroConsultButton: e.target.checked })}
                />
                Hiện nút &quot;Tư vấn ngay&quot;
              </label>
            </div>
            <div className="space-y-2">
              <Label>Tiêu đề khối xem 360° (trang chủ)</Label>
              <Input
                value={settings.tour360Title ?? ''}
                onChange={(e) => setSettings({ ...settings, tour360Title: e.target.value })}
                placeholder="Tham quan 360°"
              />
            </div>
            <div className="space-y-2">
              <Label>Link tour 360° (https — trang chủ)</Label>
              <Input
                value={settings.tour360Url ?? ''}
                onChange={(e) => setSettings({ ...settings, tour360Url: e.target.value })}
                placeholder="https://my.matterport.com/show/?m=…"
              />
              <p className="text-xs text-slate-500">
                Dán link nhúng hoặc link xem công khai (Matterport, Kuula…). Khối iframe hiển thị giữa Hero và Tổng quan khi có link hợp lệ.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Thông tin liên hệ & Giới thiệu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Giới thiệu ngắn (Footer)</Label>
              <Textarea 
                value={settings.aboutUs} 
                onChange={e => setSettings({ ...settings, aboutUs: e.target.value })} 
                placeholder="Nhà phát triển bất động sản hàng đầu..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Hotline</Label>
                <Input value={settings.contactPhone} onChange={e => setSettings({ ...settings, contactPhone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email liên hệ</Label>
                <Input value={settings.contactEmail} onChange={e => setSettings({ ...settings, contactEmail: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Địa chỉ văn phòng</Label>
              <Input value={settings.address} onChange={e => setSettings({ ...settings, address: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Link Zalo (tư vấn nhanh)</Label>
              <Input
                value={settings.zaloUrl ?? ''}
                onChange={(e) => setSettings({ ...settings, zaloUrl: e.target.value })}
                placeholder="https://zalo.me/0901234567"
              />
              <p className="text-xs text-slate-500">
                Dùng cho nút &quot;Tư vấn ngay&quot; trên Hero và link Zalo trên menu. Để trống thì nút chuyển tới mục Liên hệ.
              </p>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full h-12 gap-2">
          <Save className="w-4 h-4" /> Lưu tất cả thay đổi
        </Button>
      </form>
    </div>
  );
}
