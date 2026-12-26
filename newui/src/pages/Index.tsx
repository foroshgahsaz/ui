import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { toast } from 'sonner';
import { ArrowLeft, BadgeCheck, Check, ChevronDown, CircleAlert, Clock, CreditCard, Info, Landmark, Loader2, PackageCheck, Search, ShieldCheck, Sparkles, Truck, Wallet } from 'lucide-react';
import { client } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  image_url: string;
  summary: string;
  description: string;
  highlights: string[];
  warranty: string;
  stock: number;
};
type Plan = {
  id: number;
  slug: string;
  name: string;
  provider: string;
  description: string;
  employment_types: string[];
  min_amount: number;
  max_amount: number;
  min_tenor_months: number;
  max_tenor_months: number;
  base_fee_percent: number;
  apply_channel: string;
};
type Catalog = {
  products: Product[];
  plans: Plan[];
  employment_options: {
    value: string;
    label: string;
  }[];
  disclaimer: string;
};
type RouteStatus = 'ready' | 'eligible' | 'needs_more' | 'over_budget' | 'over_limit' | 'not_eligible';
type CreditRoute = {
  plan_id: number;
  plan_slug: string;
  plan_name: string;
  provider: string;
  description: string;
  employment_types: string[];
  employment_label: string;
  apply_channel: string;
  required_documents: string[];
  steps: string[];
  official_note: string;
  offer_note: string;
  status: RouteStatus;
  status_label: string;
  reason: string;
  down_payment: number;
  credit_needed: number;
  fee: number;
  total: number;
  tenor_months: number;
  installment: number;
  diff_vs_cash: number;
  down_payment_percent: number;
  fee_percent: number;
};
type MatchResult = {
  product_id: number;
  product_name: string;
  price: number;
  has_credit: boolean;
  routes: CreditRoute[];
  summary: {
    total: number;
    eligible: number;
    ready: number;
  };
};
type Order = {
  tracking_code: string;
  product_name: string;
  plan_name: string;
  provider: string;
  price: number;
  down_payment: number;
  fee: number;
  total: number;
  installment: number;
  tenor_months: number;
  credit_amount: number;
  credit_ref: string;
  status: string;
  status_label: string;
  timeline: {
    key: string;
    label: string;
    done: boolean;
    active: boolean;
  }[];
  created_at: string | null;
  employment_label: string;
};
const SAVED_ROUTE_KEY = 'credit-sales:saved-route';
const TRACKING_KEY = 'credit-sales:last-tracking';
const currency = (value: number) => new Intl.NumberFormat('fa-IR').format(Math.round(value)) + ' تومان';
const statusTone: Record<RouteStatus, {
  pill: string;
  dot: string;
  icon: typeof Check;
}> = {
  ready: {
    pill: 'bg-primary/10 text-primary border-primary/20',
    dot: 'bg-primary',
    icon: BadgeCheck
  },
  eligible: {
    pill: 'bg-secondary text-foreground border-border',
    dot: 'bg-foreground/50',
    icon: ShieldCheck
  },
  needs_more: {
    pill: 'bg-accent/10 text-destructive border-accent/20',
    dot: 'bg-accent',
    icon: Wallet
  },
  over_budget: {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/50',
    icon: Clock
  },
  over_limit: {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/50',
    icon: CircleAlert
  },
  not_eligible: {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/50',
    icon: CircleAlert
  }
};
const readSavedRoute = (): {
  product_id: number;
  plan_id: number;
  plan_name: string;
  product_name: string;
  employment: string;
  has_credit: boolean;
  credit_amount: number | null;
  credit_ref: string;
  monthly_budget: number | null;
} | null => {
  try {
    const raw = localStorage.getItem(SAVED_ROUTE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const Index = () => {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [catalogError, setCatalogError] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [category, setCategory] = useState('همه');
  const [employment, setEmployment] = useState('employee');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [hasCredit, setHasCredit] = useState(false);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditRef, setCreditRef] = useState('');
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [matching, setMatching] = useState(false);
  const [matchError, setMatchError] = useState('');
  const [openRoute, setOpenRoute] = useState<number | null>(null);
  const [continueRoute, setContinueRoute] = useState<CreditRoute | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogCreditRef, setDialogCreditRef] = useState('');
  const [dialogCreditAmount, setDialogCreditAmount] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [savedRoute, setSavedRoute] = useState(readSavedRoute);
  const [trackingInput, setTrackingInput] = useState('');
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [trackingError, setTrackingError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const routeListRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    client.apiCall.invoke({
      url: '/api/v1/credit-sales/catalog',
      method: 'GET'
    }).then(response => {
      if (cancelled) return;
      const data = response.data as Catalog;
      setCatalog(data);
      setSelectedProductId(current => current ?? data.products[0]?.id ?? null);
    }).catch((error: any) => {
      if (cancelled) return;
      setCatalogError(error?.data?.detail || error?.message || 'دریافت فهرست کالاها ممکن نشد. دوباره تلاش کنید.');
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const categories = useMemo(() => {
    if (!catalog) return ['همه'];
    return ['همه', ...Array.from(new Set(catalog.products.map(p => p.category)))];
  }, [catalog]);
  const visibleProducts = useMemo(() => {
    if (!catalog) return [];
    return category === 'همه' ? catalog.products : catalog.products.filter(p => p.category === category);
  }, [catalog, category]);
  const selectedProduct = useMemo(() => catalog?.products.find(p => p.id === selectedProductId) ?? null, [catalog, selectedProductId]);
  const runMatch = async (productIdOverride?: number) => {
    const productId = productIdOverride ?? selectedProductId;
    if (!productId) return;
    setMatching(true);
    setMatchError('');
    try {
      const response = await client.apiCall.invoke({
        url: '/api/v1/credit-sales/match',
        method: 'POST',
        data: {
          product_id: productId,
          employment,
          monthly_budget: monthlyBudget ? Number(monthlyBudget) : null,
          has_credit: hasCredit,
          credit_amount: creditAmount ? Number(creditAmount) : null,
          credit_ref: creditRef.trim() || null
        }
      });
      setMatch(response.data as MatchResult);
    } catch (error: any) {
      setMatchError(error?.data?.detail || error?.message || 'محاسبه مسیرها ممکن نشد. دوباره تلاش کنید.');
    } finally {
      setMatching(false);
    }
  };
  useEffect(() => {
    if (!selectedProductId) return;
    const handle = window.setTimeout(() => {
      runMatch(selectedProductId);
    }, 250);
    return () => window.clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductId, employment, monthlyBudget, hasCredit, creditAmount]);
  useEffect(() => {
    if (!pageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-anim', {
        autoAlpha: 0,
        y: 18
      }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out'
      });
      ScrollTrigger.batch('.route-anim', {
        start: 'top 90%',
        once: true,
        onEnter: elements => gsap.fromTo(elements, {
          autoAlpha: 0,
          y: 14
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out'
        })
      });
    }, pageRef);
    return () => ctx.revert();
  }, [match?.routes.length]);
  useEffect(() => {
    if (match?.routes.length) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.refresh();
    }
  }, [match]);
  const resetOrderState = () => {
    setOrder(null);
    setDialogOpen(false);
  };
  const selectProduct = (productId: number) => {
    if (productId === selectedProductId) return;
    setSelectedProductId(productId);
    setMatch(null);
    setOpenRoute(null);
    resetOrderState();
  };
  const saveRoute = (route: CreditRoute) => {
    if (!selectedProduct) return;
    const payload = {
      product_id: selectedProduct.id,
      product_name: selectedProduct.name,
      plan_id: route.plan_id,
      plan_name: route.plan_name,
      employment,
      has_credit: true,
      credit_amount: creditAmount ? Number(creditAmount) : null,
      credit_ref: creditRef.trim(),
      monthly_budget: monthlyBudget ? Number(monthlyBudget) : null
    };
    localStorage.setItem(SAVED_ROUTE_KEY, JSON.stringify(payload));
    setSavedRoute(payload);
  };
  const openContinue = (route: CreditRoute) => {
    setContinueRoute(route);
    setDialogCreditRef(creditRef.trim());
    setDialogCreditAmount(route.status === 'ready' && creditAmount ? String(creditAmount) : String(route.credit_needed));
    setOrder(null);
    setDialogOpen(true);
    saveRoute(route);
  };
  const submitOrder = async () => {
    if (!continueRoute || !selectedProduct) return;
    const ref = dialogCreditRef.trim();
    const amount = Number(dialogCreditAmount);
    if (!ref) {
      toast.error('برای ادامه خرید، کد پیگیری اعتبار یا شماره قرارداد را وارد کنید.');
      return;
    }
    if (!amount || amount <= 0) {
      toast.error('مبلغ اعتبار تأییدشده را وارد کنید.');
      return;
    }
    setSavingOrder(true);
    try {
      const response = await client.apiCall.invoke({
        url: '/api/v1/credit-sales/orders',
        method: 'POST',
        data: {
          product_id: selectedProduct.id,
          plan_id: continueRoute.plan_id,
          employment,
          credit_ref: ref,
          credit_amount: amount
        }
      });
      const created = response.data as Order;
      setOrder(created);
      localStorage.setItem(TRACKING_KEY, created.tracking_code);
      const saved = {
        product_id: selectedProduct.id,
        product_name: selectedProduct.name,
        plan_id: continueRoute.plan_id,
        plan_name: continueRoute.plan_name,
        employment,
        has_credit: true,
        credit_amount: amount,
        credit_ref: ref,
        monthly_budget: monthlyBudget ? Number(monthlyBudget) : null
      };
      localStorage.setItem(SAVED_ROUTE_KEY, JSON.stringify(saved));
      setSavedRoute(saved);
      toast.success('اعتبار شما ثبت شد؛ سفارش در انتظار تأیید نهایی است.');
    } catch (error: any) {
      toast.error(error?.data?.detail || error?.message || 'ثبت سفارش ممکن نشد. دوباره تلاش کنید.');
    } finally {
      setSavingOrder(false);
    }
  };
  const lookupTracking = async (codeOverride?: string) => {
    const code = (codeOverride ?? trackingInput).trim();
    if (!code) {
      setTrackingError('کد پیگیری را وارد کنید.');
      return;
    }
    setTrackingLoading(true);
    setTrackingError('');
    setTrackingOrder(null);
    try {
      const response = await client.apiCall.invoke({
        url: `/api/v1/credit-sales/orders/${encodeURIComponent(code)}`,
        method: 'GET'
      });
      setTrackingOrder(response.data as Order);
      localStorage.setItem(TRACKING_KEY, (response.data as Order).tracking_code);
    } catch (error: any) {
      setTrackingError(error?.data?.detail || error?.message || 'سفارشی با این کد پیگیری پیدا نشد.');
    } finally {
      setTrackingLoading(false);
    }
  };
  const resumeSavedRoute = () => {
    if (!savedRoute || !catalog) return;
    setSelectedProductId(savedRoute.product_id);
    setEmployment(savedRoute.employment || 'employee');
    setMonthlyBudget(savedRoute.monthly_budget ? String(savedRoute.monthly_budget) : '');
    setHasCredit(true);
    setCreditAmount(savedRoute.credit_amount ? String(savedRoute.credit_amount) : '');
    setCreditRef(savedRoute.credit_ref || '');
    setCategory('همه');
    setOrder(null);
    toast.info('مسیر ذخیره‌شده باز شد؛ کالا و طرح را بررسی و ادامه خرید را تأیید کنید.');
    const target = document.getElementById('credit-routes');
    target?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };
  const selectedPlanForContinue = continueRoute;
  return <div ref={pageRef} className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl">
            <img src="/assets/logo-mark.png" alt="" className="h-9 w-9 object-contain" />
            <span className="hidden text-sm font-bold leading-5 sm:block">
              مسیر خرید اعتباری
              <span className="block text-[11px] font-medium text-muted-foreground">
                انتخاب کالا، پیش از دریافت اعتبار
              </span>
            </span>
          </a>

          <nav aria-label="بخش‌های صفحه" className="hidden items-center gap-1 lg:flex">
            <a href="#how" className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">چطور کار می‌کند</a>
            <a href="#products" className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">انتخاب کالا</a>
            <a href="#credit-routes" className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">مسیرهای اعتباری</a>
            <a href="#tracking" className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">پیگیری خرید</a>
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden h-10 rounded-full px-3 text-sm font-medium text-muted-foreground sm:inline-flex">
              <Link to="/ops">پنل عملیات اعتباری</Link>
            </Button>
            <Button asChild size="sm" className="h-10 rounded-full px-5 text-sm font-semibold">
              <a href="#products">شروع انتخاب</a>
            </Button>
            <Button type="button" variant="outline" size="icon" className="h-10 w-10 rounded-full lg:hidden" aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'} aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>
              <ChevronDown className={cn('h-5 w-5 transition-transform', menuOpen && 'rotate-180')} />
            </Button>
          </div>
        </div>
        {menuOpen && <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
            <div className="mx-auto flex max-w-6xl flex-col">
              {[['#how', 'چطور کار می‌کند'], ['#products', 'انتخاب کالا'], ['#credit-routes', 'مسیرهای اعتباری'], ['#tracking', 'پیگیری خرید']].map(([href, label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                  {label}
                </a>)}
            </div>
          </div>}
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <section className="grid gap-8 py-10 lg:grid-cols-12 lg:items-start lg:gap-10 lg:py-14">
          <div className="lg:col-span-7">
            <p className="hero-anim mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              بیش از ۱۰ مسیر اعتباری در یک صفحه
            </p>
            <h1 className="hero-anim text-[34px] font-bold leading-[1.2] tracking-tight sm:text-[44px] lg:text-[50px]">
              اول کالای موردنظرت را انتخاب کن،
              <span className="block text-primary">بعد مسیر اعتبارش را پیدا کن.</span>
            </h1>
            <p className="hero-anim mt-5 max-w-2xl text-[15px] leading-8 text-muted-foreground sm:text-base">
              حتی اگر هنوز اعتبار نگرفته‌ای، کالا را انتخاب کن تا طرح‌هایی که با شرایط شغلی و بودجه ماهانه‌ات سازگارند را ببینی.
              بعد از دریافت اعتبار، همان مسیر را ادامه بده؛ بدون اینکه انتخاب کالا را از اول شروع کنی.
            </p>
            <div className="hero-anim mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base font-semibold">
                <a href="#products">
                  انتخاب کالا از فروشگاه
                  <ArrowLeft className="mr-2 h-5 w-5" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-full px-7 text-base">
                <a href="#how">مسیر خرید چگونه است؟</a>
              </Button>
            </div>
            <div className="hero-anim mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" /> شرایط هر طرح شفاف</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary" aria-hidden="true" /> ادامه خرید از مسیر ذخیره‌شده</span>
              <span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4 text-primary" aria-hidden="true" /> پیگیری سفارش با کد اختصاصی</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="hero-anim overflow-hidden rounded-[28px] border border-border bg-muted shadow-md">
              <img src="/assets/hero-home-credit.jpg" alt="گوشه‌ای از یک نشیمن روشن با یخچال و ماشین لباس‌شویی نو" className="aspect-[16/10] w-full object-cover" loading="lazy" />
              <figcaption className="flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 text-xs text-muted-foreground">
                <span>انتخاب کالا بر اساس نیاز خانه، نه فهرست طولانی طرح‌ها</span>
                <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-foreground">
                  <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                  شرایط نمونه
                </span>
              </figcaption>
            </figure>

            {savedRoute && <div className="hero-anim mt-4 rounded-2xl border border-primary/25 bg-primary/5 p-4">
                <p className="text-sm font-semibold text-foreground">مسیر ذخیره‌شده شما</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {savedRoute.product_name} — طرح {savedRoute.plan_name}
                </p>
                <Button type="button" variant="outline" onClick={resumeSavedRoute} className="mt-3 h-10 rounded-full border-primary/30 bg-background px-5 text-sm font-semibold text-primary">
                  ادامه خرید ذخیره‌شده
                </Button>
              </div>}
          </div>
        </section>

        <section id="how" className="scroll-mt-24 border-y border-border bg-muted/50 py-10 sm:rounded-[28px] sm:border sm:px-6 lg:py-12">
          <div className="grid gap-6 md:grid-cols-3">
            {[{
            icon: PackageCheck,
            title: '۱. کالا را انتخاب کن',
            body: 'از میان کالاهای موجود، موردنظرت را انتخاب کن یا بر اساس دسته‌بندی پیش برو. قیمت نقدی و مشخصات را همان‌جا می‌بینی.'
          }, {
            icon: Landmark,
            title: '۲. مسیرها را مقایسه کن',
            body: 'با انتخاب وضعیت شغلی و بودجه ماهانه، طرح‌های سازگار با پیش‌پرداخت، مبلغ هر قسط و مجموع بازپرداخت مشخص را می‌بینی.'
          }, {
            icon: CreditCard,
            title: '۳. بعد از دریافت اعتبار ادامه بده',
            body: 'اعتبار را از مسیر رسمی همان طرح دریافت کن، کد پیگیری و مبلغ تأییدشده را وارد کن و سفارش را با کد اختصاصی پیگیری کن.'
          }].map((item, index) => <div key={item.title} className={cn('route-anim surface-card p-5', index === 0 && 'border-primary/20')}>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold">{item.title}</h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>
              </div>)}
          </div>
        </section>

        <section id="products" className="scroll-mt-24 py-12 lg:py-16">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-primary">انتخاب کالا</p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">کالای موردنظرت را انتخاب کن</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                قیمت‌ها نقدی است. مسیرهای اعتباری هر کالا بر اساس شرایط نمونه طرح‌ها محاسبه می‌شود و قبل از تأیید نهایی قابل بررسی است.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="دسته‌بندی کالاها">
              {categories.map(item => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={cn('rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', category === item ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground hover:text-foreground')}>
                  {item}
                </button>)}
            </div>
          </div>

          {catalogError && <div role="alert" className="surface-card flex items-center gap-3 border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              <CircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{catalogError}</span>
            </div>}

          {!catalog && !catalogError && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map(item => <div key={item} className="surface-card h-64 animate-pulse bg-muted/60" />)}
            </div>}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map(product => {
            const selected = product.id === selectedProductId;
            return <button key={product.id} type="button" onClick={() => selectProduct(product.id)} aria-pressed={selected} className={cn('route-anim group overflow-hidden rounded-[24px] border bg-card text-right shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', selected ? 'border-primary ring-2 ring-primary/25' : 'border-border hover:border-primary/40')}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img src={product.image_url} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
                    <span className="absolute right-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground shadow-xs">
                      {product.category}
                    </span>
                    {selected && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        انتخاب‌شده
                      </span>}
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-bold leading-7">{product.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{product.summary}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="num text-sm font-bold text-foreground">{currency(product.price)}</span>
                      <span className="text-xs text-muted-foreground">موجودی: {product.stock}</span>
                    </div>
                  </div>
                </button>;
          })}
          </div>
        </section>

        <section className="sr-only">
          <h2>مسیر خرید</h2>
        </section>

        <section id="credit-routes" className="scroll-mt-24 border-t border-border pt-12 lg:pt-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className="mb-2 text-xs font-semibold tracking-wide text-primary">کالای انتخاب‌شده</p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">مسیرهای اعتباری این خرید</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                وضعیت شغلی و بودجه‌ات را مشخص کن تا مسیرهای مناسب‌تر بالای فهرست قرار بگیرند. این صفحه اعتبار صادر نمی‌کند؛ درخواست نهایی از مسیر رسمی هر طرح انجام می‌شود.
              </p>

              {selectedProduct ? <div className="mt-5 surface-card overflow-hidden">
                  <div className="aspect-[16/10] overflow-hidden bg-muted">
                    <img src={selectedProduct.image_url} alt={selectedProduct.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold">{selectedProduct.name}</h3>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{selectedProduct.summary}</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 rounded-full">{selectedProduct.category}</Badge>
                    </div>
                    <p className="num mt-3 text-xl font-bold text-primary">{currency(selectedProduct.price)}</p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{selectedProduct.description}</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {selectedProduct.highlights.map(item => <li key={item} className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">{item}</li>)}
                    </ul>
                    <p className="mt-3 text-xs text-muted-foreground">{selectedProduct.warranty}</p>
                  </div>
                </div> : <div className="mt-5 surface-card p-5 text-sm text-muted-foreground">ابتدا یک کالا انتخاب کنید.</div>}

              <div className="mt-4 surface-card p-5">
                <h3 className="text-base font-bold">شرایط خودت را وارد کن</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">این اطلاعات فقط برای مرتب‌سازی و ارزیابی اولیه مسیرها استفاده می‌شود.</p>
                <div className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="employment">وضعیت شغلی</Label>
                    <Select value={employment} onValueChange={setEmployment}>
                      <SelectTrigger id="employment" className="h-11 rounded-xl">
                        <SelectValue placeholder="انتخاب وضعیت شغلی" />
                      </SelectTrigger>
                      <SelectContent>
                        {(catalog?.employment_options ?? []).map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="monthly-budget">بودجه ماهانه برای هر قسط (اختیاری)</Label>
                    <Input id="monthly-budget" type="number" inputMode="numeric" min={0} placeholder="مثلاً ۳٬۰۰۰٬۰۰۰ تومان" value={monthlyBudget} onChange={event => setMonthlyBudget(event.target.value)} className="h-11 rounded-xl" />
                    <p className="text-xs text-muted-foreground">مسیرهایی که قسطشان بیشتر از این مبلغ است، پایین‌تر نمایش داده می‌شوند.</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 p-3">
                    <div>
                      <Label htmlFor="has-credit" className="text-sm font-semibold">اعتبارم را از قبل دریافت کرده‌ام</Label>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">با روشن‌کردن این گزینه، کد پیگیری و مبلغ تأییدشده را وارد کن تا مسیرهای قابل ادامه مشخص شوند.</p>
                    </div>
                    <Switch id="has-credit" checked={hasCredit} onCheckedChange={setHasCredit} />
                  </div>

                  {hasCredit && <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="credit-ref">کد پیگیری اعتبار / شماره قرارداد</Label>
                        <Input id="credit-ref" inputMode="text" placeholder="مثلاً CR-48291" value={creditRef} onChange={event => setCreditRef(event.target.value)} className="h-11 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="credit-amount">مبلغ اعتبار تأییدشده (تومان)</Label>
                        <Input id="credit-amount" type="number" inputMode="numeric" min={0} placeholder="مثلاً ۵۰۰۰۰۰۰۰" value={creditAmount} onChange={event => setCreditAmount(event.target.value)} className="h-11 rounded-xl" />
                      </div>
                    </div>}

                  <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs leading-6 text-muted-foreground">
                    <Info className="ml-1 inline h-4 w-4 align-text-bottom text-primary" aria-hidden="true" />
                    مبلغ قسط و مجموع بازپرداخت بر اساس شرایط نمونه هر طرح محاسبه می‌شود. قرارداد رسمی و شرایط تأمین‌کننده در زمان درخواست ملاک نهایی است.
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold sm:text-2xl">مسیرهای پیشنهادی</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {match ? `${new Intl.NumberFormat('fa-IR').format(match.summary.eligible)} مسیر سازگار از ${new Intl.NumberFormat('fa-IR').format(match.summary.total)} طرح بررسی‌شده` : 'در حال محاسبه مسیرها...'}
                  </p>
                </div>
                <Button type="button" variant="outline" className="h-10 rounded-full px-5" onClick={() => runMatch()} disabled={matching || !selectedProductId}>
                  {matching ? <Loader2 className="ml-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="ml-2 h-4 w-4" aria-hidden="true" />}
                  به‌روزرسانی مسیرها
                </Button>
              </div>

              {matchError && <div role="alert" className="surface-card mb-4 flex items-center gap-3 border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  <CircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{matchError}</span>
                </div>}

              {matching && !match && <div className="space-y-4" aria-busy="true">
                  {[0, 1, 2].map(item => <div key={item} className="surface-card h-44 animate-pulse bg-muted/60" />)}
                </div>}

              {match && match.routes.length === 0 && <div className="surface-card p-6 text-center">
                  <CircleAlert className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
                  <p className="mt-3 text-base font-semibold">برای این کالا مسیری با شرایط فعلی پیدا نشد</p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">بودجه ماهانه را بردار یا وضعیت شغلی را تغییر بده تا مسیرهای بیشتری ببینی.</p>
                </div>}

              <div ref={routeListRef} className="space-y-4">
                {match?.routes.map((route, index) => {
                const tone = statusTone[route.status] ?? statusTone.eligible;
                const StatusIcon = tone.icon;
                const canContinue = route.status === 'eligible' || route.status === 'ready';
                const expanded = openRoute === route.plan_id;
                const isReady = route.status === 'ready';
                return <article key={route.plan_id} className={cn('route-anim surface-card p-5', isReady && 'border-primary/40 shadow-md', expanded && 'border-primary/30')}>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className={cn('mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold', isReady ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground')} aria-hidden="true">
                            {new Intl.NumberFormat('fa-IR').format(index + 1)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold leading-7">{route.plan_name}</h3>
                              <span className="text-xs text-muted-foreground">{route.provider}</span>
                            </div>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">{route.description}</p>
                          </div>
                        </div>
                        <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold', tone.pill)}>
                          <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          {route.status_label}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-xl border border-border bg-muted/40 p-3">
                          <p className="text-xs text-muted-foreground">هر قسط ({new Intl.NumberFormat('fa-IR').format(route.tenor_months)} ماه)</p>
                          <p className="num mt-1 text-base font-bold">{currency(route.installment)}</p>
                        </div>
                        <div className="rounded-xl border border-border bg-muted/40 p-3">
                          <p className="text-xs text-muted-foreground">پیش‌پرداخت</p>
                          <p className="num mt-1 text-base font-bold">{currency(route.down_payment)}</p>
                        </div>
                        <div className="rounded-xl border border-border bg-muted/40 p-3">
                          <p className="text-xs text-muted-foreground">مبلغ اعتبار</p>
                          <p className="num mt-1 text-base font-bold">{currency(route.credit_needed)}</p>
                        </div>
                        <div className="rounded-xl border border-border bg-muted/40 p-3">
                          <p className="text-xs text-muted-foreground">مجموع بازپرداخت</p>
                          <p className="num mt-1 text-base font-bold">{currency(route.total)}</p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-7 text-muted-foreground">{route.reason}</p>

                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button type="button" variant="ghost" size="sm" className="h-10 rounded-full px-4 text-sm" aria-expanded={expanded} aria-controls={`route-details-${route.plan_id}`} onClick={() => setOpenRoute(expanded ? null : route.plan_id)}>
                            شرایط و مدارک
                            <ChevronDown className={cn('mr-1.5 h-4 w-4 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
                          </Button>
                          <span className="text-xs text-muted-foreground">
                            تفاوت با پرداخت نقدی: {currency(route.diff_vs_cash)}
                          </span>
                        </div>
                        <Button type="button" size="sm" disabled={!canContinue} onClick={() => openContinue(route)} className="h-10 rounded-full px-5 text-sm font-semibold disabled:opacity-50">
                          {isReady ? 'ادامه خرید' : 'اعتبارم را دریافت کردم؛ ادامه خرید'}
                          <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>

                      {expanded && <div id={`route-details-${route.plan_id}`} className="mt-4 rounded-2xl border border-border bg-muted/40 p-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <h4 className="text-sm font-bold">مدارک لازم</h4>
                              <ul className="mt-2 space-y-1.5 text-sm leading-6 text-muted-foreground">
                                {route.required_documents.map(item => <li key={item} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />{item}</li>)}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-sm font-bold">مراحل دریافت و ادامه خرید</h4>
                              <ol className="mt-2 space-y-1.5 text-sm leading-6 text-muted-foreground">
                                {route.steps.map((item, stepIndex) => <li key={item} className="flex gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-background text-xs font-bold text-primary">{new Intl.NumberFormat('fa-IR').format(stepIndex + 1)}</span>{item}</li>)}
                              </ol>
                            </div>
                          </div>
                          <dl className="mt-4 grid gap-2 border-t border-border pt-3 text-sm sm:grid-cols-2">
                            <div><dt className="inline text-muted-foreground">شرایط شغلی: </dt><dd className="inline font-medium">{route.employment_label}</dd></div>
                            <div><dt className="inline text-muted-foreground">مسیر درخواست: </dt><dd className="inline font-medium">{route.apply_channel}</dd></div>
                            <div><dt className="inline text-muted-foreground">کارمزد نمونه: </dt><dd className="inline font-medium">{new Intl.NumberFormat('fa-IR').format(route.fee_percent)}٪ روی مبلغ اعتبار</dd></div>
                            <div><dt className="inline text-muted-foreground">پیش‌پرداخت: </dt><dd className="inline font-medium">{new Intl.NumberFormat('fa-IR').format(route.down_payment_percent)}٪ قیمت کالا</dd></div>
                          </dl>
                          {route.offer_note && <p className="mt-3 text-xs leading-6 text-muted-foreground">یادداشت این کالا: {route.offer_note}</p>}
                          <p className="mt-2 text-xs leading-6 text-muted-foreground">{route.official_note}</p>
                        </div>}
                    </article>;
              })}
              </div>

              {catalog && <p className="mt-5 rounded-2xl border border-border bg-muted/40 p-4 text-xs leading-6 text-muted-foreground">
                  {catalog.disclaimer}
                </p>}
            </div>
          </div>
        </section>

        <section id="tracking" className="scroll-mt-24 border-t border-border py-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="mb-2 text-xs font-semibold tracking-wide text-primary">پیگیری خرید</p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">سفارش خودت را با کد پیگیری پیدا کن</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                بعد از ثبت اعتبار، یک کد پیگیری دریافت می‌کنی. با واردکردن آن، وضعیت فعلی مشخص است. سفارش تا تأیید نهایی، «در انتظار تأیید» می‌ماند و به معنی تأیید قطعی خرید نیست.
              </p>
              <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={event => {
              event.preventDefault();
              void lookupTracking();
            }}>
                <div className="flex-1 space-y-2">
                  <Label htmlFor="tracking-code" className="sr-only">کد پیگیری</Label>
                  <Input id="tracking-code" value={trackingInput} onChange={event => setTrackingInput(event.target.value.toUpperCase())} placeholder="مثلاً CS-ABCD12" className="h-12 rounded-full px-5 font-mono" dir="ltr" autoComplete="off" />
                </div>
                <Button type="submit" size="lg" disabled={trackingLoading} className="h-12 rounded-full px-7 text-base font-semibold">
                  {trackingLoading ? <Loader2 className="ml-2 h-5 w-5 animate-spin" aria-hidden="true" /> : <Search className="ml-2 h-5 w-5" aria-hidden="true" />}
                  پیگیری سفارش
                </Button>
              </form>
              {trackingError && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{trackingError}</p>}
            </div>

            <div className="lg:col-span-7">
              {trackingOrder ? <OrderCard order={trackingOrder} /> : <div className="surface-card p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Search className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold">هنوز سفارشی پیگیری نشده</h3>
                      <p className="mt-1 text-sm text-muted-foreground">کد پیگیری‌ات را وارد کن تا وضعیت و مراحل بعدی را ببینی.</p>
                    </div>
                  </div>
                  <ol className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                    <li className="rounded-xl border border-border bg-muted/40 p-3">۱. اعتبار از مسیر رسمی طرح دریافت می‌شود.</li>
                    <li className="rounded-xl border border-border bg-muted/40 p-3">۲. کد و مبلغ تأییدشده در همین صفحه ثبت می‌شود.</li>
                    <li className="rounded-xl border border-border bg-muted/40 p-3">۳. سفارش در انتظار تأیید نهایی ثبت می‌شود.</li>
                    <li className="rounded-xl border border-border bg-muted/40 p-3">۴. بعد از تأیید، آماده‌سازی و ارسال قابل پیگیری است.</li>
                  </ol>
                </div>}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-muted/50 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <img src="/assets/logo-mark.png" alt="" className="h-7 w-7 object-contain" />
            <span>مسیر خرید اعتباری — انتخاب کالا، پیش از دریافت اعتبار</span>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a href="#how" className="hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded">چطور کار می‌کند</a>
            <a href="#products" className="hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded">انتخاب کالا</a>
            <a href="#tracking" className="hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded">پیگیری خرید</a>
          </div>
          <p className="text-xs">© ۱۴۰۵ — همه شرایط طرح‌ها نمونه است.</p>
        </div>
      </footer>

      <Dialog open={dialogOpen} onOpenChange={open => {
      setDialogOpen(open);
      if (!open) setContinueRoute(null);
    }}>
        <DialogContent className="max-w-lg rounded-[24px] border-border p-5 sm:p-6">
          {!order ? <>
              <DialogHeader className="text-right">
                <DialogTitle className="text-xl font-bold">ادامه خرید با اعتبار تأییدشده</DialogTitle>
                <DialogDescription className="text-sm leading-7 text-muted-foreground">
                  {selectedPlanForContinue && <>
                      طرح <span className="font-semibold text-foreground">{selectedPlanForContinue.plan_name}</span> برای{' '}
                      <span className="font-semibold text-foreground">{selectedProduct?.name}</span>. کد پیگیری اعتبار و مبلغ تأییدشده را وارد کن تا سفارش ثبت و برایت کد پیگیری ساخته شود.
                    </>}
                </DialogDescription>
              </DialogHeader>
              {selectedPlanForContinue && <div className="rounded-2xl border border-border bg-muted/40 p-4 text-sm">
                  <div className="flex justify-between gap-3"><span className="text-muted-foreground">مبلغ اعتبار لازم</span><span className="num font-bold">{currency(selectedPlanForContinue.credit_needed)}</span></div>
                  <div className="mt-2 flex justify-between gap-3"><span className="text-muted-foreground">پیش‌پرداخت</span><span className="num font-bold">{currency(selectedPlanForContinue.down_payment)}</span></div>
                  <div className="mt-2 flex justify-between gap-3"><span className="text-muted-foreground">هر قسط</span><span className="num font-bold">{currency(selectedPlanForContinue.installment)}</span></div>
                </div>}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="dialog-ref">کد پیگیری اعتبار / شماره قرارداد</Label>
                  <Input id="dialog-ref" value={dialogCreditRef} onChange={event => setDialogCreditRef(event.target.value)} placeholder="مثلاً CR-48291" className="h-11 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dialog-amount">مبلغ اعتبار تأییدشده (تومان)</Label>
                  <Input id="dialog-amount" type="number" inputMode="numeric" min={0} value={dialogCreditAmount} onChange={event => setDialogCreditAmount(event.target.value)} className="h-11 rounded-xl" />
                  <p className="text-xs leading-6 text-muted-foreground">
                    اگر مبلغ تأییدشده از اعتبار لازم این خرید کمتر باشد، سفارش ثبت نمی‌شود و باید مسیر دیگری انتخاب کنی.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs leading-6 text-muted-foreground">
                  این ثبت به معنی تأیید نهایی بانک یا طرح نیست؛ سفارش در وضعیت «در انتظار تأیید نهایی» قرار می‌گیرد و ادامه فرایند از مسیر رسمی طرح پیگیری می‌شود.
                </div>
              </div>
              <DialogFooter className="gap-3 sm:justify-start">
                <Button type="button" size="lg" onClick={submitOrder} disabled={savingOrder} className="h-11 rounded-full px-6 font-semibold">
                  {savingOrder ? <Loader2 className="ml-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <BadgeCheck className="ml-2 h-4 w-4" aria-hidden="true" />}
                  ثبت اعتبار و ساخت سفارش
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={() => setDialogOpen(false)} className="h-11 rounded-full px-6">انصراف</Button>
              </DialogFooter>
            </> : <>
              <DialogHeader className="text-right">
                <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  اعتبار ثبت شد؛ سفارش در انتظار تأیید نهایی است
                </DialogTitle>
                <DialogDescription className="text-sm leading-7 text-muted-foreground">
                  این کد پیگیری را نگه دار. مبلغ تأییدشده و مشخصات خرید همین‌جا ثبت شده است.
                </DialogDescription>
              </DialogHeader>
              <OrderCard order={order} compact />
              <DialogFooter className="gap-3 sm:justify-start">
                <Button type="button" size="lg" className="h-11 rounded-full px-6 font-semibold" onClick={() => {
              setTrackingInput(order.tracking_code);
              setTrackingOrder(order);
              setDialogOpen(false);
              document.getElementById('tracking')?.scrollIntoView({
                behavior: 'smooth'
              });
            }}>
                  پیگیری این سفارش
                </Button>
                <Button type="button" variant="outline" size="lg" className="h-11 rounded-full px-6" onClick={() => setDialogOpen(false)}>بستن</Button>
              </DialogFooter>
            </>}
        </DialogContent>
      </Dialog>
    </div>;
};
const OrderCard = ({
  order,
  compact = false
}: {
  order: Order;
  compact?: boolean;
}) => {
  return <div className={cn('surface-card p-5', compact && 'border-primary/25 bg-primary/5')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">کد پیگیری سفارش</p>
          <p className="mt-1 font-mono text-lg font-bold tracking-wider text-primary" dir="ltr">{order.tracking_code}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-semibold text-destructive">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {order.status_label}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">کالا</p>
          <p className="mt-1 text-sm font-bold">{order.product_name}</p>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">طرح اعتباری</p>
          <p className="mt-1 text-sm font-bold">{order.plan_name} — {order.provider}</p>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">مبلغ اعتبار ثبت‌شده</p>
          <p className="num mt-1 text-sm font-bold">{currency(order.credit_amount)}</p>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">هر قسط ({new Intl.NumberFormat('fa-IR').format(order.tenor_months)} ماه)</p>
          <p className="num mt-1 text-sm font-bold">{currency(order.installment)}</p>
        </div>
      </div>

      <ol className="mt-5 space-y-3" aria-label="مراحل سفارش">
        {order.timeline.map((step, index) => <li key={step.key} className="flex items-center gap-3">
            <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold', step.done && 'border-primary bg-primary text-primary-foreground', step.active && 'border-primary bg-primary/10 text-primary', !step.done && !step.active && 'border-border bg-background text-muted-foreground')} aria-hidden="true">
              {step.done ? <Check className="h-3.5 w-3.5" /> : new Intl.NumberFormat('fa-IR').format(index + 1)}
            </span>
            <span className={cn('text-sm', step.active ? 'font-bold text-foreground' : 'text-muted-foreground')}>{step.label}</span>
          </li>)}
      </ol>

      {!compact && <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <span>پیش‌پرداخت: <span className="num font-semibold text-foreground">{currency(order.down_payment)}</span></span>
          <span>مجموع بازپرداخت: <span className="num font-semibold text-foreground">{currency(order.total)}</span></span>
          <span>کد اعتبار: <span className="font-mono">{order.credit_ref}</span></span>
        </div>}
    </div>;
};
export default Index;