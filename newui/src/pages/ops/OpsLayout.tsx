import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowRight, ClipboardList, LayoutDashboard, Store } from 'lucide-react';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/ops', label: 'داشبورد نظارت', icon: LayoutDashboard, end: true },
  { to: '/ops/providers', label: 'فهرست طرح‌ها', icon: ClipboardList, end: false },
];

export default function OpsLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-muted/30" dir="rtl">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <div>
            <p className="text-xs font-medium text-muted-foreground">چینی‌بازار · عملیات اعتباری</p>
            <h1 className="text-lg font-bold tracking-tight">مدیریت و نظارت طرح‌های اعتباری</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Store className="h-4 w-4" />
              مسیر خرید (دموی سایت)
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 px-4 pb-2 lg:px-6">
          {nav.map(item => {
            const active = item.end ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 lg:px-6 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}