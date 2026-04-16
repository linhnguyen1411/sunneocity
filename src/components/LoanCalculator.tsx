import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Calculator, Info, ShieldCheck } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function LoanCalculator() {
  const [loanAmount, setLoanAmount] = useState(2000000000); // 2 tỷ
  const [interestRate, setInterestRate] = useState(8.5); // 8.5%
  const [loanTerm, setLoanTerm] = useState(20); // 20 năm

  const results = useMemo(() => {
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm * 12;
    const monthlyPayment =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    
    const totalPayment = monthlyPayment * numberOfPayments;
    const totalInterest = totalPayment - loanAmount;

    return {
      monthlyPayment,
      totalPayment,
      totalInterest,
      principal: loanAmount
    };
  }, [loanAmount, interestRate, loanTerm]);

  const chartData = [
    { name: 'Tiền gốc', value: results.principal, color: '#0ea5e9' },
    { name: 'Tiền lãi', value: results.totalInterest, color: '#cbd5e1' },
  ];

  return (
    <section id="calculator" className="py-24 bg-gradient-to-b from-sky-50/40 via-white to-cyan-50/20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-slate-800">Tính Thử Lãi Vay</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Công cụ giúp bạn ước tính số tiền cần thanh toán hàng tháng khi vay vốn ngân hàng mua bất động sản.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-sky-600" /> Thông số khoản vay
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="amount">Số tiền vay (VNĐ)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="text-lg font-semibold"
                />
                <p className="text-xs text-slate-400">Ví dụ: 2,000,000,000 VNĐ</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rate">Lãi suất (%/năm)</Label>
                  <Input
                    id="rate"
                    type="number"
                    step="0.1"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="term">Thời hạn (năm)</Label>
                  <Input
                    id="term"
                    type="number"
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="p-4 bg-sky-50 rounded-lg border border-sky-100 flex gap-3 items-start">
                <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <p className="text-xs text-sky-900/80 leading-relaxed">
                  Kết quả này chỉ mang tính chất tham khảo. Lãi suất thực tế sẽ phụ thuộc vào chính sách của từng ngân hàng tại thời điểm vay.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-sky-500 to-blue-500 rounded-3xl p-10 text-white shadow-xl shadow-sky-300/40">
              <div className="text-sky-50 text-sm uppercase tracking-widest font-semibold mb-2">Thanh toán hàng tháng</div>
              <div className="text-5xl font-bold mb-8">
                {Math.round(results.monthlyPayment).toLocaleString()} <span className="text-2xl font-normal">VNĐ</span>
              </div>
              
              <div className="grid grid-cols-2 gap-8 border-t border-white/20 pt-8">
                <div>
                  <div className="text-sky-50 text-xs uppercase mb-1">Tổng tiền trả</div>
                  <div className="text-xl font-bold">{Math.round(results.totalPayment).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sky-50 text-xs uppercase mb-1">Tổng tiền lãi</div>
                  <div className="text-xl font-bold">{Math.round(results.totalInterest).toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-[240px] bg-white rounded-3xl border border-sky-100 shadow-sm p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => value.toLocaleString() + ' VNĐ'}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <Card className="border-dashed border-2">
                <CardContent className="p-6">
                  <h4 className="font-bold mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-600" /> Ngân hàng liên kết
                  </h4>
                  <div className="grid grid-cols-2 gap-4 opacity-60 grayscale hover:grayscale-0 transition-all">
                    <div className="font-bold text-sm italic text-slate-400">Vietcombank</div>
                    <div className="font-bold text-sm italic text-slate-400">BIDV</div>
                    <div className="font-bold text-sm italic text-slate-400">Techcombank</div>
                    <div className="font-bold text-sm italic text-slate-400">TPBank</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
