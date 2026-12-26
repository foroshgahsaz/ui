/* eslint-disable no-alert */
const STORAGE_KEY = 'credit-ops-html:v1';

const CHANNEL_LABELS = {
  in_person: 'حضوری',
  online: 'آنلاین',
  marketplace: 'مارکت‌پلیس',
  cash_gateway: 'درگاه نقدی',
};

const SITE_STATUS_LABELS = {
  active: 'فعال روی سایت',
  paused: 'متوقف موقت',
  pending: 'در حال راه‌اندازی',
  inactive: 'غیرفعال',
};

const TASK_STATUS_LABELS = {
  todo: 'انجام نشده',
  in_progress: 'در حال انجام',
  blocked: 'مسدود',
  done: 'انجام شد',
};

const SEED = {
  providers: [
    { slug: 'nopi', name: 'نوپی', channels: [], audience_segments: ['کارکنان بانک ملی', 'فرهنگیان'], site_status: 'active' },
    { slug: 'beta-refah', name: 'بتا بانک رفاه کارگران', channels: ['in_person'], audience_segments: ['مستمری‌بگیران بانک رفاه'], site_status: 'active' },
    { slug: 'bajet-pay', name: 'باجت‌پی', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'darik', name: 'داریک', channels: ['in_person', 'online'], audience_segments: ['کارکنان بانک سپه'], site_status: 'active' },
    { slug: 'snap-pay', name: 'اسنپ‌پی', channels: ['in_person'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'digi-pay', name: 'دیجی‌پی', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'kalapi', name: 'کالاپی', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'refah-welfare-card', name: 'کارت رفاهی بانک رفاه کارگران', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'tara', name: 'تارا', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'vaibe', name: 'وایب', channels: ['in_person', 'online'], audience_segments: ['طرح ویژه بازنشستگان بانک رفاه', 'طرح ویژه حقوق‌بگیران بانک رفاه', 'طرح فرارفاه (عموم کاربران)'], site_status: 'active' },
    { slug: 'digi-shahr', name: 'دیجی‌شهر', channels: ['marketplace'], audience_segments: ['عموم کاربران', 'اعضای سازمان نظام پزشکی'], site_status: 'active' },
    { slug: 'torob-pay', name: 'ترب‌پی', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
    { slug: 'green-pay', name: 'گرین‌پی', channels: ['in_person', 'online'], audience_segments: ['کارکنان بانک کشاورزی', 'کشاورزان'], site_status: 'active' },
    { slug: 'multi-segment', name: 'مولتی‌سگمنت', channels: ['in_person', 'online'], audience_segments: ['کارکنان مخابرات', 'عموم کاربران'], site_status: 'active' },
    { slug: 'sadad', name: 'سداد', channels: ['cash_gateway'], audience_segments: [], site_status: 'active' },
    { slug: 'parsian-epay', name: 'تجارت الکترونیک پارسیان', channels: ['cash_gateway'], audience_segments: [], site_status: 'active' },
    { slug: 'diba-card', name: 'دیبا کارت', channels: ['in_person', 'online'], audience_segments: ['ایثارگران و خانواده شاهد', 'حقوق‌بگیران بانک دی'], site_status: 'active' },
    { slug: 'technopay', name: 'تکنوپی', channels: ['in_person', 'online'], audience_segments: ['عموم کاربران'], site_status: 'active' },
  ],
  task_templates: [
    { title: 'بررسی قرارداد و تاریخ تمدید', priority: 'high', due_offset_days: 7 },
    { title: 'هماهنگی یکپارچه‌سازی فنی (درگاه / پنل فروشگاه)', priority: 'high', due_offset_days: 14 },
    { title: 'به‌روزرسانی محتوای سایت (بنر، راهنما، سؤالات متداول)', priority: 'medium', due_offset_days: 10 },
    { title: 'آموزش فروشگاه و پشتیبانی برای این طرح', priority: 'medium', due_offset_days: 21 },
    { title: 'پایش ماهانه شرایط، سقف اعتبار و مستندات رسمی', priority: 'medium', due_offset_days: 30 },
  ],
};

function uid(p) {
  return `${p}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36)}`;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
}

function emptyStore() {
  const now = new Date().toISOString();
  const base = new Date();
  const providers = SEED.providers.map(row => ({
    id: uid('prv'),
    slug: row.slug,
    name: row.name,
    channels: [...row.channels],
    audience_segments: [...row.audience_segments],
    site_status: row.site_status,
    internal_owner: '',
    partner_contact: '',
    contract_ends_at: '',
    site_url: '',
    notes: '',
    last_reviewed_at: null,
  }));
  const tasks = [];
  for (const p of providers) {
    for (const tpl of SEED.task_templates) {
      tasks.push({
        id: uid('tsk'),
        provider_id: p.id,
        title: tpl.title,
        status: 'todo',
        priority: tpl.priority,
        due_date: addDays(base, tpl.due_offset_days),
      });
    }
  }
  return { providers, tasks, notes: [], seeded_at: now };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const s = emptyStore();
  saveStore(s);
  return s;
}

function saveStore(s) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

let store = loadStore();
let currentView = 'dashboard';
let detailProviderId = null;

function formatChannels(ch) {
  if (!ch.length) return '—';
  return ch.map(c => CHANNEL_LABELS[c] || c).join(' · ');
}

function formatDateFa(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso.includes('T') ? iso : `${iso}T12:00:00`));
  } catch {
    return iso;
  }
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function weekBounds() {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 6 ? 0 : day + 1;
  const start = new Date(d);
  start.setDate(d.getDate() - diff);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)];
}

