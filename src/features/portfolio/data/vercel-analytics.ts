import "server-only";

import { z } from "zod";

import type { InsightsData } from "../components/metrics-01";

const countsSchema = z.object({
  pageviews: z.number().int().nonnegative(),
  visitors: z.number().int().nonnegative(),
});

const dailySchema = z.array(
  countsSchema.extend({ timestamp: z.string().datetime() }),
);

const pagesSchema = z.array(
  countsSchema.extend({ requestPath: z.string().nullish() }),
);

// Both comparison periods fit within the Hobby plan's reporting window.
const PERIOD_DAYS = 14;
const DAY_MS = 86_400_000;

export async function getVercelAnalytics(): Promise<InsightsData | null> {
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  const projectId = process.env.VERCEL_ANALYTICS_PROJECT_ID;
  const teamId = process.env.VERCEL_ANALYTICS_TEAM_ID;
  if (!token || !projectId) return null;
  const project = { projectId, ...(teamId && { teamId }) };

  async function query<T>(
    endpoint: "count" | "aggregate",
    params: Record<string, string>,
    schema: z.ZodType<T>,
  ) {
    const url = new URL(
      `https://api.vercel.com/v1/query/web-analytics/visits/${endpoint}`,
    );
    url.search = new URLSearchParams({ ...project, ...params }).toString();

    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return null;

      const result = z
        .object({ data: schema })
        .safeParse(await response.json());
      return result.success ? result.data.data : null;
    } catch {
      return null;
    }
  }

  const now = Date.now();
  const dateAt = (offset: number) =>
    new Date(now + offset * DAY_MS).toISOString().slice(0, 10);
  const startDate = dateAt(-PERIOD_DAYS);
  const endDate = dateAt(-1);
  const today = dateAt(0);
  const current = { since: startDate, until: endDate };
  const endOfDay = (date: string) => `${date}T23:59:59.999Z`;

  const [totals, previous, daily, pages, todayCounts] = await Promise.all([
    query("count", { ...current, until: endOfDay(endDate) }, countsSchema),
    query(
      "count",
      {
        since: dateAt(-2 * PERIOD_DAYS),
        until: endOfDay(dateAt(-PERIOD_DAYS - 1)),
      },
      countsSchema,
    ),
    query(
      "aggregate",
      { ...current, by: "day", limit: String(PERIOD_DAYS) },
      dailySchema,
    ),
    query("aggregate", { ...current, by: "requestPath" }, pagesSchema),
    query("count", { since: today }, countsSchema),
  ]);

  if (!totals) return null;

  const daysByDate = new Map(
    daily?.map((day) => [day.timestamp.slice(0, 10), day]),
  );
  const series = daily
    ? Array.from({ length: PERIOD_DAYS }, (_, index) => {
        const date = dateAt(index - PERIOD_DAYS);
        const counts = daysByDate.get(date);
        return {
          date,
          visitors: counts?.visitors ?? 0,
          views: counts?.pageviews ?? 0,
        };
      })
    : [];

  const topPage = pages
    ?.filter(
      ({ requestPath, pageviews }) =>
        requestPath?.startsWith("/") && pageviews > 0,
    )
    .sort((a, b) => b.pageviews - a.pageviews)[0]?.requestPath;

  return {
    startDate,
    endDate,
    visitors: totals.visitors,
    views: totals.pageviews,
    todayViews: todayCounts?.pageviews ?? null,
    topPage: topPage ?? null,
    visitorsChange: percentChange(totals.visitors, previous?.visitors),
    viewsChange: percentChange(totals.pageviews, previous?.pageviews),
    series,
  };
}

function percentChange(current: number, previous: number | undefined) {
  return previous ? ((current - previous) / previous) * 100 : undefined;
}
