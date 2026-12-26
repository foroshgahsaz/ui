import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  CHANNEL_LABELS,
  SITE_STATUS_LABELS,
  TASK_CATEGORY_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  type ApplyChannel,
  type SiteStatus,
  type TaskStatus,
  addNote,
  createTask,
  formatChannels,
  formatDateFa,
  getProvider,
  listNotes,
  listTasks,
  updateProvider,
  updateTask,
} from '@/lib/creditOps';
import { cn } from '@/lib/utils';

const ALL_CHANNELS = Object.keys(CHANNEL_LABELS) as ApplyChannel[];

export default function OpsProviderPage() {
  const { id } = useParams<{ id: string }>();
  const [tick, setTick] = useState(0);
  const provider = useMemo(() => (id ? getProvider(id) : undefined), [id, tick]);
  const tasks = useMemo(() => (id ? listTasks({ provider_id: id }) : []), [id, tick]);
  const notes = useMemo(() => (id ? listNotes(id) : []), [id, tick]);
  const [noteDraft, setNoteDraft] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  function refresh() {
    setTick(n => n + 1);
  }

  if (!id || !provider) {
    return (
      <div>
        <p className="text-muted-foreground">طرح پیدا نشد.</p>
        <Link to="/ops/providers" className="mt-4 inline-block text-primary">
          بازگشت به فهرست
        </Link>
      </div>
    );
  }

  const row = provider;

  function saveField(patch: Parameters<typeof updateProvider>[1]) {
    updateProvider(row.id, patch);
    toast.success('ذخیره شد');
    refresh();
  }

  function toggleChannel(channel: ApplyChannel, on: boolean) {
    const set = new Set(row.channels);
    if (on) set.add(channel);
    else set.delete(channel);
    saveField({ channels: [...set] });
  }

  function markReviewedToday() {
    saveField({ last_reviewed_at: new Date().toISOString() });
  }

  function submitNote() {
    try {
      addNote(row.id, noteDraft);
      setNoteDraft('');
      toast.success('یادداشت ثبت شد');
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'خطا');
    }
  }

  function addCustomTask() {
    const title = newTaskTitle.trim();
    if (!title) return;
    createTask({ provider_id: row.id, title });
    setNewTaskTitle('');
    toast.success('کار جدید اضافه شد');
    refresh();
  }

  return (
    <div className="space-y-8">
      <Link to="/ops/providers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowRight className="h-4 w-4" />
        فهرست طرح‌ها
      </Link>
      <header className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{row.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            کانال: {formatChannels(row.channels)} · آخرین بررسی: {formatDateFa(row.last_reviewed_at)}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={markReviewedToday}>
          ثبت بررسی امروز
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-card space-y-4 p-5">
          <h3 className="font-semibold">اطلاعات عملیاتی</h3>
          <Field label="وضعیت روی سایت">
            <Select value={row.site_status} onValueChange={v => saveField({ site_status: v as SiteStatus })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SITE_STATUS_LABELS) as SiteStatus[]).map(key => (
                  <SelectItem key={key} value={key}>
                    {SITE_STATUS_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="مسئول داخلی (چینی‌بازار)">
            <Input
              defaultValue={row.internal_owner}
              placeholder="نام شما یا همکار"
              onBlur={e => {
                if (e.target.value !== row.internal_owner) saveField({ internal_owner: e.target.value });
              }}
            />
          </Field>
          <Field label="رابط طرف قرارداد">
            <Input
              defaultValue={row.partner_contact}
              placeholder="نام، تلفن، ایمیل"
              onBlur={e => {
                if (e.target.value !== row.partner_contact) saveField({ partner_contact: e.target.value });
              }}
            />
          </Field>
          <Field label="پایان قرارداد">
            <Input
              type="date"
              defaultValue={row.contract_ends_at ?? ''}
              onBlur={e => {
                const v = e.target.value || null;
                if (v !== row.contract_ends_at) saveField({ contract_ends_at: v });
              }}
            />
          </Field>
          <Field label="لینک راهنما / پنل روی سایت">
            <Input
              defaultValue={row.site_url}
              placeholder="https://..."
              dir="ltr"
              className="text-left"
              onBlur={e => {
                if (e.target.value !== row.site_url) saveField({ site_url: e.target.value });
              }}
            />
          </Field>
          <Field label="مخاطبان (هر خط یک Segment)">
            <textarea
              className="min-h-[88px] w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              defaultValue={row.audience_segments.join('\n')}
              onBlur={e => {
                const segments = e.target.value
                  .split('\n')
                  .map(s => s.trim())
                  .filter(Boolean);
                saveField({ audience_segments: segments });
              }}
            />
          </Field>
          <Field label="یادداشت ثابت">
            <textarea
              className="min-h-[72px] w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              defaultValue={row.notes}
              onBlur={e => {
                if (e.target.value !== row.notes) saveField({ notes: e.target.value });
              }}
            />
          </Field>
        </section>

        <section className="surface-card space-y-4 p-5">
          <h3 className="font-semibold">کانال‌های فروش</h3>
          <ul className="space-y-3">
            {ALL_CHANNELS.map(ch => (
              <li key={ch} className="flex items-center justify-between gap-3">
                <span>{CHANNEL_LABELS[ch]}</span>
                <Switch checked={row.channels.includes(ch)} onCheckedChange={v => toggleChannel(ch, v)} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">چک‌لیست کارها</h3>
          <div className="flex flex-wrap gap-2">
            <Input
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              placeholder="کار جدید…"
              className="w-48 sm:w-64"
            />
            <Button type="button" size="sm" className="gap-1" onClick={addCustomTask}>
              <Plus className="h-4 w-4" />
              افزودن
            </Button>
          </div>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {tasks.map(task => (
            <li key={task.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{task.title}</p>
                <p className="text-xs text-muted-foreground">
                  {TASK_CATEGORY_LABELS[task.category]} · سررسید {formatDateFa(task.due_date)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={task.status}
                  onValueChange={v => {
                    updateTask(task.id, { status: v as TaskStatus });
                    refresh();
                  }}
                >
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(TASK_STATUS_LABELS) as TaskStatus[]).map(key => (
                      <SelectItem key={key} value={key}>
                        {TASK_STATUS_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Badge variant="outline">{TASK_PRIORITY_LABELS[task.priority]}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-card p-5">
        <h3 className="font-semibold">یادداشت‌های پیگیری</h3>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <textarea
            className="min-h-[72px] flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm"
            value={noteDraft}
            onChange={e => setNoteDraft(e.target.value)}
            placeholder="تماس با طرف قرارداد، تغییر شرایط، مشکل فنی…"
          />
          <Button type="button" className="shrink-0 self-end" onClick={submitNote}>
            ثبت یادداشت
          </Button>
        </div>
        <ul className="mt-4 space-y-3">
          {notes.length === 0 && <p className="text-sm text-muted-foreground">هنوز یادداشتی ثبت نشده.</p>}
          {notes.map(n => (
            <li key={n.id} className={cn('rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm')}>
              <p className="whitespace-pre-wrap">{n.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">{formatDateFa(n.created_at)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}