function taskProgress(providerId) {
  const tasks = store.tasks.filter(t => t.provider_id === providerId);
  const done = tasks.filter(t => t.status === 'done').length;
  return { done, total: tasks.length };
}

function openTasks() {
  return store.tasks.filter(t => t.status !== 'done');
}

function setView(name, providerId) {
  currentView = name;
  detailProviderId = providerId || null;
  document.querySelectorAll('.nav-tabs button').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.view === name || (name === 'detail' && btn.dataset.view === 'providers'));
  });
  document.querySelectorAll('.view').forEach(v => v.classList.remove('is-visible'));
  const target = document.getElementById(name === 'detail' ? 'view-detail' : `view-${name}`);
  if (target) target.classList.add('is-visible');
  render();
}

function renderDashboard() {
  const active = store.providers.filter(p => p.site_status === 'active').length;
  const open = openTasks();
  const today = todayStr();
  const overdue = open.filter(t => t.due_date && t.due_date < today);
  const [ws, we] = weekBounds();
  const dueWeek = open.filter(t => t.due_date && t.due_date >= ws && t.due_date <= we && t.due_date >= today);

  document.getElementById('stat-active').textContent = `${active} از ${store.providers.length}`;
  document.getElementById('stat-open').textContent = String(open.length);
  document.getElementById('stat-overdue').textContent = String(overdue.length);
  document.getElementById('stat-week').textContent = String(dueWeek.length);

  const overdueEl = document.getElementById('list-overdue');
  overdueEl.innerHTML = overdue.length
    ? overdue
        .slice(0, 15)
        .map(t => queueItem(t))
        .join('')
    : '<li class="meta" style="padding:12px 0">کار معوقی نیست.</li>';

  const weekEl = document.getElementById('list-week');
  weekEl.innerHTML = dueWeek.length
    ? dueWeek
        .slice(0, 15)
        .map(t => queueItem(t))
        .join('')
    : '<li class="meta" style="padding:12px 0">این هفته سررسید دیگری ندارید.</li>';
}

function queueItem(task) {
  const p = store.providers.find(x => x.id === task.provider_id);
  return `<li>
    <div>
      <strong>${escapeHtml(task.title)}</strong>
      <div class="meta">${escapeHtml(p?.name || '')} · سررسید ${formatDateFa(task.due_date)}</div>
    </div>
    <button type="button" class="btn btn-sm" data-done-task="${task.id}">انجام شد</button>
  </li>`;
}

