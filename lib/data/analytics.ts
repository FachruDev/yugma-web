import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

export const RANGES = { "7": 7, "30": 30, "90": 90 } as const;
export type DailyPoint = { day: string; value: number };

async function rows<T>(query: ReturnType<typeof sql>) {
  const res = await db.execute(query);
  return res.rows as T[];
}

/** Daily series in Jakarta time with zero-filled gaps. */
function dailySeries(table: "page_views" | "security_events", days: number, where = sql`true`, distinctVisitor = false) {
  const measure = distinctVisitor ? sql`count(distinct t.visitor)` : sql`count(t.id)`;
  return rows<{ day: string; value: number }>(sql`
    with days as (
      select generate_series(
        (now() at time zone 'Asia/Jakarta')::date - (${days}::int - 1),
        (now() at time zone 'Asia/Jakarta')::date,
        interval '1 day'
      )::date as day
    )
    select to_char(days.day, 'YYYY-MM-DD') as day, ${measure}::int as value
    from days
    left join ${sql.identifier(table)} t
      on (t.created_at at time zone 'Asia/Jakarta')::date = days.day and ${where}
    group by days.day
    order by days.day
  `);
}

export async function getTrafficReport(days: number) {
  const since = sql`now() - make_interval(days => ${days})`;
  const [totals, today, daily, pages, referrers, devices, countries] = await Promise.all([
    rows<{ views: number; visitors: number }>(sql`
      select count(*)::int as views, count(distinct visitor)::int as visitors
      from page_views where created_at >= ${since}`),
    rows<{ views: number; visitors: number }>(sql`
      select count(*)::int as views, count(distinct visitor)::int as visitors
      from page_views where (created_at at time zone 'Asia/Jakarta')::date = (now() at time zone 'Asia/Jakarta')::date`),
    dailySeries("page_views", days),
    rows<{ path: string; views: number; visitors: number }>(sql`
      select path, count(*)::int as views, count(distinct visitor)::int as visitors
      from page_views where created_at >= ${since}
      group by path order by views desc limit 12`),
    rows<{ source: string; views: number }>(sql`
      select referrer as source, count(*)::int as views
      from page_views where created_at >= ${since} and referrer <> ''
      group by referrer order by views desc limit 8`),
    rows<{ device: string; views: number }>(sql`
      select device, count(*)::int as views
      from page_views where created_at >= ${since}
      group by device order by views desc`),
    rows<{ country: string; views: number }>(sql`
      select country, count(*)::int as views
      from page_views where created_at >= ${since} and country <> ''
      group by country order by views desc limit 8`),
  ]);
  return { totals: totals[0], today: today[0], daily, pages, referrers, devices, countries };
}

/** Page titles for analytics paths like /berita/slug and /lowongan/slug. */
export async function getContentTitles() {
  const list = await rows<{ path: string; title: string }>(sql`
    select '/berita/' || slug as path, title from posts
    union all
    select '/lowongan/' || slug as path, title from jobs`);
  return new Map(list.map((r) => [r.path, r.title]));
}

const SUSPICIOUS = sql`type in ('login_failed', 'login_blocked', 'honeypot', 'rate_limited', 'upload_rejected')`;

export async function getSecurityReport(days: number) {
  const since = sql`now() - make_interval(days => ${days})`;
  const [counts, daily, ips, recent, sessions] = await Promise.all([
    rows<{ type: string; n: number }>(sql`
      select type, count(*)::int as n from security_events
      where created_at >= ${since} group by type`),
    dailySeries("security_events", days, sql`t.type in ('login_failed', 'login_blocked', 'honeypot', 'rate_limited', 'upload_rejected')`),
    rows<{ ip: string; n: number; failed: number; bots: number; last_seen: string; emails: string }>(sql`
      select ip, count(*)::int as n,
        count(*) filter (where type in ('login_failed', 'login_blocked'))::int as failed,
        count(*) filter (where type = 'honeypot')::int as bots,
        max(created_at)::text as last_seen,
        coalesce(string_agg(distinct nullif(email, ''), ', '), '') as emails
      from security_events
      where created_at >= ${since} and ${SUSPICIOUS} and ip <> ''
      group by ip order by n desc limit 10`),
    rows<{ id: number; type: string; email: string; ip: string; user_agent: string; path: string; detail: string; created_at: string }>(sql`
      select id, type, email, ip, user_agent, path, detail, created_at::text
      from security_events order by created_at desc limit 60`),
    rows<{ id: string; user_id: number; name: string; email: string; created_at: string; expires_at: string }>(sql`
      select s.id, s.user_id, u.name, u.email, s.created_at::text, s.expires_at::text
      from sessions s join users u on u.id = s.user_id
      where s.expires_at > now() order by s.created_at desc limit 50`),
  ]);
  const byType = Object.fromEntries(counts.map((c) => [c.type, c.n])) as Record<string, number>;
  return { byType, daily, ips, recent, sessions };
}
