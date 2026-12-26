import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  SITE_STATUS_LABELS,
  type SiteStatus,
  formatChannels,
  listProviders,
  providerTaskProgress,
} from '@/lib/creditOps';
import { cn } from '@/lib/utils';

export default function OpsProvidersList() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<SiteStatus | 'all'>('all');

  const rows = useMemo(() => {
    const all = listProviders();
    return all.filter(p => {
      if (status !== 'all' && p.site_status !== status) return false;
      if (!q.trim()) return true;
      const hay = `${p.name} ${p.audience_segments.join(' ')} ${p.internal_owner}`.toLowerCase();
      return hay.includes(q.trim().toLowerCase());
    });
  }, [q, status]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-2xl font-bold">فهرست طرح‌های اعتباری</h2>
        <p className="text-sm text-muted-foreground">
          {rows.length} مورد · کانال فروش و مخاطب هر طرح را از همینجا نگه می‌دارید و پیشرفت چک‌لیست را می‌بینید.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="جستجو نام طرح، مخاطب، مسئول داخلی…"
                className="pr-9"
              />
            </div>
            <Select value={status} onValueChange={v => setStatus(v as SiteStatus | 'all')}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="وضعیت سایت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                {(Object.keys(SITE_STATUS_LABELS) as SiteStatus[]).map(key => (
                  <SelectItem key={key} value={key}>
                    {SITE_STATUS_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
      </div>

      <div className="surface-card overflow-x-auto">
        <table className="w-full min-w-[720px] text-right text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-muted-foreground">
              <th className="px-4 py-3 font-medium">طرح</th>
              <th className="px-4 py-3 font-medium">کانال</th>
              <th className="px-4 py-3 font-medium">مخاطب</th>
              <th className="px-4 py-3 font-medium">وضعیت سایت</th>
              <th className="px-4 py-3 font-medium">چک‌لیست</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(p => {
              const progress = providerTaskProgress(p.id);
              const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
              return (
                <tr key={p.id} className="border-b border-border/80 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link to={`/ops/providers/${p.id}`} className="font-semibold text-primary hover:underline">
                      {p.name}
                    </Link>
                    {p.internal_owner && (
                      <p className="mt-0.5 text-xs text-muted-foreground">مسئول: {p.internal_owner}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatChannels(p.channels)}</td>
                  <td className="max-w-xs px-4 py-3 text-muted-foreground">
                    {p.audience_segments.length ? p.audience_segments.join(' · ') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.site_status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="num text-xs text-muted-foreground">
                        {progress.done}/{progress.total}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: SiteStatus }) {
  const tone =
    status === 'active'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : status === 'paused'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : status === 'pending'
          ? 'border-sky-200 bg-sky-50 text-sky-900'
          : 'border-border bg-muted text-muted-foreground';
  return (
    <Badge variant="outline" className={cn('font-normal', tone)}>
      {SITE_STATUS_LABELS[status]}
    </Badge>
  );
}