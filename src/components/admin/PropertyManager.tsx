import { useState, useEffect, useCallback, useRef } from 'react';
import { adminFetch, uploadAdminFile, uploadAdminImage } from '../../lib/api';
import { Property, type OverviewCategory, type OverviewPayload, type PropertyLegalType, type PropertyType } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function inferTypeFromCategory(category?: OverviewCategory): PropertyType {
  if (!category) return 'house';
  const hay = normalizeText(`${category.slug} ${category.name}`);
  if (hay.includes('apartment') || hay.includes('chung cu') || hay.includes('can ho')) return 'apartment';
  if (hay.includes('land') || hay.includes('dat nen')) return 'land';
  if (hay.includes('kho xuong') || hay.includes('warehouse')) return 'warehouse';
  if (hay.includes('dat pho') || hay.includes('shophouse')) return 'shophouse';
  return 'house';
}

function inferTypeFromForm(category: OverviewCategory | undefined, formData: Partial<Property>): PropertyType {
  const categoryType = inferTypeFromCategory(category);
  if (categoryType !== 'house') return categoryType;

  const text = normalizeText(`${formData.name || ''} ${formData.description || ''}`);
  if (text.includes('kho') || text.includes('xuong') || text.includes('kho xuong') || text.includes('nha xuong')) {
    return 'warehouse';
  }
  if (text.includes('shophouse') || text.includes('dat pho') || text.includes('shop house')) {
    return 'shophouse';
  }
  return 'house';
}

