/** Chỉ cho phép http(s) để nhúng iframe / mở tab an toàn. */
export function safeTourUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    return u.href;
  } catch {
    return null;
  }
}

interface VirtualTourSectionProps {
  url: string;
  title?: string;
  sectionId?: string;
}

export default function VirtualTourSection({ url, title, sectionId = 'tour-360' }: VirtualTourSectionProps) {
  const safe = safeTourUrl(url);
  const heading = title?.trim() || 'Tham quan 360°';

  if (!safe) {
    return (
      <section id={sectionId} className="py-16 bg-sky-50/50 border-b border-sky-100/80">
        <div className="max-w-4xl mx-auto px-6 text-center text-slate-500 text-sm">
          Link xem 360° không hợp lệ. Vui lòng dùng địa chỉ bắt đầu bằng https://
        </div>
      </section>
    );
  }

  return (
    <section id={sectionId} className="py-16 md:py-20 bg-gradient-to-b from-white to-sky-50/40 border-b border-sky-100/80">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2 text-center">{heading}</h2>
        <p className="text-slate-500 text-center text-sm mb-8">
          Nhúng từ link tour (Matterport, Kuula, v.v.). Nếu không hiển thị, hãy dùng nút mở tab mới.
        </p>
        <div className="rounded-xl overflow-hidden border border-sky-200/80 shadow-lg bg-slate-900/5">
          <div className="relative w-full aspect-video">
            <iframe
              title={heading}
              src={safe}
              className="absolute inset-0 w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        </div>
        <p className="text-center mt-4">
          <a
            href={safe}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 text-sm font-medium hover:underline"
          >
            Mở tour 360° trong tab mới
          </a>
        </p>
      </div>
    </section>
  );
}
