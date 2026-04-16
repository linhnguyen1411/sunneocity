import { SiteSettings } from '../types';
import { Building2, Facebook, Instagram, Youtube, ArrowUp } from 'lucide-react';

interface FooterProps {
  settings: SiteSettings | null;
}

export default function Footer({ settings }: FooterProps) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="bg-gradient-to-b from-sky-50 via-white to-blue-50/90 text-slate-700 pt-20 pb-10 border-t border-sky-200/70">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Building2 className="w-8 h-8 text-sky-600" />
              <span className="font-bold text-2xl tracking-tight text-slate-800">SUN PROPERTY</span>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              {settings?.aboutUs || 'Nhà phát triển bất động sản hàng đầu Việt Nam, kiến tạo những không gian sống đẳng cấp và bền vững tại Đà Nẵng.'}
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 hover:bg-sky-500 hover:text-white transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 hover:bg-sky-500 hover:text-white transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 hover:bg-sky-500 hover:text-white transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6 text-slate-800">Liên kết nhanh</h4>
            <ul className="space-y-4 text-slate-600 text-sm">
              <li>
                <a href="#overview" className="hover:text-sky-600 transition-colors">
                  Tổng quan dự án
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-sky-600 transition-colors">
                  Vị trí đắc địa
                </a>
              </li>
              <li>
                <a href="#legal" className="hover:text-sky-600 transition-colors">
                  Pháp lý minh bạch
                </a>
              </li>
              <li>
                <a href="#payment" className="hover:text-sky-600 transition-colors">
                  Tiến độ thanh toán
                </a>
              </li>
              <li>
                <a href="#calculator" className="hover:text-sky-600 transition-colors">
                  Tính lãi vay
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6 text-slate-800">Dự án trọng điểm</h4>
            <ul className="space-y-4 text-slate-600 text-sm">
              <li>
                <a href="#" className="hover:text-sky-600 transition-colors">
                  Sun Riverpolis
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-sky-600 transition-colors">
                  Sun Cosmo Residence
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-sky-600 transition-colors">
                  Sunneva Island
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-sky-600 transition-colors">
                  Khu đô thị Nam Hòa Xuân
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6 text-slate-800">Thông tin liên hệ</h4>
            <ul className="space-y-4 text-slate-600 text-sm">
              <li className="flex items-start gap-3">
                <span className="text-sky-600 font-bold">A:</span>
                <span>{settings?.address || 'Khu vực Nam Đà Nẵng, Việt Nam'}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-sky-600 font-bold">P:</span>
                <span>{settings?.contactPhone || '0905 123 456'}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-sky-600 font-bold">E:</span>
                <span>{settings?.contactEmail || 'info@sunproperty.vn'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-10 border-t border-sky-200/80 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} Sun Property. All rights reserved. Designed for excellence.
          </p>
          <button
            onClick={scrollToTop}
            className="group flex items-center gap-2 text-xs text-slate-600 hover:text-sky-600 transition-colors"
          >
            Về đầu trang <ArrowUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>
    </footer>
  );
}
