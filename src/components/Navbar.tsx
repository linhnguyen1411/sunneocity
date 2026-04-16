import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Building2, Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { OverviewCategory } from '../types';

export type NavbarMode = 'home' | 'project';

interface NavbarProps {
  mode?: NavbarMode;
  /** Danh mục dự án cho menu “Dự án” (trang chủ). */
  projectCategories?: OverviewCategory[] | null;
  /** Liên kết neo trên cùng một trang (trang chủ hoặc trang dự án). */
  sectionAnchors?: { name: string; href: string }[];
  /** Link Zalo (cài đặt chung), mở tab mới. */
  zaloUrl?: string | null;
}

const HOME_DEFAULT_ANCHORS = [
  { name: 'Tổng quan', href: '#overview' },
  { name: 'Sản phẩm nổi bật', href: '#featured' },
  { name: 'Liên hệ', href: '#contact' },
];

function zaloHref(raw: string): string {
  const t = raw.trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  if (t.startsWith('//')) return `https:${t}`;
  return `https://${t}`;
}

export default function Navbar({
  mode = 'home',
  projectCategories,
  sectionAnchors,
  zaloUrl,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const anchors = sectionAnchors?.length ? sectionAnchors : mode === 'home' ? HOME_DEFAULT_ANCHORS : [];
  const projectLinks = (projectCategories || []).filter((c) => c.slug);

  const scrolled = isScrolled;
  const zalo = zaloUrl?.trim() ? zaloHref(zaloUrl) : '';

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          <Building2 className={`w-8 h-8 ${scrolled ? 'text-sky-600' : 'text-white'}`} />
          <span className={`font-bold text-2xl tracking-tight ${scrolled ? 'text-slate-800' : 'text-white'}`}>
            SUN PROPERTY
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {mode === 'project' && (
            <Link
              to="/"
              className={`text-sm font-medium ${scrolled ? 'text-slate-600 hover:text-sky-600' : 'text-white/90 hover:text-white'}`}
            >
              Trang chủ
            </Link>
          )}
          {anchors.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className={`text-sm font-medium transition-colors ${
                scrolled ? 'text-slate-600 hover:text-sky-600' : 'text-white/90 hover:text-white'
              }`}
            >
              {link.name}
            </a>
          ))}
          {mode === 'home' && projectLinks.length > 0 && (
            <div
              className="relative"
              onMouseEnter={() => setProjectsOpen(true)}
              onMouseLeave={() => setProjectsOpen(false)}
            >
              <button
                type="button"
                className={`flex items-center gap-1 text-sm font-medium ${
                  scrolled ? 'text-slate-600 hover:text-sky-600' : 'text-white/90 hover:text-white'
                }`}
              >
                Dự án <ChevronDown className="w-4 h-4" />
              </button>
              {projectsOpen && (
                <div className="absolute top-full left-0 pt-2 min-w-[220px]">
                  <div className="rounded-lg border border-sky-100 bg-white shadow-lg py-2">
                    {projectLinks.map((c) => (
                      <Link
                        key={c.id || c.slug}
                        to={`/du-an/${c.slug}`}
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-700"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-2">
            {zalo ? (
              <Button
                asChild
                variant="outline"
                size="sm"
                className={
                  scrolled
                    ? 'border-sky-200 text-sky-700 bg-white hover:bg-sky-50'
                    : 'border-white/50 text-white bg-white/15 hover:bg-white/25 backdrop-blur-sm'
                }
              >
                <a href={zalo} target="_blank" rel="noopener noreferrer">
                  Zalo
                </a>
              </Button>
            ) : null}
            <Button
              asChild
              className={
                scrolled
                  ? 'bg-sky-500 hover:bg-sky-600 text-white border-0 shadow-md shadow-sky-200/50'
                  : 'bg-white text-sky-600 hover:bg-sky-50 border-0 shadow-md'
              }
            >
              <a href="#contact">Liên hệ ngay</a>
            </Button>
          </div>
        </div>

        <button type="button" className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? (
            <X className={scrolled ? 'text-slate-800' : 'text-white'} />
          ) : (
            <Menu className={scrolled ? 'text-slate-800' : 'text-white'} />
          )}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-lg p-6 md:hidden flex flex-col gap-3"
          >
            {mode === 'project' && (
              <Link
                to="/"
                className="text-lg font-medium text-slate-800 border-b border-sky-100 pb-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Trang chủ
              </Link>
            )}
            {anchors.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-lg font-medium text-slate-800 border-b border-sky-100 pb-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            {mode === 'home' &&
              projectLinks.map((c) => (
                <Link
                  key={c.id || c.slug}
                  to={`/du-an/${c.slug}`}
                  className="text-lg font-medium text-slate-800 border-b border-sky-100 pb-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {c.name}
                </Link>
              ))}
            {zalo ? (
              <Button asChild variant="outline" className="w-full border-sky-200 text-sky-700">
                <a href={zalo} target="_blank" rel="noopener noreferrer" onClick={() => setIsMobileMenuOpen(false)}>
                  Chat Zalo
                </a>
              </Button>
            ) : null}
            <Button asChild className="w-full bg-sky-500 hover:bg-sky-600 text-white border-0">
              <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>
                Liên hệ ngay
              </a>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
