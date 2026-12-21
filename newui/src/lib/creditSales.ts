import catalogData from '@/data/catalog.json';

export type Product = (typeof catalogData.products)[number];
export type Plan = (typeof catalogData.plans)[number];
export type Catalog = typeof catalogData;

export type RouteStatus =
  | 'ready'
  | 'eligible'
  | 'needs_more'
  | 'over_budget'
  | 'over_limit'
  | 'not_eligible';

export type CreditRoute = {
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
  credit_ref: string | null;
};

export type MatchResult = {
  product_id: number;
  product_name: string;
  price: number;
  has_credit: boolean;
  routes: CreditRoute[];
  summary: { total: number; eligible: number; ready: number };
};

export type Order = {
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
  timeline: { key: string; label: string; done: boolean; active: boolean }[];
  created_at: string | null;
  employment_label: string;
};

type PlanMeta = {
  down_payment_percent: number;
  tenor_months: number;
  required_documents: string[];
  steps: string[];
  offer_note: string;
  employment_rejection_note?: string;
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  employee: 'کارمند',
  self_employed: 'شاغل آزاد',
  retired: 'بازنشسته',
  student: 'دانشجو',
};

const STATUS_LABELS: Record<RouteStatus, string> = {
  ready: 'آماده ادامه خرید',
  eligible: 'قابل بررسی و درخواست',
  needs_more: 'اعتبار ثبت‌شده کافی نیست',
  over_budget: 'فراتر از بودجه ماهانه',
  over_limit: 'خارج از سقف این طرح',
  not_eligible: 'نیازمند شرایط شغلی دیگر',
};

const PLAN_META: Record<string, PlanMeta> = {
  'kala-no': {
    down_payment_percent: 10,
    tenor_months: 18,
    required_documents: ['کارت ملی', 'فیش حقوقی یا جواز کسب', 'گردش حساب سه ماهه'],
    steps: ['انتخاب کالا و ثبت درخواست', 'تکمیل مدارک در مسیر بانک', 'دریافت نتیجه بررسی', 'فعال‌سازی اعتبار و ادامه خرید'],
    offer_note: '',
  },
  kalapi: {
    down_payment_percent: 15,
    tenor_months: 12,
    required_documents: ['کارت ملی', 'مدارک شغلی', 'شماره تماس فعال'],
    steps: ['انتخاب کالا', 'تکمیل فرم اعتبار', 'استعلام و نتیجه', 'استفاده از اعتبار در خرید'],
    offer_note: 'مشمول طرح کالاپی',
  },
  'employee-credit': {
    down_payment_percent: 10,
    tenor_months: 24,
    required_documents: ['کارت ملی', 'فیش حقوقی', 'گواهی اشتغال'],
    steps: ['احراز اشتغال', 'ثبت درخواست', 'تأیید بانک', 'استفاده از اعتبار'],
    offer_note: 'ویژه کارمندان با فیش حقوقی',
  },
  'business-credit': {
    down_payment_percent: 20,
    tenor_months: 24,
    required_documents: ['کارت ملی', 'جواز کسب', 'گردش حساب شش ماهه'],
    steps: ['ثبت اطلاعات کسب‌وکار', 'بارگذاری مدارک', 'بررسی اعتبار', 'تأیید و ادامه خرید'],
    offer_note: 'نیازمند جواز کسب معتبر',
    employment_rejection_note: 'نیازمند جواز کسب معتبر',
  },
  'retiree-credit': {
    down_payment_percent: 10,
    tenor_months: 24,
    required_documents: ['کارت ملی', 'حکم بازنشستگی', 'شناسنامه'],
    steps: ['احراز بازنشستگی', 'ثبت درخواست', 'تأیید صندوق', 'ادامه خرید'],
    offer_note: 'نیازمند حکم بازنشستگی',
    employment_rejection_note: 'نیازمند حکم بازنشستگی',
  },
  'student-credit': {
    down_payment_percent: 10,
    tenor_months: 12,
    required_documents: ['کارت ملی', 'گواهی اشتغال به تحصیل', 'ضامن'],
    steps: ['ثبت اطلاعات دانشجویی', 'معرفی ضامن', 'بررسی', 'ادامه خرید'],
    offer_note: 'نیازمند گواهی اشتغال به تحصیل و ضامن',
    employment_rejection_note: 'نیازمند گواهی اشتغال به تحصیل و ضامن',
  },
  'store-installment': {
    down_payment_percent: 15,
    tenor_months: 12,
    required_documents: ['کارت ملی', 'شماره تماس', 'تأیید شرایط فروشگاه'],
    steps: ['انتخاب کالا', 'تکمیل فرم فروشگاه', 'تأیید کارشناس', 'ثبت سفارش'],
    offer_note: 'تأیید سریع فروشگاهی',
  },
  'hamrah-credit': {
    down_payment_percent: 20,
    tenor_months: 12,
    required_documents: ['کارت ملی', 'شماره موبایل به نام متقاضی'],
    steps: ['ثبت‌نام در اپلیکیشن', 'تأیید هویت', 'دریافت سقف اعتبار', 'خرید از فروشگاه'],
    offer_note: '',
  },
  'family-plan': {
    down_payment_percent: 10,
    tenor_months: 36,
    required_documents: ['کارت ملی', 'مدارک شغلی', 'شناسنامه'],
    steps: ['ثبت درخواست طرح خانواده', 'بررسی مدارک', 'تأیید بانک', 'ادامه خرید'],
    offer_note: 'مناسب لوازم خانگی',
  },
  'green-credit': {
    down_payment_percent: 15,
    tenor_months: 12,
    required_documents: ['کارت ملی', 'تأیید مدل کالای مشمول'],
    steps: ['انتخاب کالای مشمول', 'ثبت درخواست', 'تأیید مؤسسه', 'ادامه خرید'],
    offer_note: 'کالای کم‌مصرف مشمول طرح سبز',
  },
  'digital-credit': {
    down_payment_percent: 10,
    tenor_months: 24,
    required_documents: ['کارت ملی', 'مدارک شغلی', 'شماره موبایل'],
    steps: ['ثبت درخواست آنلاین', 'احراز هویت دیجیتال', 'تأیید', 'خرید'],
    offer_note: 'مناسب کالاهای دیجیتال',
  },
  'fast-credit': {
    down_payment_percent: 15,
    tenor_months: 12,
    required_documents: ['کارت ملی', 'شماره موبایل', 'تأیید هویت'],
    steps: ['ثبت درخواست', 'تأیید هویت', 'دریافت نتیجه', 'خرید فوری'],
    offer_note: 'مناسب خرید فوری',
  },
};

