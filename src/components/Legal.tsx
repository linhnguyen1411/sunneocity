import { ShieldCheck } from 'lucide-react';
import { Card } from './ui/card';
import type { LegalPageContent } from '../types';
import { getCmsIcon } from '../lib/cms-icons';
import RichContent from './RichContent';

const FALLBACK: LegalPageContent = {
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

interface LegalProps {
  content?: LegalPageContent | null;
}

export default function Legal({ content }: LegalProps) {
  const c: LegalPageContent = {
    ...FALLBACK,
    ...(content || {}),
    points: content?.points && content.points.length > 0 ? content.points : FALLBACK.points,
    cards: content?.cards && content.cards.length > 0 ? content.cards : FALLBACK.cards,
  };

  const CheckIcon = getCmsIcon('check-circle2');

  return (
    <section
      id="legal"
      className="py-24 bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 text-slate-800 overflow-hidden relative border-y border-sky-100/80"
    >
      <div className="absolute top-0 right-0 w-1/3 h-full bg-sky-200/40 -skew-x-12 translate-x-1/2 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="md:w-1/2">
            <div className="flex items-center gap-2 text-sky-600 mb-4 font-semibold uppercase tracking-widest text-sm">
              <ShieldCheck className="w-5 h-5" /> {c.kicker}
            </div>
            <h2 className="text-4xl font-bold mb-8 text-slate-800">{c.title}</h2>
            <RichContent html={c.intro} className="text-slate-600 mb-10 leading-relaxed" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {c.points.map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <CheckIcon className="w-5 h-5 text-sky-600 shrink-0 mt-1" />
                  <RichContent html={point} className="text-slate-600 text-sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="md:w-1/2 grid grid-cols-2 gap-4">
            {c.cards.map((card, idx) => {
              const Icon = getCmsIcon(card.iconKey);
              return (
                <Card
                  key={`${card.title}-${idx}`}
                  className={`bg-white/95 border-sky-100 shadow-md shadow-sky-200/30 p-6 flex flex-col items-center text-center gap-4 ${idx === 1 ? 'mt-8' : ''}`}
                >
                  <Icon className="w-10 h-10 text-sky-600" />
                  <h4 className="font-bold text-slate-800">{card.title}</h4>
                  <p className="text-xs text-slate-500">{card.subtitle}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
