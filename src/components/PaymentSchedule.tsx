import { Button } from './ui/button';
import type { PaymentPageContent } from '../types';
import { getCmsIcon } from '../lib/cms-icons';
import RichContent from './RichContent';

const FALLBACK: PaymentPageContent = {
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

interface PaymentScheduleProps {
  content?: PaymentPageContent | null;
}

function paymentStepGridClass(n: number) {
  if (n <= 1) return 'grid-cols-1';
  if (n === 2) return 'grid-cols-1 md:grid-cols-2';
  if (n === 3) return 'grid-cols-1 md:grid-cols-3';
  return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
}

export default function PaymentSchedule({ content }: PaymentScheduleProps) {
  const c: PaymentPageContent = {
    ...FALLBACK,
    ...(content || {}),
    steps: content?.steps && content.steps.length > 0 ? content.steps : FALLBACK.steps,
  };

  return (
    <section id="payment" className="py-24 bg-gradient-to-b from-white to-sky-50/35">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-slate-800">{c.title}</h2>
          <RichContent html={c.intro} className="text-slate-600 max-w-2xl mx-auto" />
        </div>

        <div className="relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-sky-100 -translate-y-1/2 hidden md:block" />

          <div className={`grid gap-8 relative z-10 ${paymentStepGridClass(c.steps.length)}`}>
            {c.steps.map((step, idx) => {
              const Icon = getCmsIcon(step.iconKey);
              return (
                <div
                  key={`${step.title}-${idx}`}
                  className="bg-white/90 p-8 rounded-2xl border border-sky-100 shadow-sm shadow-sky-100/50 hover:shadow-md hover:border-sky-200 transition-all text-center flex flex-col items-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-sky-500 text-white flex items-center justify-center mb-6 shadow-lg shadow-sky-300/40">
                    <Icon className="w-8 h-8" />
                  </div>
                  <div className="text-sky-600 font-bold text-sm mb-2">Giai đoạn 0{idx + 1}</div>
                  <h4 className="font-bold text-slate-800 mb-2">{step.title}</h4>
                  <RichContent html={step.desc} className="text-slate-500 text-sm leading-relaxed" />
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-16 p-8 bg-gradient-to-r from-sky-50 to-cyan-50 rounded-2xl border border-sky-100 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h4 className="text-xl font-bold text-slate-800 mb-2">{c.promoTitle}</h4>
            <RichContent html={c.promoText} className="text-slate-600" />
          </div>
          <Button className="bg-sky-500 hover:bg-sky-600 text-white px-8 border-0 shadow-md">{c.promoCta}</Button>
        </div>
      </div>
    </section>
  );
}
