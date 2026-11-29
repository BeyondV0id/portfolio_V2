import { ArrowRightDownIcon } from "@solar-icons/react/linear/arrow-right-down";
import { ArrowRightUpIcon } from "@solar-icons/react/linear/arrow-right-up";

import styles from "./insights.module.css";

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

const countFormat = new Intl.NumberFormat("en-US");
const changeFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function Insights({ data }: { data?: InsightsData | null }) {
  return (
    <section
      id="insights"
      aria-labelledby="insights-title"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 id="insights-title" className="section-title">
          insights.
        </h2>
        {data && (
          <p className="text-xs text-muted-foreground">
            {dateFormat.formatRange(
              new Date(data.startDate),
              new Date(data.endDate),
            )}
          </p>
        )}
      </div>
      {data ? (
        <>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            <InsightMetric
              label="Visitors"
              value={data.visitors}
              change={data.visitorsChange}
            />
            <InsightMetric
              label="Views"
              value={data.views}
              change={data.viewsChange}
            />
            <InsightMetric label="Today (UTC)" value={data.todayViews} />
            <InsightMetric label="Top page" value={data.topPage} />
          </dl>
          {data.series.length > 0 && <InsightsChart series={data.series} />}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Traffic stats are currently unavailable.
        </p>
      )}
    </section>
  );
}

function InsightMetric({
  label,
  value,
  change,
}: {
  label: string;
  value: number | string | null;
  change?: number;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-xl font-semibold tracking-tight break-all tabular-nums sm:text-2xl">
          {typeof value === "number"
            ? countFormat.format(value)
            : (value ?? "—")}
        </span>
        {change !== undefined && <MetricChange value={change} />}
      </dd>
    </div>
  );
}

function MetricChange({ value }: { value: number }) {
  const percent = Math.round(value * 10) / 10;
  const direction = percent > 0 ? "Up by " : "Down by ";
  const Icon = percent > 0 ? ArrowRightUpIcon : ArrowRightDownIcon;

  return (
    <span
      className={
        percent > 0
          ? "text-xs whitespace-nowrap text-green-700 tabular-nums dark:text-green-400"
          : percent < 0
            ? "text-xs whitespace-nowrap text-red-700 tabular-nums dark:text-red-400"
            : "text-xs whitespace-nowrap text-muted-foreground tabular-nums"
      }
    >
      {percent !== 0 && (
        <>
          <Icon
            className="mr-0.5 inline size-3.5 align-text-bottom"
            aria-hidden
          />
          <span className="sr-only">{direction}</span>
        </>
      )}
      {changeFormat.format(Math.abs(percent))}%
      <span className="sr-only"> compared with the previous period</span>
    </span>
  );
}

const chartWidth = 640;
const chartHeight = 160;
const plotPadding = 8;
const gridFractions = [0, 0.25, 0.5, 0.75, 1];

function InsightsChart({ series }: { series: InsightsDay[] }) {
  const max = series.reduce(
    (peak, day) => Math.max(peak, day.views, day.visitors),
    1,
  );
  const step = chartWidth / Math.max(series.length - 1, 1);
  const x = (index: number) =>
    series.length === 1 ? chartWidth / 2 : index * step;
  const y = (value: number) =>
    chartHeight - plotPadding - (value / max) * (chartHeight - 2 * plotPadding);

  function linePath(metric: "views" | "visitors") {
    const [first, ...remaining] = series;
    if (!first) return "";
    if (remaining.length === 0) return `M${x(0) - 1} ${y(first[metric])}h2`;

    let path = `M${x(0)} ${y(first[metric])}`;
    let previousY = y(first[metric]);
    remaining.forEach((day, index) => {
      const nextX = x(index + 1);
      const nextY = y(day[metric]);
      const midX = nextX - step / 2;
      path += `C${midX} ${previousY} ${midX} ${nextY} ${nextX} ${nextY}`;
      previousY = nextY;
    });
    return path;
  }

  return (
    <figure className="space-y-2 pt-2">
      <figcaption className="flex justify-end gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 rounded-full bg-foreground" aria-hidden />{" "}
          Views
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="h-0.5 w-3 rounded-full bg-muted-foreground/70"
            aria-hidden
          />{" "}
          Visitors
        </span>
      </figcaption>
      <svg
        aria-hidden
        className={`${styles.chart} block h-36 w-full sm:h-44`}
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        preserveAspectRatio="none"
        fill="none"
      >
        {gridFractions.map((fraction) => {
          const guideY = y(max * fraction);
          return (
            <line
              key={fraction}
              x1={0}
              x2={chartWidth}
              y1={guideY}
              y2={guideY}
              className="stroke-muted-foreground/25"
              strokeDasharray="2 5"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        <path
          d={linePath("visitors")}
          className={`${styles.line} stroke-muted-foreground/70`}
          pathLength={1}
          strokeWidth={3}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={linePath("views")}
          className={`${styles.line} stroke-foreground`}
          pathLength={1}
          strokeWidth={1.75}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {series.map((day, index) => {
          const left = Math.max(0, x(index) - step / 2);
          const right = Math.min(chartWidth, x(index) + step / 2);
          return (
            <rect
              key={day.date}
              x={left}
              width={right - left}
              height={chartHeight}
              fill="transparent"
            >
              <title>{`${dateFormat.format(new Date(day.date))} · ${countFormat.format(day.views)} views · ${countFormat.format(day.visitors)} visitors`}</title>
            </rect>
          );
        })}
      </svg>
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
          {series.map((day) => (
            <tr key={day.date}>
              <th scope="row">{dateFormat.format(new Date(day.date))}</th>
              <td>{countFormat.format(day.views)}</td>
              <td>{countFormat.format(day.visitors)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