const OFFICIAL_NOTE = 'شرایط این طرح نمونه است و باید با قرارداد رسمی طرح تطبیق داده شود.';

const orders = new Map<string, Order & { product_id: number; plan_id: number }>();

const currencyFormat = new Intl.NumberFormat('fa-IR');

function randomTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CS-${suffix}`;
}

function employmentLabel(types: string[]): string {
  if (types.includes('any')) return 'همه افراد';
  return types.map(t => EMPLOYMENT_LABELS[t] ?? t).join('، ');
}

function planEmploymentAllowed(plan: Plan, employment: string): boolean {
  return plan.employment_types.includes('any') || plan.employment_types.includes(employment);
}

function sortPriority(status: RouteStatus): number {
  switch (status) {
    case 'ready':
      return 0;
    case 'eligible':
      return 1;
    case 'needs_more':
      return 2;
    case 'over_budget':
      return 4;
    case 'over_limit':
      return 5;
    case 'not_eligible':
      return 6;
    default:
      return 3;
  }
}

function buildRoute(
  plan: Plan,
  product: Product,
  employment: string,
  monthlyBudget: number | null,
  hasCredit: boolean,
  creditAmount: number | null,
): CreditRoute {
  const meta = PLAN_META[plan.slug] ?? {
    down_payment_percent: 10,
    tenor_months: plan.max_tenor_months,
    required_documents: ['کارت ملی'],
    steps: ['ثبت درخواست', 'بررسی', 'تأیید', 'ادامه خرید'],
    offer_note: '',
  };

  const downPayment = Math.round((product.price * meta.down_payment_percent) / 100);
  const creditNeeded = product.price - downPayment;
  const feePercent = plan.base_fee_percent;
  const fee = Math.round((creditNeeded * feePercent) / 100);
  const total = creditNeeded + fee + downPayment;
  const tenorMonths = Math.min(meta.tenor_months, plan.max_tenor_months);
  const installment = Math.round((creditNeeded + fee) / tenorMonths);

  let status: RouteStatus = 'eligible';
  let reason = 'شرایط این مسیر با انتخاب‌های شما سازگار است؛ ادامه خرید مشروط به تأیید طرح است.';
  let offerNote = meta.offer_note;

  if (!planEmploymentAllowed(plan, employment)) {
    status = 'not_eligible';
    const note = meta.employment_rejection_note ?? meta.offer_note ?? 'نیازمند شرایط شغلی دیگر';
    offerNote = note;
    reason = note;
  } else if (creditNeeded < plan.min_amount || creditNeeded > plan.max_amount) {
    status = 'over_limit';
    reason = `مبلغ اعتبار لازم (${currencyFormat.format(creditNeeded)} تومان) خارج از بازه مجاز این طرح (${currencyFormat.format(plan.min_amount)} تا ${currencyFormat.format(plan.max_amount)} تومان) است.`;
  } else if (hasCredit && creditAmount != null && creditAmount > 0) {
    if (creditAmount >= creditNeeded) {
      status = 'ready';
      reason = 'مبلغ اعتباری که ثبت کردید برای این خرید کافی است.';
    } else {
      status = 'needs_more';
      reason = `برای این خرید به ${currencyFormat.format(creditNeeded)} تومان اعتبار نیاز است؛ مبلغ تأییدشده شما کمتر است.`;
    }
  }

  if (status !== 'not_eligible' && status !== 'over_limit' && monthlyBudget != null && installment > monthlyBudget) {
    status = 'over_budget';
    reason = 'این قسط از بودجه ماهانه‌ای که وارد کردید بیشتر است.';
  }

  if (product.category === 'لوازم دیجیتال' && plan.slug === 'green-credit') {
    offerNote = 'کالای دیجیتال مشمول طرح سبز نیست';
    if (status === 'eligible') {
      status = 'not_eligible';
      reason = offerNote;
    }
  }

  return {
    plan_id: plan.id,
    plan_slug: plan.slug,
    plan_name: plan.name,
    provider: plan.provider,
    description: plan.description,
    employment_types: plan.employment_types,
    employment_label: employmentLabel(plan.employment_types),
    apply_channel: plan.apply_channel,
    required_documents: meta.required_documents,
    steps: meta.steps,
    official_note: OFFICIAL_NOTE,
    offer_note: offerNote,
    status,
    status_label: STATUS_LABELS[status],
    reason,
    down_payment: downPayment,
    credit_needed: creditNeeded,
    fee,
    total,
    tenor_months: tenorMonths,
    installment,
    diff_vs_cash: fee,
    down_payment_percent: meta.down_payment_percent,
    fee_percent: feePercent,
    credit_ref: null,
  };
}

export function getCatalog(): Catalog {
  return catalogData;
}

export function matchCreditRoutes(payload: {
  product_id: number;
  employment: string;
  monthly_budget: number | null;
  has_credit: boolean;
  credit_amount: number | null;
  credit_ref: string | null;
}): MatchResult {
  const product = catalogData.products.find(p => p.id === payload.product_id);
  if (!product) {
    throw { detail: 'کالا پیدا نشد.' };
  }

  const routes = catalogData.plans
    .map(plan =>
      buildRoute(
        plan,
        product,
        payload.employment,
        payload.monthly_budget,
        payload.has_credit,
        payload.credit_amount,
      ),
    )
    .sort((a, b) => sortPriority(a.status) - sortPriority(b.status) || a.installment - b.installment);

  const eligibleCount = routes.filter(r => r.status === 'eligible' || r.status === 'ready').length;
  const readyCount = routes.filter(r => r.status === 'ready').length;

  return {
    product_id: product.id,
    product_name: product.name,
    price: product.price,
    has_credit: payload.has_credit,
    routes,
    summary: {
      total: routes.length,
      eligible: eligibleCount,
      ready: readyCount,
    },
  };
}

export function createOrder(payload: {
  product_id: number;
  plan_id: number;
  employment: string;
  credit_ref: string;
  credit_amount: number;
}): Order {
  const product = catalogData.products.find(p => p.id === payload.product_id);
  const plan = catalogData.plans.find(p => p.id === payload.plan_id);
  if (!product || !plan) {
    throw { detail: 'کالا یا طرح معتبر نیست.' };
  }

  const route = buildRoute(plan, product, payload.employment, null, true, payload.credit_amount);
  if (payload.credit_amount < route.credit_needed) {
    throw { detail: 'مبلغ اعتبار تأییدشده برای این خرید کافی نیست.' };
  }

  const trackingCode = randomTrackingCode();
  const order: Order & { product_id: number; plan_id: number } = {
    tracking_code: trackingCode,
    product_name: product.name,
    plan_name: plan.name,
    provider: plan.provider,
    price: product.price,
    down_payment: route.down_payment,
    fee: route.fee,
    total: route.total,
    installment: route.installment,
    tenor_months: route.tenor_months,
    credit_amount: payload.credit_amount,
    credit_ref: payload.credit_ref,
    status: 'pending_final',
    status_label: 'در انتظار تأیید نهایی',
    timeline: [
      { key: 'credit_registered', label: 'اعتبار شما ثبت شد', done: true, active: false },
      { key: 'final_approval', label: 'تأیید نهایی خرید', done: false, active: true },
      { key: 'preparation', label: 'آماده‌سازی کالا', done: false, active: false },
      { key: 'delivery', label: 'ارسال و تحویل', done: false, active: false },
    ],
    created_at: new Date().toISOString(),
    employment_label: EMPLOYMENT_LABELS[payload.employment] ?? payload.employment,
    product_id: product.id,
    plan_id: plan.id,
  };

  orders.set(trackingCode, order);
  persistOrders();

  const { product_id: _p, plan_id: _pl, ...publicOrder } = order;
  return publicOrder;
}

export function getOrder(trackingCode: string): Order {
  loadOrders();
  const order = orders.get(trackingCode.toUpperCase());
  if (!order) {
    throw { detail: 'سفارشی با این کد پیگیری پیدا نشد.' };
  }
  const { product_id: _p, plan_id: _pl, ...publicOrder } = order;
  return publicOrder;
}

const ORDERS_STORAGE_KEY = 'credit-sales:orders';

function persistOrders() {
  try {
    const list = Array.from(orders.entries());
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

function loadOrders() {
  if (orders.size > 0) return;
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return;
    const list = JSON.parse(raw) as [string, Order & { product_id: number; plan_id: number }][];
    for (const [key, value] of list) {
      orders.set(key, value);
    }
  } catch {
    // ignore corrupt storage
  }
}

loadOrders();