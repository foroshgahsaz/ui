import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, CheckCircle2, Layers, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  formatDateFa,
  getDashboardStats,
  getProvider,
  listProviders,
  listTasks,
  resetOpsFromSeed,
  updateTask,
} from '@/lib/creditOps';

export default function OpsDashboard() {
  const [tick, setTick] = useState(0);
  const stats = useMemo(() => getDashboardStats(), [tick]);
  const overdue = useMemo(() => listTasks({ overdue_only: true }), [tick]);
  const dueWeek = useMemo(() => {
    const open = listTasks({ status: ['todo', 'in_progress', 'blocked'] });
    const today = new Date();
    const day = today.getDay();
    const diff = day === 6 ? 0 : day + 1;
    const start = new Date(today);
    start.setDate(today.getDate() - diff);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const ws = start.toISOString().slice(0, 10);
    const we = end.toISOString().slice(0, 10);
    return open.filter(t => t.due_date && t.due_date >= ws && t.due_date <= we && !overdue.some(o => o.id === t.id));
  }, [tick, overdue]);

  const staleProviders = useMemo(() => {
    const staleBefore = new Date();
    staleBefore.setDate(staleBefore.getDate() - 30);
    const staleStr = staleBefore.toISOString();
    return listProviders().filter(
      p => p.site_status === 'active' && (p.last_reviewed_at == null || p.last_reviewed_at < staleStr),
    );
  }, [tick]);

  function refresh() {
    setTick(n => n + 1);
  }

  function markDone(taskId: string) {
    updateTask(taskId, { status: 'done' });
    toast.success('کار به‌عنوان انجام‌شده ثبت شد');
    refresh();
  }

  function handleReset() {
    if (!window.confirm('همهٔ داده‌های محلی پنل پاک و دوباره از فهرست اولیهٔ شما بارگذاری می‌شود. ادامه می‌دهید؟')) {
      return;
    }
    resetOpsFromSeed();
    toast.message('داده‌ها از فهرست اولیه بازنشانی شد');
    refresh();
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold">داشبورد نظارت</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            جایگزین کارهای پراکندهٔ قبلی: وضعیت هر طرح روی سایت، کارهای معوق و یادآور پایش ماهانه را یکجا ببینید.
            داده‌ها فعلاً در مرورگر ذخیره می‌شوند تا بک‌اند رسمی سایت وصل شود.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleReset} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          بازنشانی از فهرست اولیه
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={Layers} label="طرح فعال روی سایت" value={`${stats.providers_active} از ${stats.providers_total}`} />
        <StatCard icon={CalendarClock} label="کارهای باز" value={String(stats.tasks_open)} hint={`${stats.tasks_due_this_week} مورد این هفته`} />
        <StatCard
          icon={AlertTriangle}
          label="کار معوق"
          value={String(stats.tasks_overdue)}
          tone={stats.tasks_overdue > 0 ? 'warn' : 'ok'}
        />
        <StatCard
          icon={CheckCircle2}
          label="نیاز به پایش (۳۰+ روز)"
          value={String(stats.reviews_stale)}
          tone={stats.reviews_stale > 0 ? 'warn' : 'ok'}
          hint="طرح‌های فعال بدون «آخرین بررسی»"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <QueueCard
          title="کارهای معوق"
          empty="کار معوقی نیست — عالی است."
          tasks={overdue}
          onDone={markDone}
        />
        <QueueCard title="سررسید این هفته" empty="این هفته سررسید اضافه‌ای ندارید." tasks={dueWeek} onDone={markDone} />
      </div>

      {staleProviders.length > 0 && (
        <section className="surface-card p-5">
          <h3 className="font-semibold">طرح‌هایی که مدتی بررسی نشده‌اند</h3>
          <p className="mt-1 text-sm text-muted-foreground">برای هر مورد، صفحهٔ طرح را باز کنید و «ثبت بررسی امروز» را بزنید.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {staleProviders.map(p => (
              <li key={p.id}>
                <Link to={`/ops/providers/${p.id}`}>
                  <Badge variant="outline" className="text-sm hover:bg-muted">
                    {p.name}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'neutral',
}: {
  icon: typeof Layers;
  label: string;
  value: string;
  hint?: string;
  tone?: 'neutral' | 'warn' | 'ok';
}) {
  return (
    <div className="surface-card flex gap-4 p-4">
        <div
          className={
            tone === 'warn'
              ? 'flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent'
              : 'flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary'
          }
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="num mt-0.5 text-2xl font-bold">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
    </div>
  );
}

function QueueCard({
  title,
  empty,
  tasks,
  onDone,
}: {
  title: string;
  empty: string;
  tasks: ReturnType<typeof listTasks>;
  onDone: (id: string) => void;
}) {
  return (
    <section className="surface-card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h3 className="font-semibold">{title}</h3>
        </div>
        {tasks.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">{empty}</p>
        ) : (
          <ul className="divide-y divide-border">
            {tasks.slice(0, 12).map(task => {
              const provider = getProvider(task.provider_id);
              return (
                <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{task.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {provider?.name ?? '—'} · سررسید {formatDateFa(task.due_date)} ·{' '}
                      {TASK_PRIORITY_LABELS[task.priority]}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{TASK_STATUS_LABELS[task.status]}</Badge>
                    <Button type="button" size="sm" variant="outline" onClick={() => onDone(task.id)}>
                      انجام شد
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
    </section>
  );
}