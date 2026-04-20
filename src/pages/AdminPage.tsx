import { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import PropertyManager from '../components/admin/PropertyManager';
import ContactManager from '../components/admin/ContactManager';
import SettingsManager from '../components/admin/SettingsManager';
import OverviewManager from '../components/admin/OverviewManager';
import PageSectionEditor from '../components/admin/PageSectionEditor';
import LandingHomeEditor from '../components/admin/LandingHomeEditor';
import ProjectPageEditor from '../components/admin/ProjectPageEditor';
import { LayoutDashboard, Building2, Settings, LogOut, Layers, MapPin, Scale, CreditCard, MessageSquare } from 'lucide-react';
import { adminFetch, adminLogin, adminLogout } from '../lib/api';
import { toast } from 'sonner';

type Phase = 'checking' | 'login' | 'api_down' | 'ready';
type AdminTab = 'site' | 'categories' | 'products' | 'contacts' | 'settings';

function isSessionMissing(msg: string): boolean {
  return /Chưa đăng nhập|phiên hết hạn|401/i.test(msg);
}

export default function AdminPage() {
  const [phase, setPhase] = useState<Phase>('checking');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [activeTab, setActiveTab] = useState<AdminTab>('site');

  // Set admin page title without polluting public SEO
  const prevTitle = useRef(document.title);
  useEffect(() => {
    const saved = prevTitle.current;
    document.title = 'Admin Dashboard | Sun Property CMS';
    return () => { document.title = saved; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    void (async () => {
      for (let attempt = 0; attempt < 15; attempt++) {
        if (cancelled) return;
        try {
          await adminFetch('/me');
          if (!cancelled) setPhase('ready');
          return;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (isSessionMissing(msg)) {
            if (!cancelled) setPhase('login');
            return;
          }
          const delay = 300 * Math.min(attempt + 1, 6);
          await sleep(delay);
        }
      }
      if (!cancelled) setPhase('api_down');
    })();

    return () => {
      cancelled = true;
    };
  }, [retryNonce]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      await adminLogin(password);
      setPassword('');
      setPhase('ready');
      toast.success('Đăng nhập thành công');
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Đăng nhập thất bại';
      setLoginError(msg);
      toast.error(msg);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setPhase('login');
    toast.success('Đã đăng xuất');
  };

  if (phase === 'checking') {
    return (
      <div className="flex h-screen items-center justify-center text-slate-600">
        Đang kết nối API…
      </div>
    );
  }

  if (phase === 'api_down') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-b from-sky-50/50 to-white p-6 text-center">
        <p className="text-red-600 font-medium max-w-md">
          Không kết nối được API. Kiểm tra server (port 3001), PostgreSQL và{' '}
          <code className="bg-white px-1 rounded border">DATABASE_URL</code> trong .env.
        </p>
        <p className="text-sm text-slate-500 max-w-md">
          Mở site qua <strong>http://localhost:3002</strong> khi chạy <code className="bg-slate-100 px-1 rounded">start.cmd</code>.
        </p>
        <Button onClick={() => setRetryNonce((n) => n + 1)}>Thử lại</Button>
      </div>
    );
  }

  if (phase === 'login') {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-b from-sky-50/40 to-white">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Đăng nhập quản trị</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <p className="text-slate-500 text-sm text-center">
                Mật khẩu: biến <code className="bg-slate-100 px-1 rounded text-xs">ADMIN_PASSWORD</code> trong .env server.
              </p>
              {loginError && <p className="text-sm text-red-600 text-center">{loginError}</p>}
              <div className="space-y-2">
                <Label htmlFor="admin-password">Mật khẩu</Label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Đăng nhập
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-sky-50/40 via-white to-cyan-50/20">
      <aside className="w-64 bg-white/90 backdrop-blur-sm border-r border-sky-100 p-6 hidden md:block shadow-sm shadow-sky-100/50">
        <div className="flex items-center gap-2 mb-8">
          <Building2 className="w-6 h-6 text-sky-600" />
          <span className="font-bold text-xl">Sun Property</span>
        </div>
        <nav className="space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Main</div>
          <Button variant="ghost" className="w-full justify-start gap-2" asChild>
            <a href="/admin">
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </a>
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-2" asChild>
            <a href="/">
              <Building2 className="w-4 h-4" /> Xem site
            </a>
          </Button>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-5 mb-2">CMS</div>
          <Button
            variant={activeTab === 'site' ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
            onClick={() => setActiveTab('site')}
          >
            <Layers className="w-4 h-4" /> Trang & dự án
          </Button>
          <Button
            variant={activeTab === 'categories' ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
            onClick={() => setActiveTab('categories')}
          >
            <LayoutDashboard className="w-4 h-4" /> Danh mục
          </Button>
          <Button
            variant={activeTab === 'products' ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
            onClick={() => setActiveTab('products')}
          >
            <Building2 className="w-4 h-4" /> Sản phẩm
          </Button>
          <Button
            variant={activeTab === 'contacts' ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
            onClick={() => setActiveTab('contacts')}
          >
            <MessageSquare className="w-4 h-4" /> Liên hệ
          </Button>
          <Button
            variant={activeTab === 'settings' ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
            onClick={() => setActiveTab('settings')}
          >
            <Settings className="w-4 h-4" /> Settings
          </Button>
        </nav>
        <div className="mt-auto pt-8">
          <Button
            variant="outline"
            className="w-full justify-start gap-2 text-red-600 hover:text-red-700"
            onClick={() => void handleLogout()}
          >
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">CMS nội bộ</span>
            <Button variant="outline" size="sm" className="md:hidden" onClick={() => void handleLogout()}>
              Logout
            </Button>
          </div>
        </header>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AdminTab)} className="space-y-4">
          <TabsList className="flex h-auto flex-wrap gap-1 justify-start md:hidden">
            <TabsTrigger value="site" className="gap-1">
              <Layers className="w-3.5 h-3.5" /> Trang & dự án
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-1">
              <LayoutDashboard className="w-3.5 h-3.5" /> Danh mục
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-1">
              <Building2 className="w-3.5 h-3.5" /> Sản phẩm
            </TabsTrigger>
            <TabsTrigger value="contacts" className="gap-1">
              <MessageSquare className="w-3.5 h-3.5" /> Liên hệ
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-1">
              <Settings className="w-3.5 h-3.5" /> Thiết lập
            </TabsTrigger>
          </TabsList>
          <TabsContent value="site" className="space-y-10">
            <LandingHomeEditor />
            <ProjectPageEditor />
            <Card>
              <CardHeader>
                <CardTitle>Mẫu nội dung chung</CardTitle>
                <p className="text-sm text-slate-500 font-normal">
                  Dùng khi bấm &quot;Sao chép từ mẫu chung&quot; trong trang từng dự án. Không hiển thị trực tiếp trên landing.
                </p>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="location" className="space-y-4">
                  <TabsList className="flex flex-wrap h-auto gap-1">
                    <TabsTrigger value="location" className="gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Vị trí
                    </TabsTrigger>
                    <TabsTrigger value="legal" className="gap-1">
                      <Scale className="w-3.5 h-3.5" /> Pháp lý
                    </TabsTrigger>
                    <TabsTrigger value="payment" className="gap-1">
                      <CreditCard className="w-3.5 h-3.5" /> Thanh toán
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="location">
                    <PageSectionEditor section="location" title="Mẫu — Vị trí" />
                  </TabsContent>
                  <TabsContent value="legal">
                    <PageSectionEditor section="legal" title="Mẫu — Pháp lý" />
                  </TabsContent>
                  <TabsContent value="payment">
                    <PageSectionEditor section="payment" title="Mẫu — Thanh toán" />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="categories" className="space-y-10">
            <OverviewManager />
          </TabsContent>
          <TabsContent value="products" className="space-y-10">
            <PropertyManager />
          </TabsContent>
          <TabsContent value="contacts" className="space-y-10">
            <ContactManager />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsManager />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
