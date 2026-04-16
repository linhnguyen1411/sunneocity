import { MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge } from './ui/badge';
import type { LocationPageContent } from '../types';
import { getCmsIcon } from '../lib/cms-icons';
import RichContent from './RichContent';

const FALLBACK: LocationPageContent = {
  badge: 'Vị trí đắc địa',
  title: 'Tâm Điểm Kết Nối Nam Đà Nẵng',
  intro:
    'Các dự án của Sun Property tọa lạc tại khu vực phía Nam Đà Nẵng - nơi đang được quy hoạch trở thành trung tâm đô thị mới hiện đại, năng động.',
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

interface LocationProps {
  content?: LocationPageContent | null;
}

export default function Location({ content }: LocationProps) {
  const c: LocationPageContent = {
    ...FALLBACK,
    ...(content || {}),
    highlights:
      content?.highlights && content.highlights.length > 0 ? content.highlights : FALLBACK.highlights,
  };
  const highlights = c.highlights;

  return (
    <section id="location" className="py-24 bg-gradient-to-b from-white to-sky-50/40">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="lg:w-1/2">
            <Badge className="mb-4 bg-sky-100 text-sky-800 hover:bg-sky-100 border-sky-200/60">{c.badge}</Badge>
            <h2 className="text-4xl font-bold mb-6 text-slate-800">{c.title}</h2>
            <RichContent html={c.intro} className="text-slate-600 mb-8 leading-relaxed" />

            <div className="space-y-6">
              {highlights.map((item, idx) => {
                const Icon = getCmsIcon(item.iconKey);
                return (
                  <motion.div
                    key={`${item.title}-${idx}`}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    viewport={{ once: true }}
                    className="flex gap-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 text-sky-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 mb-1">{item.title}</h4>
                      <RichContent html={item.desc} className="text-slate-500 text-sm" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="lg:w-1/2 relative">
            <div className="aspect-square rounded-2xl overflow-hidden shadow-xl shadow-sky-200/40 border-8 border-sky-50">
              <img
                src={c.imageUrl || FALLBACK.imageUrl}
                alt="Map Location"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <div className="w-12 h-12 bg-sky-500 rounded-full animate-ping absolute inset-0 opacity-25" />
                  <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center relative z-10 shadow-lg shadow-sky-300/50">
                    <MapPin className="text-white w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
