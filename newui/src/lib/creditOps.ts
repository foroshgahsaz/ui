import seed from '@/data/creditProviders.seed.json';

export type ApplyChannel = 'in_person' | 'online' | 'marketplace' | 'cash_gateway';

export type SiteStatus = 'active' | 'paused' | 'pending' | 'inactive';

export type TaskCategory = 'contract' | 'integration' | 'content' | 'training' | 'compliance' | 'other';

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export type CreditProvider = {
  id: string;
  slug: string;
  name: string;
  channels: ApplyChannel[];
  audience_segments: string[];
  site_status: SiteStatus;
  internal_owner: string;
  partner_contact: string;
  contract_ends_at: string | null;
  site_url: string;
  notes: string;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OpsTask = {
  id: string;
  provider_id: string;
  category: TaskCategory;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  due_date: string | null;
  created_at: string;
  completed_at: string | null;
};

export type OpsNote = {
  id: string;
  provider_id: string;
  body: string;
  created_at: string;
};

type OpsStore = {
  version: 1;
  providers: CreditProvider[];
  tasks: OpsTask[];
  notes: OpsNote[];
  seeded_at: string;
};

const STORAGE_KEY = 'credit-ops:v1';

export const CHANNEL_LABELS: Record<ApplyChannel, string> = {
  in_person: 'حضوری',
  online: 'آنلاین',
  marketplace: 'مارکت‌پلیس',
  cash_gateway: 'درگاه نقدی',
};

export const SITE_STATUS_LABELS: Record<SiteStatus, string> = {
  active: 'فعال روی سایت',
  paused: 'متوقف موقت',
  pending: 'در حال راه‌اندازی',
  inactive: 'غیرفعال',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'انجام نشده',
  in_progress: 'در حال انجام',
  blocked: 'مسدود',
  done: 'انجام شد',
};

export const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  contract: 'قرارداد',
  integration: 'فنی / یکپارچه‌سازی',
  content: 'محتوا و سایت',
  training: 'آموزش',
  compliance: 'پایش و انطباق',
  other: 'سایر',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'کم',
  medium: 'متوسط',
  high: 'بالا',
};

let memory: OpsStore | null = null;

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function addDays(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function emptyStore(): OpsStore {
  const created = nowIso();
  const baseDate = new Date();
  const providers: CreditProvider[] = seed.providers.map(row => ({
    id: uid('prv'),
    slug: row.slug,
    name: row.name,
    channels: row.channels as ApplyChannel[],
    audience_segments: [...row.audience_segments],
    site_status: row.site_status as SiteStatus,
    internal_owner: '',
    partner_contact: '',
    contract_ends_at: null,
    site_url: '',
    notes: '',
    last_reviewed_at: null,
    created_at: created,
    updated_at: created,
  }));

  const tasks: OpsTask[] = [];
  for (const provider of providers) {
    for (const tpl of seed.task_templates) {
      tasks.push({
        id: uid('tsk'),
        provider_id: provider.id,
        category: tpl.category as TaskCategory,
        title: tpl.title,
        description: '',
        status: 'todo',
        priority: tpl.priority as TaskPriority,
        assignee: '',
        due_date: addDays(baseDate, tpl.due_offset_days),
        created_at: created,
        completed_at: null,
      });
    }
  }

  return {
    version: 1,
    providers,
    tasks,
    notes: [],
    seeded_at: created,
  };
}

function loadStore(): OpsStore {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      memory = JSON.parse(raw) as OpsStore;
      return memory;
    }
  } catch {
    // corrupt storage
  }
  memory = emptyStore();
  persist();
  return memory;
}

function persist() {
  if (!memory) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // ignore quota errors
  }
}

export function resetOpsFromSeed(): OpsStore {
  memory = emptyStore();
  persist();
  return memory;
}

export function listProviders(): CreditProvider[] {
  return [...loadStore().providers].sort((a, b) => a.name.localeCompare(b.name, 'fa'));
}

export function getProvider(id: string): CreditProvider | undefined {
  return loadStore().providers.find(p => p.id === id);
}

export function updateProvider(
  id: string,
  patch: Partial<
    Pick<
      CreditProvider,
      | 'name'
      | 'channels'
      | 'audience_segments'
      | 'site_status'
      | 'internal_owner'
      | 'partner_contact'
      | 'contract_ends_at'
      | 'site_url'
      | 'notes'
      | 'last_reviewed_at'
    >
  >,
): CreditProvider {
  const store = loadStore();
  const index = store.providers.findIndex(p => p.id === id);
  if (index === -1) throw new Error('ارائه‌دهنده پیدا نشد');
  const current = store.providers[index];
  const updated: CreditProvider = {
    ...current,
    ...patch,
    updated_at: nowIso(),
  };
  store.providers[index] = updated;
  persist();
  return updated;
}

