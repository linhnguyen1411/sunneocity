export type PropertyType = 'apartment' | 'land' | 'house' | 'shophouse' | 'warehouse';
export type PropertyStatus = 'available' | 'sold' | 'coming_soon';
export type PropertyLegalType = 'so_do' | 'so_hong' | 'du_an' | 'giay_to_tay' | 'khac';

export interface Property {
  id: string;
  name: string;
  type: PropertyType;
  categorySlug?: string;
  description: string;
  location?: string;
  googleMapUrl?: string;
  legalType?: PropertyLegalType;
  legalInfo?: string;
  paymentEnabled?: boolean;
  paymentSchedule?: string;
  paymentProcessImageUrl?: string;
  showExtraInfo?: boolean;
  showQuoteButton?: boolean;
  quoteFileUrl?: string;
  quoteFileName?: string;
  price?: number;
  images?: string[];
  videoUrl?: string;
  status?: PropertyStatus;
  featured?: boolean;
  updatedAt?: any;
}

export interface ContactRequest {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message?: string;
  propertyId?: string;
  createdAt: any;
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  /** Ảnh nền Hero trang chủ (URL hoặc /api/uploads/…). Trang dự án dùng ảnh trong CMS trang dự án. */
  heroImageUrl?: string;
  /** Bật/tắt nút chính (Khám phá / Tổng quan) trên Hero. */
  showHeroPrimaryButton?: boolean;
  /** Bật/tắt nút "Tư vấn ngay" trên Hero. */
  showHeroConsultButton?: boolean;
  /** Link nhúng/xem tour 360° (https), hiển thị khối iframe trên trang chủ. */
  tour360Url?: string;
  tour360Title?: string;
  aboutUs: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  /** Link chat Zalo, ví dụ https://zalo.me/0901234567 */
  zaloUrl?: string;
}

export interface OverviewMeta {
  sectionTitle: string;
  sectionSubtitle: string;
}

export interface OverviewCategory {
  id: string;
  slug: string;
  name: string;
  countLabel: string;
  description: string;
  imageUrl: string;
  iconKey: string;
  sortOrder: number;
  contentType: 'project_article' | 'real_estate_products';
  detailBody: string;
  updatedAt?: unknown;
}

export interface OverviewPayload {
  meta: OverviewMeta;
  categories: OverviewCategory[];
}

export interface LocationHighlight {
  iconKey: string;
  title: string;
  desc: string;
}

export interface LocationPageContent {
  badge: string;
  title: string;
  intro: string;
  imageUrl: string;
  highlights: LocationHighlight[];
}

export interface LegalCard {
  iconKey: string;
  title: string;
  subtitle: string;
}

export interface LegalPageContent {
  kicker: string;
  title: string;
  intro: string;
  points: string[];
  cards: LegalCard[];
}

export interface PaymentStep {
  iconKey: string;
  title: string;
  desc: string;
}

export interface PaymentPageContent {
  title: string;
  intro: string;
  steps: PaymentStep[];
  promoTitle: string;
  promoText: string;
  promoCta: string;
}

export type ProjectPageSectionKey =
  | 'overview'
  | 'tour360'
  | 'location'
  | 'legal'
  | 'payment'
  | 'calculator'
  | 'contact'
  | 'products';

export interface ProjectPageCustomSection {
  id: string;
  title: string;
  body: string;
  enabled: boolean;
  sortOrder: number;
}

/** Nội dung & bật/tắt section cho từng trang /du-an/:slug */
export interface ProjectPageDisplay {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  /** Bật/tắt riêng nút chính trên Hero cho trang này. */
  showHeroPrimaryButton?: boolean;
  /** Bật/tắt riêng nút tư vấn trên Hero cho trang này. */
  showHeroConsultButton?: boolean;
  /** Link tour 360° (https), nhúng iframe khi bật section. */
  tour360Url?: string;
  tour360Title?: string;
  /** Thứ tự hiển thị section tiêu chuẩn trên trang dự án. */
  sectionOrder?: ProjectPageSectionKey[];
  sectionVisibility: Record<ProjectPageSectionKey, boolean>;
  customSections: ProjectPageCustomSection[];
  location: LocationPageContent;
  legal: LegalPageContent;
  payment: PaymentPageContent;
}

export interface PublicProjectPayload {
  category: OverviewCategory;
  page: ProjectPageDisplay;
}

/** Trang chủ: hiển thị khối nào (ngoài Hero). */
export interface LandingHomeLayout {
  showOverview: boolean;
  showFeatured: boolean;
  showContact: boolean;
}