function renderProviders() {
  const q = (document.getElementById('filter-q')?.value || '').trim().toLowerCase();
  const st = document.getElementById('filter-status')?.value || 'all';
  let rows = [...store.providers].sort((a, b) => a.name.localeCompare(b.name, 'fa'));
  if (st !== 'all') rows = rows.filter(p => p.site_status === st);
  if (q) {
    rows = rows.filter(p => `${p.name} ${p.audience_segments.join(' ')} ${p.internal_owner}`.toLowerCase().includes(q));
  }
  const tbody = document.getElementById('providers-tbody');
  tbody.innerHTML = rows
    .map(p => {
      const prog = taskProgress(p.id);
      const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
      return `<tr>
        <td><a class="link" href="#" data-open-provider="${p.id}">${escapeHtml(p.name)}</a></td>
        <td>${escapeHtml(formatChannels(p.channels))}</td>
        <td>${escapeHtml(p.audience_segments.join(' · ') || '—')}</td>
        <td><span class="badge badge-active">${SITE_STATUS_LABELS[p.site_status]}</span></td>
        <td><span class="progress"><span style="width:${pct}%"></span></span> <span class="num">${prog.done}/${prog.total}</span></td>
      </tr>`;
    })
    .join('');
}

function renderDetail() {
  const p = store.providers.find(x => x.id === detailProviderId);
  const root = document.getElementById('detail-root');
  if (!p) {
    root.innerHTML = '<p>طرح پیدا نشد.</p>';
    return;
  }
  const tasks = store.tasks.filter(t => t.provider_id === p.id);
  const notes = store.notes.filter(n => n.provider_id === p.id).sort((a, b) => b.created_at.localeCompare(a.created_at));

  root.innerHTML = `
    <button type="button" class="back-link" data-view="providers">← بازگشت به فهرست</button>
    <h2 style="margin:0 0 4px">${escapeHtml(p.name)}</h2>
    <p class="meta">کانال: ${escapeHtml(formatChannels(p.channels))} · آخرین بررسی: ${formatDateFa(p.last_reviewed_at)}</p>
    <div style="margin:14px 0">
      <button type="button" class="btn btn-primary" data-review-today="${p.id}">ثبت بررسی امروز</button>
    </div>
    <div class="detail-grid">
      <div class="card">
        <h3 style="margin-top:0;font-size:1rem">اطلاعات عملیاتی</h3>
        <div class="field">
          <label>وضعیت روی سایت</label>
          <select data-field="site_status" data-pid="${p.id}">
            ${Object.entries(SITE_STATUS_LABELS)
              .map(([k, v]) => `<option value="${k}" ${p.site_status === k ? 'selected' : ''}>${v}</option>`)
              .join('')}
          </select>
        </div>
        <div class="field"><label>مسئول داخلی</label><input data-field="internal_owner" data-pid="${p.id}" value="${escapeAttr(p.internal_owner)}" /></div>
        <div class="field"><label>رابط طرف قرارداد</label><input data-field="partner_contact" data-pid="${p.id}" value="${escapeAttr(p.partner_contact)}" /></div>
        <div class="field"><label>پایان قرارداد</label><input type="date" data-field="contract_ends_at" data-pid="${p.id}" value="${escapeAttr(p.contract_ends_at)}" /></div>
        <div class="field"><label>لینک راهنما</label><input dir="ltr" data-field="site_url" data-pid="${p.id}" value="${escapeAttr(p.site_url)}" /></div>
        <div class="field"><label>مخاطبان (هر خط یک مورد)</label><textarea rows="4" data-field="audience_segments" data-pid="${p.id}">${escapeHtml(p.audience_segments.join('\n'))}</textarea></div>
      </div>
      <div class="card">
        <h3 style="margin-top:0;font-size:1rem">کانال‌های فروش</h3>
        ${Object.entries(CHANNEL_LABELS)
          .map(
            ([k, label]) => `<div class="check-row">
            <span>${label}</span>
            <input type="checkbox" data-channel="${k}" data-pid="${p.id}" ${p.channels.includes(k) ? 'checked' : ''} />
          </div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="card" style="margin-top:18px">
      <h3 style="margin-top:0;font-size:1rem">چک‌لیست (${tasks.filter(t => t.status === 'done').length}/${tasks.length})</h3>
      <ul class="queue-list">
        ${tasks
          .map(
            t => `<li>
          <div><strong>${escapeHtml(t.title)}</strong><div class="meta">سررسید ${formatDateFa(t.due_date)} · ${TASK_STATUS_LABELS[t.status]}</div></div>
          <select data-task-status="${t.id}">
            ${Object.entries(TASK_STATUS_LABELS)
              .map(([k, v]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${v}</option>`)
              .join('')}
          </select>
        </li>`,
          )
          .join('')}
      </ul>
    </div>
    <div class="card" style="margin-top:18px">
      <h3 style="margin-top:0;font-size:1rem">یادداشت پیگیری</h3>
      <textarea id="note-draft" rows="3" placeholder="تماس، تغییر شرایط، مشکل فنی…" style="width:100%"></textarea>
      <button type="button" class="btn btn-primary" style="margin-top:8px" data-add-note="${p.id}">ثبت یادداشت</button>
      <ul class="notes-list">${notes.map(n => `<li>${escapeHtml(n.body)}<div class="meta">${formatDateFa(n.created_at)}</div></li>`).join('') || '<li class="meta">هنوز یادداشتی نیست.</li>'}</ul>
    </div>
  `;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(s) {
  return escapeHtml(s).replace(/'/g, '&#39;');
}

function updateProvider(id, patch) {
  const i = store.providers.findIndex(p => p.id === id);
  if (i === -1) return;
  store.providers[i] = { ...store.providers[i], ...patch };
  saveStore(store);
}

function render() {
  if (currentView === 'dashboard') renderDashboard();
  if (currentView === 'providers' || currentView === 'detail') renderProviders();
  if (currentView === 'detail') renderDetail();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-view]');
  if (t) {
    e.preventDefault();
    setView(t.dataset.view);
    return;
  }
  const open = e.target.closest('[data-open-provider]');
  if (open) {
    e.preventDefault();
    setView('detail', open.dataset.openProvider);
    return;
  }
  const done = e.target.closest('[data-done-task]');
  if (done) {
    const task = store.tasks.find(x => x.id === done.dataset.doneTask);
    if (task) {
      task.status = 'done';
      saveStore(store);
      render();
    }
    return;
  }
  const review = e.target.closest('[data-review-today]');
  if (review) {
    updateProvider(review.dataset.reviewToday, { last_reviewed_at: new Date().toISOString() });
    render();
    return;
  }
  const noteBtn = e.target.closest('[data-add-note]');
  if (noteBtn) {
    const body = document.getElementById('note-draft')?.value?.trim();
    if (!body) return;
    store.notes.push({ id: uid('nte'), provider_id: noteBtn.dataset.addNote, body, created_at: new Date().toISOString() });
    saveStore(store);
    render();
    return;
  }
});