function normalizeImagesValue(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((x) => String(x || '').trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map((x) => x.trim()).filter(Boolean);
  return [];
}

const LEGAL_TYPE_OPTIONS: { value: PropertyLegalType; label: string }[] = [
  { value: 'so_do', label: 'Sổ đỏ' },
  { value: 'so_hong', label: 'Sổ hồng' },
  { value: 'du_an', label: 'Pháp lý dự án' },
  { value: 'giay_to_tay', label: 'Giấy tờ tay' },
  { value: 'khac', label: 'Khác' },
];

export default function PropertyManager() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [overviewCategories, setOverviewCategories] = useState<OverviewCategory[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  // Prevent Dialog from closing while native file picker is open (Radix UI focus management issue)
  const [filePickerOpen, setFilePickerOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Property>>({
    name: '',
    type: 'apartment',
    description: '',
    location: '',
    googleMapUrl: '',
    legalType: 'so_do',
    legalInfo: '',
    paymentEnabled: true,
    paymentProcessImageUrl: '',
    showExtraInfo: true,
    showQuoteButton: true,
    quoteFileUrl: '',
    quoteFileName: '',
    price: 0,
    status: 'available',
    featured: false,
    images: [],
    videoUrl: '',
  });
  const paymentProcessRef = useRef<HTMLInputElement | null>(null);
  const [uploadingPaymentProcess, setUploadingPaymentProcess] = useState(false);
  const quoteFileRef = useRef<HTMLInputElement | null>(null);
  const [uploadingQuoteFile, setUploadingQuoteFile] = useState(false);
  const productImagesRef = useRef<HTMLInputElement | null>(null);
  const [uploadingProductImages, setUploadingProductImages] = useState(false);

  // Open a hidden file input while preventing the Dialog from closing due to
  // Radix UI's focus management (Dialog detects blur when native file picker opens).
  const openFilePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    setFilePickerOpen(true);
    const onWindowFocus = () => {
      // Native file picker closed — restore after a tick so onChange can fire first
      setTimeout(() => setFilePickerOpen(false), 200);
      window.removeEventListener('focus', onWindowFocus);
    };
    window.addEventListener('focus', onWindowFocus);
    ref.current?.click();
  };

  const loadProperties = useCallback(async () => {
    try {
      const list = (await adminFetch('/properties')) as Property[];
      setProperties(list);
    } catch (error) {
      console.error(error);
      toast.error('Không tải được danh sách sản phẩm');
    }
  }, []);

  const loadOverviewCategories = useCallback(async () => {
    try {
      const data = (await adminFetch('/overview')) as OverviewPayload;
      setOverviewCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (error) {
      console.error(error);
      toast.error('Không tải được danh mục tổng quan');
    }
  }, []);

  useEffect(() => {
    void loadProperties();
    void loadOverviewCategories();
  }, [loadOverviewCategories, loadProperties]);

  const handleOpenDialog = (property?: Property) => {
    if (property) {
      setEditingProperty(property);
      setFormData({ ...property, images: normalizeImagesValue(property.images) });
    } else {
      setEditingProperty(null);
      setFormData({
        name: '',
        type: 'apartment',
        description: '',
        location: '',
        googleMapUrl: '',
        legalType: 'so_do',
        legalInfo: '',
        paymentEnabled: true,
        paymentSchedule: '',
        paymentProcessImageUrl: '',
        showExtraInfo: true,
        showQuoteButton: true,
        quoteFileUrl: '',
        quoteFileName: '',
        price: 0,
        status: 'available',
        featured: false,
        images: [],
        videoUrl: '',
        categorySlug: '',
      });
    }
    setIsDialogOpen(true);
  };

  const onUploadPaymentProcess = async (file?: File) => {
    if (!file) return;
    try {
      setUploadingPaymentProcess(true);
      const url = await uploadAdminImage(file);
      setFormData((prev) => ({ ...prev, paymentProcessImageUrl: url }));
      toast.success('Đã upload ảnh quy trình thanh toán');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload thất bại');
    } finally {
      setUploadingPaymentProcess(false);
      if (paymentProcessRef.current) paymentProcessRef.current.value = '';
    }
  };

  const onUploadQuoteFile = async (file?: File) => {
    if (!file) return;
    try {
      setUploadingQuoteFile(true);
      const uploaded = await uploadAdminFile(file);
      setFormData((prev) => ({ ...prev, quoteFileUrl: uploaded.url, quoteFileName: uploaded.name }));
      toast.success('Đã upload file báo giá');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload file thất bại');
    } finally {
      setUploadingQuoteFile(false);
      if (quoteFileRef.current) quoteFileRef.current.value = '';
    }
  };

  const onUploadProductImages = async (files?: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      setUploadingProductImages(true);
      const uploaded = await Promise.all(Array.from(files).map((file) => uploadAdminImage(file)));
      setFormData((prev) => {
        const current = Array.isArray(prev.images) ? prev.images : [];
        return { ...prev, images: [...current, ...uploaded] };
      });
      toast.success(`Đã upload ${uploaded.length} ảnh sản phẩm`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload ảnh thất bại');
    } finally {
      setUploadingProductImages(false);
      if (productImagesRef.current) productImagesRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedCategory = overviewCategories.find((item) => item.slug === formData.categorySlug);
      const payload: Partial<Property> = {
        ...formData,
        images: normalizeImagesValue(formData.images),
        type: inferTypeFromForm(selectedCategory, formData),
      };
      if (editingProperty) {
        await adminFetch(`/properties/${editingProperty.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        toast.success('Cập nhật sản phẩm thành công');
      } else {
        await adminFetch('/properties', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast.success('Thêm sản phẩm mới thành công');
      }
      setIsDialogOpen(false);
      await loadProperties();
    } catch (error) {
      console.error('Error saving property:', error);
      toast.error(error instanceof Error ? error.message : 'Có lỗi xảy ra khi lưu sản phẩm');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      try {
        await adminFetch(`/properties/${id}`, { method: 'DELETE' });
        toast.success('Đã xóa sản phẩm');
        await loadProperties();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Lỗi khi xóa sản phẩm');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Quản lý sản phẩm ({properties.length})</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" /> Thêm sản phẩm
            </Button>
          </DialogTrigger>
          <DialogContent
            className="max-w-2xl max-h-[90vh] overflow-y-auto"
            onPointerDownOutside={(e) => {
              if (filePickerOpen || uploadingQuoteFile || uploadingPaymentProcess || uploadingProductImages) {
                e.preventDefault();
              }
            }}
            onInteractOutside={(e) => {
              if (filePickerOpen || uploadingQuoteFile || uploadingPaymentProcess || uploadingProductImages) {
                e.preventDefault();
              }
            }}
          >
            <DialogHeader>
              <DialogTitle>{editingProperty ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tên sản phẩm *</Label>
                  <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>Danh mục hiển thị</Label>
                  <Select
                    value={formData.categorySlug || undefined}
                    onValueChange={(slug) => {
                      const matched = overviewCategories.find((item) => item.slug === slug);
                      setFormData({
                        ...formData,
                        categorySlug: slug,
                        type: inferTypeFromCategory(matched),
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn danh mục CMS" />
                    </SelectTrigger>
                    <SelectContent>
                      {overviewCategories.map((cat) => (
                        <SelectItem key={cat.id || cat.slug} value={cat.slug}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Mô tả chi tiết</Label>
                <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="min-h-[100px]" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Vị trí</Label>
                  <Input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Giá (Tỷ VNĐ)</Label>
                  <Input type="number" step="0.1" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Google Maps (link nhúng hoặc link địa điểm)</Label>
                <Input
                  value={formData.googleMapUrl || ''}
                  onChange={(e) => setFormData({ ...formData, googleMapUrl: e.target.value })}
                  placeholder="Dán link Embed từ Google Maps (hoặc link map thường / tên địa điểm)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pháp lý</Label>
                  <Select
                    value={(formData.legalType || 'so_do') as PropertyLegalType}
                    onValueChange={(v: PropertyLegalType) => setFormData({ ...formData, legalType: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LEGAL_TYPE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Thông tin pháp lý chi tiết</Label>
                  <Input
                    value={formData.legalInfo || ''}
                    onChange={(e) => setFormData({ ...formData, legalInfo: e.target.value })}
                    placeholder="VD: Sổ hồng riêng, công chứng sang tên ngay"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Trạng thái</Label>
                  <Select value={formData.status} onValueChange={(v: any) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Đang bán</SelectItem>
                      <SelectItem value="sold">Đã bán</SelectItem>
                      <SelectItem value="coming_soon">Sắp ra mắt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 pt-8">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.featured}
                    onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="featured">Sản phẩm nổi bật (Hiện ở trang chủ)</Label>
                </div>
              </div>

              <div className="space-y-3 border rounded-md p-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={formData.paymentEnabled !== false}
                    onChange={(e) => setFormData({ ...formData, paymentEnabled: e.target.checked })}
                  />
                  Có hiển thị phần thanh toán cho sản phẩm này
                </label>

                {formData.paymentEnabled !== false ? (
                  <>
                    <div className="space-y-2">
                      <Label>Nội dung thanh toán</Label>
                      <Textarea
                        value={formData.paymentSchedule || ''}
                        onChange={(e) => setFormData({ ...formData, paymentSchedule: e.target.value })}
                        placeholder="VD: Cọc 50 triệu, thanh toán 30% trong 7 ngày..."
                        className="min-h-[80px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Ảnh quy trình thanh toán (upload/URL)</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.paymentProcessImageUrl || ''}
                          onChange={(e) => setFormData({ ...formData, paymentProcessImageUrl: e.target.value })}
                          placeholder="https://... hoặc upload ảnh quy trình"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploadingPaymentProcess}
                          onClick={() => openFilePicker(paymentProcessRef)}
                        >
                          {uploadingPaymentProcess ? 'Đang tải...' : 'Upload'}
                        </Button>
                      </div>
                      <input
                        ref={paymentProcessRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => void onUploadPaymentProcess(e.target.files?.[0])}
                      />
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">Đã tắt phần thanh toán cho sản phẩm này.</p>
                )}
              </div>

              <div className="space-y-3 border rounded-md p-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={formData.showQuoteButton !== false}
                    onChange={(e) => setFormData({ ...formData, showQuoteButton: e.target.checked })}
                  />
                  Hiển thị nút &quot;Nhận báo giá chi tiết&quot;
                </label>
                {formData.showQuoteButton !== false ? (
                  <div className="space-y-2">
                    <Label>File báo giá (upload/URL)</Label>
                    <div className="flex gap-2">
                      <Input
                        value={formData.quoteFileUrl || ''}
                        onChange={(e) => setFormData({ ...formData, quoteFileUrl: e.target.value })}
                        placeholder="https://... hoặc upload file .pdf/.docx/.xlsx"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={uploadingQuoteFile}
                        onClick={() => openFilePicker(quoteFileRef)}
                      >
                        {uploadingQuoteFile ? 'Đang tải...' : 'Upload'}
                      </Button>
                    </div>
                    <Input
                      value={formData.quoteFileName || ''}
                      onChange={(e) => setFormData({ ...formData, quoteFileName: e.target.value })}
                      placeholder="Tên file hiển thị (ví dụ: Bang-gia-du-an.pdf)"
                    />
                    <input
                      ref={quoteFileRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => void onUploadQuoteFile(e.target.files?.[0])}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Đã tắt nút nhận báo giá cho sản phẩm này.</p>
                )}
              </div>

              <div className="space-y-3 border rounded-md p-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={formData.showExtraInfo !== false}
                    onChange={(e) => setFormData({ ...formData, showExtraInfo: e.target.checked })}
                  />
                  Hiển thị khối &quot;Thông tin thêm&quot; trong popup chi tiết
                </label>
              </div>

              <div className="space-y-2">
                <Label>URL Hình ảnh (Phân cách bằng dấu phẩy)</Label>
                <div className="flex gap-2">
                  <Input 
                    value={formData.images?.join(', ')} 
                    onChange={e => setFormData({ ...formData, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} 
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingProductImages}
                    onClick={() => openFilePicker(productImagesRef)}
                  >
                    {uploadingProductImages ? 'Đang tải...' : 'Upload ảnh'}
                  </Button>
                </div>
                <input
                  ref={productImagesRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void onUploadProductImages(e.target.files)}
                />
                {formData.images?.length ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {formData.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative group rounded-md overflow-hidden border border-slate-200 bg-slate-50"
                      >
                        <img
                          src={url}
                          alt={`Ảnh ${idx + 1}`}
                          className="w-full h-20 object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          className="absolute top-1 right-1 text-xs px-2 py-1 rounded bg-black/65 text-white hover:bg-black/80"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              images: normalizeImagesValue(prev.images).filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label>URL Video (Youtube/Vimeo)</Label>
                <Input value={formData.videoUrl} onChange={e => setFormData({ ...formData, videoUrl: e.target.value })} />
              </div>

              <Button type="submit" className="w-full">
                {editingProperty ? 'Cập nhật' : 'Lưu sản phẩm'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((prop) => (
          <Card key={prop.id} className="overflow-hidden">
            <div className="aspect-video relative bg-slate-100">
              {normalizeImagesValue(prop.images)[0] ? (
                <img
                  src={normalizeImagesValue(prop.images)[0]}
                  alt={prop.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400">
                  <ImageIcon className="w-8 h-8" />
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-1">
                {prop.featured && <Badge className="bg-amber-500">Nổi bật</Badge>}
                {prop.categorySlug && (
                  <Badge variant="outline" className="bg-white/90">
                    {overviewCategories.find((cat) => cat.slug === prop.categorySlug)?.name || prop.categorySlug}
                  </Badge>
                )}
              </div>
            </div>
            <CardHeader className="p-4">
              <CardTitle className="text-lg truncate">{prop.name}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">{prop.location || 'Chưa cập nhật vị trí'}</span>
                <span className="font-bold text-sky-600">{prop.price ? `${prop.price} tỷ` : 'Liên hệ'}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => handleOpenDialog(prop)}>
                  <Pencil className="w-3 h-3" /> Sửa
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-1 text-red-600 hover:text-red-700" onClick={() => handleDelete(prop.id)}>
                  <Trash2 className="w-3 h-3" /> Xóa
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
