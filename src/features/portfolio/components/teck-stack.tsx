import { ChartIcon } from "@solar-icons/react/linear/chart";
import { CodeSquareIcon } from "@solar-icons/react/linear/code-square";
import { DatabaseIcon } from "@solar-icons/react/linear/database";
import { PaletteIcon } from "@solar-icons/react/linear/palette";
import { SettingsIcon } from "@solar-icons/react/linear/settings";
import { WindowFrameIcon } from "@solar-icons/react/linear/window-frame";
import Image from "next/image";

import { PortfolioList } from "@/components/ui/portfolio-list";
import { PortfolioMark } from "@/components/ui/portfolio-mark";
import { TECH_STACK } from "@/features/portfolio/data";
import type { TechStack } from "@/features/portfolio/types/tech-stack";
import { cn } from "@/lib/utils";

const STACK_GROUPS = [
  { label: "Language", Icon: CodeSquareIcon },
  { label: "Frontend", Icon: WindowFrameIcon },
  { label: "Backend & Database", Icon: DatabaseIcon },
  { label: "Workflow & AI", Icon: SettingsIcon },
  { label: "Data & Analytics", Icon: ChartIcon },
  { label: "Design", Icon: PaletteIcon },
] satisfies {
  label: ReturnType<typeof getStackGroup>;
  Icon: typeof CodeSquareIcon;
}[];

const BACKEND_KEYS = new Set([
  "nodejs",
  "bun",
  "expressjs",
  "trpc",
  "fastapi",
  "flask",
  "nginx",
  "bullmq",
  "dotenv",
]);

const DATA_KEYS = new Set([
  "pandas",
  "numpy",
  "scikit-learn",
  "matplotlib",
  "seaborn",
  "tableau",
  "streamlit",
]);

const SQUARE_BADGE_KEYS = new Set([
  "typescript",
  "js",
  "expressjs",
  "trpc",
  "better-auth",
  "paper",
]);

function getStackGroup({ key, categories }: TechStack) {
  if (
    key === "next" ||
    categories.some((category) =>
      ["UI Library", "Component Library", "Animation"].includes(category),
    )
  ) {
    return "Frontend";
  }
  if (categories.includes("Language")) return "Language";
  if (
    BACKEND_KEYS.has(key) ||
    categories.some((category) =>
      ["Database", "Auth Services", "ORM"].includes(category),
    )
  ) {
    return "Backend & Database";
  }
  if (DATA_KEYS.has(key)) return "Data & Analytics";
  if (categories.includes("Design Tool")) return "Design";
  return "Workflow & AI";
}

function getIconPath(icon: string) {
  return icon.startsWith("/") ? icon : `/icons/${icon}`;
}

export function TeckStack() {
  const technologiesByGroup = Object.groupBy(TECH_STACK, getStackGroup);
  const visibleGroups = STACK_GROUPS.flatMap((group) => {
    const technologies = technologiesByGroup[group.label];
    return technologies?.length ? [{ ...group, technologies }] : [];
  });

  return (
    <section id="stack" className="flex flex-col gap-5">
      <h2 className="section-title">stack.</h2>

      <PortfolioList>
        {visibleGroups.map(({ label, Icon, technologies }) => (
          <li
            key={label}
            data-fluid-item
            className="grid items-start gap-x-3 gap-y-2 rounded-xl px-3 py-4 sm:grid-cols-[11.5rem_minmax(0,1fr)]"
          >
            <h3 className="flex items-center gap-2 text-[15px] leading-snug font-medium text-foreground">
              <PortfolioMark>
                <Icon className="size-[18px]" />
              </PortfolioMark>
              {label}
            </h3>

            <ul
              aria-label={label}
              className="flex flex-wrap gap-2 sm:min-h-9 sm:content-center"
            >
              {technologies.map((tech) => (
                <li key={tech.key} className="flex">
                  <TechnologyLink tech={tech} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </PortfolioList>
    </section>
  );
}

function TechnologyLink({ tech }: { tech: TechStack }) {
  const darkIcon = tech.theme ? tech.darkIcon : undefined;
  const iconClassName = cn(
    "size-full object-contain",
    SQUARE_BADGE_KEYS.has(tech.key) && "rounded-full",
  );

  return (
    <a
      href={
        tech.href ??
        `https://www.google.com/search?q=${encodeURIComponent(tech.title)}`
      }
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-[0.75rem] bg-portfolio-tag p-0.5 pe-2 text-xs text-muted-foreground transition-[color,transform] duration-150 ease-[var(--ease-out)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.97]"
    >
      <span className="flex size-5 shrink-0 items-center rounded-full bg-surface p-[0.1875rem] dark:bg-background">
        <Image
          src={getIconPath(tech.icon)}
          alt=""
          width={14}
          height={14}
          className={cn(iconClassName, darkIcon && "dark:hidden")}
          unoptimized
        />
        {darkIcon && (
          <Image
            src={getIconPath(darkIcon)}
            alt=""
            width={14}
            height={14}
            className={cn(iconClassName, "hidden dark:block")}
            unoptimized
          />
        )}
      </span>
      {tech.title}
    </a>
  );
}