document.addEventListener('change', e => {
  const sel = e.target.closest('[data-task-status]');
  if (sel) {
    const task = store.tasks.find(x => x.id === sel.dataset.taskStatus);
    if (task) {
      task.status = sel.value;
      saveStore(store);
      renderProviders();
    }
    return;
  }
  const field = e.target.closest('[data-field]');
  if (field) {
    const id = field.dataset.pid;
    const key = field.dataset.field;
    let val = field.value;
    if (key === 'audience_segments') {
      val = val
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
    }
    updateProvider(id, { [key]: val });
    return;
  }
  const ch = e.target.closest('[data-channel]');
  if (ch) {
    const id = ch.dataset.pid;
    const p = store.providers.find(x => x.id === id);
    if (!p) return;
    const set = new Set(p.channels);
    if (ch.checked) set.add(ch.dataset.channel);
    else set.delete(ch.dataset.channel);
    updateProvider(id, { channels: [...set] });
  }
});

document.getElementById('btn-reset')?.addEventListener('click', () => {
  if (!confirm('دادهٔ محلی پاک و فهرست اولیه دوباره بارگذاری شود؟')) return;
  store = emptyStore();
  saveStore(store);
  render();
});

document.getElementById('filter-q')?.addEventListener('input', renderProviders);
document.getElementById('filter-status')?.addEventListener('change', renderProviders);

document.querySelectorAll('.nav-tabs button').forEach(btn => {
  btn.addEventListener('click', () => setView(btn.dataset.view));
});

setView('dashboard');