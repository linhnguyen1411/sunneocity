import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import VirtualTourSection from '../components/VirtualTourSection';
import ProjectOverview from '../components/ProjectOverview';
import ContactForm from '../components/ContactForm';
import Footer from '../components/Footer';
import {
  fetchPublicFeaturedProperties,
  fetchPublicGeneralSettings,
  fetchPublicLandingHome,
  fetchPublicOverview,
} from '../lib/api';
import { Property, SiteSettings, type LandingHomeLayout, type OverviewCategory, type OverviewMeta } from '../types';
import { useSeoMeta, DEFAULT_DESCRIPTION, DEFAULT_KEYWORDS, BASE_URL } from '../lib/seo';

function normalizeSettings(raw: Record<string, unknown>): SiteSettings {
  const showHeroPrimaryButton =
    typeof raw.showHeroPrimaryButton === 'boolean' ? raw.showHeroPrimaryButton : true;
  const showHeroConsultButton =
    typeof raw.showHeroConsultButton === 'boolean' ? raw.showHeroConsultButton : true;
  return {
    heroTitle: String(raw.heroTitle ?? ''),
    heroSubtitle: String(raw.heroSubtitle ?? ''),
    heroImageUrl: String(raw.heroImageUrl ?? '').trim() || undefined,
    showHeroPrimaryButton,
    showHeroConsultButton,
    tour360Url: String(raw.tour360Url ?? '').trim() || undefined,
    tour360Title: String(raw.tour360Title ?? '').trim() || undefined,
    aboutUs: String(raw.aboutUs ?? ''),
    contactPhone: String(raw.contactPhone ?? ''),
    contactEmail: String(raw.contactEmail ?? ''),
    address: String(raw.address ?? ''),
    zaloUrl: String(raw.zaloUrl ?? '').trim() || undefined,
  };
}

const defaultLandingLayout: LandingHomeLayout = {
  showOverview: true,
  showFeatured: false,
  showContact: true,
};

type LandingBootstrapData = {
  propsRaw: unknown;
  genRaw: Record<string, unknown>;
  overviewRaw: { meta?: OverviewMeta; categories?: OverviewCategory[] } | null;
  layoutRaw: LandingHomeLayout;
};

let landingBootstrapPromise: Promise<LandingBootstrapData> | null = null;

function loadLandingBootstrap(): Promise<LandingBootstrapData> {
  if (!landingBootstrapPromise) {
    landingBootstrapPromise = Promise.all([
      fetchPublicFeaturedProperties(),
      fetchPublicGeneralSettings(),
      fetchPublicOverview(),
      fetchPublicLandingHome().catch(() => defaultLandingLayout),
    ])
      .then(([propsRaw, genRaw, overviewRaw, layoutRaw]) => ({
        propsRaw,
        genRaw,
        overviewRaw: (overviewRaw as LandingBootstrapData['overviewRaw']) || null,
        layoutRaw: { ...defaultLandingLayout, ...(layoutRaw as LandingHomeLayout) },
      }))
      .catch((err) => {
        landingBootstrapPromise = null;
        throw err;
      });
  }
  return landingBootstrapPromise;
}

export default function LandingPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [overviewMeta, setOverviewMeta] = useState<OverviewMeta | null>(null);
  const [overviewCategories, setOverviewCategories] = useState<OverviewCategory[] | null>(null);
  const [layout, setLayout] = useState<LandingHomeLayout>(defaultLandingLayout);

  useSeoMeta({
    title: 'Fours Tower – Tháp Bốn Mùa | Bất Động Sản Nam Đà Nẵng',
    description: settings?.heroSubtitle?.trim()
      ? `${settings.heroSubtitle.trim()} – ${DEFAULT_DESCRIPTION}`
      : DEFAULT_DESCRIPTION,
    keywords: DEFAULT_KEYWORDS,
    ogImage: settings?.heroImageUrl?.trim() || undefined,
    canonical: `${BASE_URL}/`,
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const { propsRaw, genRaw, overviewRaw, layoutRaw } = await loadLandingBootstrap();
        if (cancelled) return;
        setProperties(Array.isArray(propsRaw) ? (propsRaw as Property[]) : []);
        if (genRaw && typeof genRaw === 'object' && Object.keys(genRaw).length > 0) {
          setSettings(normalizeSettings(genRaw));
        }
        if (overviewRaw?.meta) {
          setOverviewMeta(overviewRaw.meta as OverviewMeta);
        }
        if (overviewRaw?.categories?.length) {
          setOverviewCategories(overviewRaw.categories);
        }
        setLayout(layoutRaw);
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const homeAnchors: { name: string; href: string }[] = [];
  if (layout.showOverview) homeAnchors.push({ name: 'Tổng quan', href: '#overview' });
  if (settings?.tour360Url?.trim()) homeAnchors.push({ name: '360°', href: '#tour-360' });
  if (layout.showFeatured) homeAnchors.push({ name: 'Sản phẩm nổi bật', href: '#featured' });
  if (layout.showContact) homeAnchors.push({ name: 'Liên hệ', href: '#contact' });
  if (homeAnchors.length === 0) {
    homeAnchors.push({ name: 'Liên hệ', href: '#contact' });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-sky-50/30 to-white font-sans text-slate-800">
      <Navbar
        mode="home"
        projectCategories={overviewCategories}
        sectionAnchors={homeAnchors}
        zaloUrl={settings?.zaloUrl}
      />
      <main>
        <Hero
          settings={settings}
          primaryCtaHref={layout.showOverview ? '#overview' : layout.showFeatured ? '#featured' : '#contact'}
          primaryCtaLabel={layout.showOverview ? 'Tổng quan dự án' : layout.showFeatured ? 'Sản phẩm nổi bật' : 'Liên hệ'}
        />
        {settings?.tour360Url?.trim() ? (
          <VirtualTourSection url={settings.tour360Url} title={settings.tour360Title} />
        ) : null}
        {layout.showFeatured || layout.showOverview ? (
          <ProjectOverview
            properties={properties}
            overviewMeta={overviewMeta}
            categories={overviewCategories}
            showFeaturedBlock={layout.showFeatured}
            showCategoryCards={layout.showOverview}
            featuredFirst={false}
            categoryLinkBase="/du-an"
          />
        ) : null}
        {layout.showContact ? <ContactForm /> : null}
      </main>
      <Footer settings={settings} />
    </div>
  );
}
