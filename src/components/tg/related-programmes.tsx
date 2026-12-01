import { COURSES } from "@/data";
import { ProgrammeCards } from "./programme-cards";

/**
 * Related programmes as the site's programme cards (the deep maroon halftone panel with the
 * programme's emblem and what it covers, then its title and who it is for), in the order given.
 * Three across from `lg`, two from `sm`. Each card is one link to the programme's page.
 */
export function RelatedProgrammes({ items, className = "" }: { items: { slug: string }[]; className?: string }) {
  const courses = items.map((item) => COURSES.find((course) => course.slug === item.slug)).filter((course) => course !== undefined);
  return <ProgrammeCards courses={courses} className={className} />;
}
