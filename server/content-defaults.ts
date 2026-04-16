/** Giá trị mặc định khi DB chưa có bản ghi (đồng bộ với UI cũ). */
export const defaultOverviewMeta = {
  sectionTitle: 'Tổng Quan Dự Án',
  sectionSubtitle:
    'Sun Property mang đến những sản phẩm bất động sản đa dạng, tọa lạc tại những vị trí đắc địa nhất khu vực Nam Đà Nẵng.',
};

export const defaultOverviewCategories = [
  {
    slug: 'apartment',
    name: 'Chung cư cao cấp',
    count_label: '12 Tòa',
    description:
      'Hệ thống 12 tòa chung cư thuộc 3 dự án trọng điểm với thiết kế hiện đại, tầm nhìn panorama.',
    image_url: 'https://picsum.photos/seed/apartment/800/600',
    icon_key: 'building2',
    sort_order: 0,
    content_type: 'project_article',
    detail_body:
      'Trang chi tiết dùng để viết bài phân tích dự án căn hộ: tổng quan quy mô, vị trí, pháp lý, tiến độ, tiện ích và tiềm năng đầu tư.',
  },
  {
    slug: 'land',
    name: 'Đất nền dự án',
    count_label: '700 Lô',
    description: '700 lô đất nền sổ đỏ trao tay, hạ tầng hoàn thiện, tiềm năng tăng giá vượt trội.',
    image_url: 'https://picsum.photos/seed/land/800/600',
    icon_key: 'map',
    sort_order: 1,
    content_type: 'project_article',
    detail_body:
      'Trang chi tiết dùng để viết bài về dự án đất nền: quy hoạch, hạ tầng, pháp lý sổ đỏ, lộ trình tăng giá và chính sách thanh toán.',
  },
  {
    slug: 'house',
    name: 'Nhà phố & Biệt thự',
    count_label: 'Đa dạng',
    description: 'Các căn nhà phố, biệt thự đơn lập và song lập với không gian sống xanh, yên bình.',
    image_url: 'https://picsum.photos/seed/house/800/600',
    icon_key: 'home',
    sort_order: 2,
    content_type: 'real_estate_products',
    detail_body:
      'Trang chi tiết dùng để giới thiệu sản phẩm bất động sản: nhà, đất, kho xưởng, shophouse... theo nhu cầu mua ở hoặc đầu tư.',
  },
];

export const defaultLocationPage = {
  badge: 'Vị trí đắc địa',
  title: 'Tâm Điểm Kết Nối Nam Đà Nẵng',
  intro:
    'Các dự án của Sun Property tọa lạc tại khu vực phía Nam Đà Nẵng - nơi đang được quy hoạch trở thành trung tâm đô thị mới hiện đại, năng động. Với lợi thế tiếp giáp các dòng sông lớn và bờ biển tuyệt đẹp, đây là tọa độ vàng cho cả an cư và đầu tư.',
  imageUrl: 'https://picsum.photos/seed/map/1000/1000',
  highlights: [
    {
      iconKey: 'compass',
      title: 'Vị trí chiến lược',
      desc: 'Nằm tại cửa ngõ phía Nam Đà Nẵng, kết nối trực tiếp với các trục đường huyết mạch.',
    },
    {
      iconKey: 'wind',
      title: 'Không gian xanh',
      desc: 'Gần sông, gần biển, mang lại bầu không khí trong lành và phong thủy vượng khí.',
    },
    {
      iconKey: 'navigation',
      title: 'Kết nối vùng',
      desc: 'Chỉ 15 phút đến sân bay, 10 phút đến trung tâm thành phố và các khu du lịch nổi tiếng.',
    },
  ],
};

export const defaultLegalPage = {
  kicker: 'Pháp lý dự án',
  title: 'An Tâm Đầu Tư Với Pháp Lý Minh Bạch',
  intro:
    'Chúng tôi cam kết mang đến những sản phẩm có pháp lý hoàn thiện nhất. Mọi quy trình từ đặt chỗ đến bàn giao sổ đỏ đều được thực hiện chuyên nghiệp, đúng quy định pháp luật.',
  points: [
    'Quy hoạch 1/500 đã được phê duyệt chính thức.',
    'Giấy phép xây dựng đầy đủ cho từng phân khu.',
    'Sổ đỏ lâu dài, pháp lý minh bạch 100%.',
    'Hỗ trợ thủ tục chuyển nhượng nhanh chóng.',
  ],
  cards: [
    { iconKey: 'file-text', title: 'Quy hoạch 1/500', subtitle: 'Đã phê duyệt' },
    { iconKey: 'shield-check', title: 'Sổ đỏ lâu dài', subtitle: 'Sở hữu vĩnh viễn' },
  ],
};

export const defaultPaymentPage = {
  title: 'Tiến Độ Thanh Toán',
  intro:
    'Linh hoạt và tối ưu dòng tiền với nhiều phương thức thanh toán hấp dẫn, hỗ trợ vay vốn ngân hàng lên đến 70%.',
  steps: [
    { iconKey: 'wallet', title: 'Đặt chỗ', desc: '50 - 100 triệu VNĐ/sản phẩm' },
    { iconKey: 'file-text', title: 'Hợp đồng', desc: 'Thanh toán 15% - 30% giá trị' },
    { iconKey: 'calendar-days', title: 'Tiến độ', desc: 'Thanh toán theo đợt (5% - 10%)' },
    { iconKey: 'credit-card', title: 'Bàn giao', desc: 'Thanh toán phần còn lại & nhận nhà' },
  ],
  promoTitle: 'Ưu đãi đặc biệt khi thanh toán sớm',
  promoText: 'Chiết khấu lên đến 10% khi khách hàng thanh toán nhanh 95% giá trị sản phẩm.',
  promoCta: 'Nhận bảng giá chi tiết',
};

/** Trang chủ: bật/tắt khối hiển thị (không gồm Hero — luôn có). */
export const defaultLandingHome = {
  showOverview: true,
  showFeatured: false,
  showContact: true,
};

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

/** Nội dung & bố cục từng trang dự án (/du-an/:slug). */
export function buildDefaultProjectPageDisplay(categoryName: string) {
  return {
    heroTitle: categoryName,
    heroSubtitle: 'Khám phá thông tin dự án: tổng quan, vị trí, pháp lý và tiến độ thanh toán.',
    heroImageUrl: '',
    showHeroPrimaryButton: true,
    showHeroConsultButton: true,
    tour360Url: '',
    tour360Title: 'Tham quan 360°',
    sectionOrder: [
      'overview',
      'tour360',
      'location',
      'legal',
      'payment',
      'calculator',
      'contact',
      'products',
    ] as ProjectPageSectionKey[],
    sectionVisibility: {
      overview: true,
      tour360: true,
      location: true,
      legal: true,
      payment: true,
      calculator: true,
      contact: true,
      products: true,
    } as Record<ProjectPageSectionKey, boolean>,
    customSections: [] as ProjectPageCustomSection[],
    location: { ...defaultLocationPage },
    legal: { ...defaultLegalPage },
    payment: { ...defaultPaymentPage },
  };
}