export function listTasks(filters?: {
  provider_id?: string;
  status?: TaskStatus | TaskStatus[];
  overdue_only?: boolean;
}): OpsTask[] {
  const store = loadStore();
  let list = [...store.tasks];
  if (filters?.provider_id) {
    list = list.filter(t => t.provider_id === filters.provider_id);
  }
  if (filters?.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    list = list.filter(t => statuses.includes(t.status));
  }
  if (filters?.overdue_only) {
    const today = new Date().toISOString().slice(0, 10);
    list = list.filter(t => t.status !== 'done' && t.due_date != null && t.due_date < today);
  }
  return list.sort((a, b) => {
    const ad = a.due_date ?? '9999-99-99';
    const bd = b.due_date ?? '9999-99-99';
    return ad.localeCompare(bd) || a.title.localeCompare(b.title, 'fa');
  });
}

export function updateTask(
  id: string,
  patch: Partial<
    Pick<OpsTask, 'title' | 'description' | 'status' | 'priority' | 'assignee' | 'due_date' | 'category'>
  >,
): OpsTask {
  const store = loadStore();
  const index = store.tasks.findIndex(t => t.id === id);
  if (index === -1) throw new Error('کار پیدا نشد');
  const current = store.tasks[index];
  let completed_at = current.completed_at;
  if (patch.status === 'done' && current.status !== 'done') {
    completed_at = nowIso();
  } else if (patch.status != null && patch.status !== 'done') {
    completed_at = null;
  }
  const updated: OpsTask = {
    ...current,
    ...patch,
    completed_at,
  };
  store.tasks[index] = updated;
  persist();
  return updated;
}

export function createTask(
  input: Pick<OpsTask, 'provider_id' | 'title'> &
    Partial<Pick<OpsTask, 'category' | 'description' | 'priority' | 'assignee' | 'due_date'>>,
): OpsTask {
  const store = loadStore();
  const task: OpsTask = {
    id: uid('tsk'),
    provider_id: input.provider_id,
    category: input.category ?? 'other',
    title: input.title,
    description: input.description ?? '',
    status: 'todo',
    priority: input.priority ?? 'medium',
    assignee: input.assignee ?? '',
    due_date: input.due_date ?? null,
    created_at: nowIso(),
    completed_at: null,
  };
  store.tasks.push(task);
  persist();
  return task;
}

export function listNotes(provider_id: string): OpsNote[] {
  return loadStore()
    .notes.filter(n => n.provider_id === provider_id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function addNote(provider_id: string, body: string): OpsNote {
  const trimmed = body.trim();
  if (!trimmed) throw new Error('متن یادداشت خالی است');
  const store = loadStore();
  const note: OpsNote = {
    id: uid('nte'),
    provider_id,
    body: trimmed,
    created_at: nowIso(),
  };
  store.notes.push(note);
  persist();
  return note;
}

export type DashboardStats = {
  providers_total: number;
  providers_active: number;
  tasks_open: number;
  tasks_overdue: number;
  tasks_due_this_week: number;
  reviews_stale: number;
};

function startOfWeekIso(d: Date): string {
  const day = d.getDay();
  const diff = day === 6 ? 0 : day + 1;
  const start = new Date(d);
  start.setDate(d.getDate() - diff);
  return start.toISOString().slice(0, 10);
}

function endOfWeekIso(d: Date): string {
  const start = new Date(startOfWeekIso(d));
  start.setDate(start.getDate() + 6);
  return start.toISOString().slice(0, 10);
}

export function getDashboardStats(): DashboardStats {
  const store = loadStore();
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const weekStart = startOfWeekIso(today);
  const weekEnd = endOfWeekIso(today);
  const staleBefore = new Date(today);
  staleBefore.setDate(staleBefore.getDate() - 30);
  const staleStr = staleBefore.toISOString();

  const openTasks = store.tasks.filter(t => t.status !== 'done');
  const overdue = openTasks.filter(t => t.due_date != null && t.due_date < todayStr);
  const dueThisWeek = openTasks.filter(
    t => t.due_date != null && t.due_date >= weekStart && t.due_date <= weekEnd,
  );

  const reviewsStale = store.providers.filter(
    p =>
      p.site_status === 'active' &&
      (p.last_reviewed_at == null || p.last_reviewed_at < staleStr),
  ).length;

  return {
    providers_total: store.providers.length,
    providers_active: store.providers.filter(p => p.site_status === 'active').length,
    tasks_open: openTasks.length,
    tasks_overdue: overdue.length,
    tasks_due_this_week: dueThisWeek.length,
    reviews_stale: reviewsStale,
  };
}

export function providerTaskProgress(providerId: string): { open: number; done: number; total: number } {
  const tasks = listTasks({ provider_id: providerId });
  const done = tasks.filter(t => t.status === 'done').length;
  return { open: tasks.length - done, done, total: tasks.length };
}

export function formatChannels(channels: ApplyChannel[]): string {
  if (!channels.length) return '—';
  return channels.map(c => CHANNEL_LABELS[c]).join(' · ');
}

export function formatDateFa(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso.includes('T') ? iso : `${iso}T12:00:00`));
  } catch {
    return iso;
  }
}

loadStore();