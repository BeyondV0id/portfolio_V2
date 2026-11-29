import { tz } from "@date-fns/tz";
import { format } from "date-fns";

import Grid from "@/components/charts/grid";
import LineChart, { Line } from "@/components/charts/line-chart";
import { ChartTooltip } from "@/components/charts/tooltip";

import { Metric, MetricChange, MetricLabel, MetricValue } from "./metric";
import styles from "./metrics-01.module.css";

type InsightsDay = { date: string; visitors: number; views: number };

export type InsightsData = {
  startDate: string;
  endDate: string;
  visitors: number;
  views: number;
  todayViews: number | null;
  topPage: string | null;
  visitorsChange?: number;
  viewsChange?: number;
  series: InsightsDay[];
};

const utc = tz("UTC");

export function Metrics01({ data }: { data: InsightsData | null }) {
  return (
    <section
      id="insights"
      aria-labelledby="insights-title"
      className={styles.metrics}
    >
      <h2
        id="insights-title"
        className="ml-4 text-3xl font-medium tracking-tight"
      >
        Insights
        {data && (
          <sup className="top-[-0.75em] ml-1 text-sm font-medium tracking-normal text-muted-foreground">
            ({format(data.startDate, "dd.MM", { in: utc })} –{" "}
            {format(data.endDate, "dd.MM", { in: utc })})
          </sup>
        )}
      </h2>

      {data ? (
        <>
          <dl className="grid grid-cols-2 md:grid-cols-4">
            <Metric>
              <MetricLabel>
                Visitors
                <MetricChange value={data.visitorsChange ?? null} />
              </MetricLabel>
              <MetricValue>{data.visitors.toLocaleString("en-US")}</MetricValue>
            </Metric>
            <Metric>
              <MetricLabel>
                Views
                <MetricChange value={data.viewsChange ?? null} />
              </MetricLabel>
              <MetricValue>{data.views.toLocaleString("en-US")}</MetricValue>
            </Metric>
            <Metric>
              <MetricLabel>Today (UTC)</MetricLabel>
              <MetricValue>
                {data.todayViews?.toLocaleString("en-US") ?? "—"}
              </MetricValue>
            </Metric>
            <Metric>
              <MetricLabel>Top page</MetricLabel>
              <MetricValue className="wrap-anywhere">
                {data.topPage ?? "—"}
              </MetricValue>
            </Metric>
          </dl>

          {data.series.length > 0 ? (
            <>
              <LineChart
                className="md:aspect-3/1!"
                data={data.series}
                margin={{ top: 16, right: 32, bottom: 40, left: 32 }}
                style={{ touchAction: "pan-y" }}
              >
                <Grid horizontal />
                <Line
                  dataKey="views"
                  stroke="var(--chart-line-secondary)"
                  strokeWidth={2}
                />
                <Line
                  dataKey="visitors"
                  stroke="var(--chart-line-primary)"
                  strokeWidth={2}
                />
                <ChartTooltip
                  dateLabels={data.series.map(({ date }) =>
                    format(date, "MMM d", { in: utc }),
                  )}
                  rowLabels={{ views: "Views", visitors: "Visitors" }}
                />
              </LineChart>
              <table className="sr-only">
                <caption>Daily traffic</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Views</th>
                    <th scope="col">Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {data.series.map(({ date, views, visitors }) => (
                    <tr key={date}>
                      <th scope="row">{format(date, "MMM d", { in: utc })}</th>
                      <td>{views.toLocaleString("en-US")}</td>
                      <td>{visitors.toLocaleString("en-US")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <div className="grid aspect-2/1 w-full place-content-center md:aspect-3/1">
              <p className="text-muted-foreground">
                No daily traffic data available.
              </p>
            </div>
          )}
        </>
      ) : (
        <p className="px-4 py-3 text-sm text-muted-foreground">
          Traffic stats are currently unavailable.
        </p>
      )}
    </section>
  );
}
