import Link from "next/link";
import type { ReactNode } from "react";
import { EmblemDots } from "@/components/brand/emblem-dots";
import { EMBLEM_BY_PATH } from "@/components/brand/emblems";
import { programmeArea } from "@/components/site/areas";
import { COURSES } from "@/data";
import { ArrowIcon } from "./icons";
import { HalftonePanel } from "./halftone-panel";

/**
 * The focused programmes as a grid of cards: a deep maroon halftone panel carrying the programme's
 * dot-matrix emblem and a small paper card of what it covers, then the title and who it is for.
 * The whole card is one link. Three across from `lg`, two from `sm`; on phones the panel is left out,
 * so seven cards are seven short rows, not three screens. Pass `courses` for a subset, and
 * `trailing` for a closing tile that fills the last row.
 */
export function ProgrammeCards({ courses = COURSES, trailing, className = "" }: { courses?: typeof COURSES; trailing?: ReactNode; className?: string }) {
  return <ul className={`grid gap-3 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
    {courses.map((course) => <li key={course.slug}>
      <Link href={`/${course.slug}`} className="group/card flex h-full flex-col bg-surface outline-offset-4 transition-shadow duration-200 hover:shadow-[0_20px_44px_-24px_rgb(42_22_20/0.5)]">
        <HalftonePanel tone="night" angle="160deg" className="flex min-h-[220px] items-start p-5 max-sm:hidden">
          <EmblemDots name={EMBLEM_BY_PATH[`/${course.slug}`]} tone="night" columns={30} className="absolute -bottom-4 -right-2 -z-10 size-[62%] opacity-80 transition-transform duration-500 ease-out group-hover/card:-translate-y-1" />
          <div className="w-full max-w-[15.5rem] bg-surface p-4">
            <p className="type-mono text-muted-foreground">Covers</p>
            <ul className="mt-2.5 space-y-1.5">
              {course.topics.slice(0, 3).map((topic) => <li key={topic} className="flex gap-2 text-[0.875rem] leading-[1.35] text-foreground first-letter:uppercase"><span aria-hidden="true" className="mt-[0.45em] size-1 shrink-0 bg-accent" /><span className="first-letter:uppercase">{topic}</span></li>)}
            </ul>
          </div>
        </HalftonePanel>
        <div className="flex flex-1 flex-col border border-border p-5 sm:border-t-0">
          <p className="type-mono text-muted-foreground">{programmeArea(course.pillar)}</p>
          <h3 className="mt-2 type-h3 text-foreground">{course.title}</h3>
          <p className="mt-2 type-ui text-copy">{course.audience}</p>
          <span className="mt-auto flex items-center gap-1.5 pt-5 text-[0.9375rem] font-medium text-foreground">View programme<ArrowIcon className="size-4 transition-transform duration-200 ease-out group-hover/card:translate-x-[3px]" /></span>
        </div>
      </Link>
    </li>)}
    {/* An optional closing tile that fills the last row (two columns wide from lg). */}
    {trailing && <li className="lg:col-span-2">{trailing}</li>}
  </ul>;
}
