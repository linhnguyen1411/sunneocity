import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { submitPublicContact } from '../lib/api';
import { toast } from 'sonner';
import { Phone, Mail, MapPin, Send } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(2, 'Vui lòng nhập tên của bạn'),
  phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ').optional().or(z.string().length(0)),
  message: z.string().optional(),
});

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      await submitPublicContact({
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        message: data.message || '',
      });
      toast.success('Gửi yêu cầu thành công! Chúng tôi sẽ liên hệ lại sớm nhất.');
      reset();
    } catch (error) {
      console.error('Error sending contact request:', error);
      toast.error(error instanceof Error ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="rounded-[3rem] overflow-hidden shadow-xl shadow-sky-200/40 ring-1 ring-sky-200/80 flex flex-col lg:flex-row bg-white">
          {/* Info Side */}
          <div className="lg:w-2/5 bg-gradient-to-br from-sky-500 to-blue-500 p-12 text-white flex flex-col justify-between">
            <div>
              <h2 className="text-4xl font-bold mb-6">Liên Hệ Tư Vấn</h2>
              <p className="text-blue-100 mb-12">
                Để lại thông tin để nhận bảng giá mới nhất và tham quan thực tế dự án cùng chuyên gia. Chúng tôi sẽ liên hệ lại sớm nhất.
              </p>
              
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-blue-100 text-xs uppercase font-semibold">Hotline 24/7</div>
                    <div className="text-xl font-bold">0947 92 43 43</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-blue-100 text-xs uppercase font-semibold">Email</div>
                    <div className="text-xl font-bold">hanglethi0211@gmail.com</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-blue-100 text-xs uppercase font-semibold">Văn phòng</div>
                    <div className="text-lg font-bold">Nam Đà Nẵng, Việt Nam</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-12 pt-12 border-t border-white/20">
              <p className="text-sm text-blue-100 italic">
                "Chúng tôi cam kết bảo mật thông tin khách hàng tuyệt đối."
              </p>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:w-3/5 p-12 bg-white">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Họ và tên *</Label>
                  <Input id="name" {...register('name')} placeholder="Nguyễn Văn A" className={errors.name ? 'border-red-500' : ''} />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại *</Label>
                  <Input id="phone" {...register('phone')} placeholder="090x xxx xxx" className={errors.phone ? 'border-red-500' : ''} />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email (Không bắt buộc)</Label>
                <Input id="email" {...register('email')} placeholder="example@gmail.com" />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Lời nhắn</Label>
                <Textarea id="message" {...register('message')} placeholder="Tôi muốn nhận bảng giá dự án..." className="min-h-[120px]" />
              </div>
              
              <Button type="submit" disabled={isSubmitting} className="w-full h-14 bg-sky-500 hover:bg-sky-600 text-lg gap-2 text-white border-0">
                {isSubmitting ? 'Đang gửi...' : (
                  <>Gửi yêu cầu ngay <Send className="w-5 h-5" /></>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
