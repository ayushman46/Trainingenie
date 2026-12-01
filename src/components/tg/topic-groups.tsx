import Link from "next/link";
import type { ReactNode } from "react";
import { groupAnchor, plural, TOPIC_PROGRAMMES, type TopicGroup } from "@/components/catalogue/utils";
import { Badge, Chip } from "@/components/sui/surfaces";
import { COURSES } from "@/data";
import { UI_LABELS } from "@/data/site-copy";
import { ArrowIcon } from "./icons";

/**
 * A topic's link. As a row (area pages at every width, the catalogue below md) it fills its row: the
 * topic on the left, its tag on the right, at least 44px tall. As a chip (the catalogue from md) it
 * is Supply UI's Chip, wrapping with its neighbours; below md the chip's own box is dropped
 * (`display: contents`), so the same markup reads as a plain row there.
 */
const rowLink = "group/topic flex min-h-11 items-center justify-between gap-4 py-2.5";
const chipLink = "group/topic flex min-h-11 items-center justify-between gap-4 py-2.5 md:inline-flex md:min-h-0 md:items-stretch md:justify-start md:gap-0 md:py-0";
const chipBox = "h-auto min-h-8 whitespace-normal py-1.5 text-left leading-[1.3] transition-colors duration-200 max-md:contents md:group-hover/topic:border-foreground md:group-focus-visible/topic:border-foreground";

/** The topic's name: plain text in a row, a Chip in the catalogue's chip field. */
function TopicName({ topic, feature, children }: { topic: string; feature: boolean; children?: ReactNode }) {
  if (feature) return <span className="decoration-1 underline-offset-4 group-hover/topic:underline group-focus-visible/topic:underline">{topic}</span>;
  return <Chip size="sm" className={chipBox}><span className="max-md:text-[1rem] max-md:font-normal max-md:leading-[1.4]">{topic}</span>{children}</Chip>;
}

/**
 * A topic with a programme page: the topic and a bulb-red Badge. The badge reads "Focused programme"
 * when the page is the topic's own subject (ReactJS, ITIL, PRINCE2, Design Thinking) and "Related
 * programme" when the topic only leads to a broader page (the Lead Auditor and Lead Implementer
 * topics open the ISO 9001 and ISO 27001 pages), so a buyer is never promised a course the page does
 * not describe. The link's name starts with what it shows: "ITIL, Focused programme: ITIL 4 Foundation".
 */
function ProgrammeTopic({ topic, slug, title, feature }: { topic: string; slug: string; title: string; feature: boolean }) {
  const tag = topic.includes("Lead ") ? UI_LABELS.relatedTag : UI_LABELS.programmeTag;
  const badge = <Badge tone="primary" className="shrink-0">{tag}<ArrowIcon className="size-3 transition-transform duration-200 group-hover/topic:translate-x-[2px]" /></Badge>;
  return <Link href={`/${slug}`} aria-label={`${topic}, ${tag}: ${title}`} className={feature ? rowLink : chipLink}>
    {feature ? <><TopicName topic={topic} feature />{badge}</> : <>
      <TopicName topic={topic} feature={false}><span className="max-md:hidden">{badge}</span></TopicName>
      <span className="md:hidden">{badge}</span>
    </>}
  </Link>;
}

/**
 * Any other topic: a link to the enquiry form with the topic filled in, so no topic is a dead end.
 * A row shows a mono "Enquire →" tag at its right: always below md, so a tap is known to open the enquiry,
 * and on hover or keyboard focus from md. A chip darkens its edge instead. The tag's word is drawn by
 * CSS, so the page's text (copied, or read by a crawler) is the topic alone. Each topic has its own
 * URL, so these links are not prefetched: dozens would be fetched as they scroll by.
 */
function AskTopic({ topic, feature }: { topic: string; feature: boolean }) {
  return <Link href={`/contact-us?topic=${encodeURIComponent(topic)}#enquiry`} prefetch={false} aria-label={`Enquire about ${topic}`} className={feature ? rowLink : chipLink}>
    <TopicName topic={topic} feature={feature} />
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap type-mono text-muted-foreground transition-opacity duration-200 before:content-['Enquire'] ${feature ? "md:opacity-0 md:group-hover/topic:opacity-100 md:group-focus-visible/topic:opacity-100" : "md:hidden"}`}><ArrowIcon className="size-3.5" /></span>
  </Link>;
}

function Topic({ topic, feature }: { topic: string; feature: boolean }) {
  const programme = COURSES.find((course) => course.slug === TOPIC_PROGRAMMES[topic]);
  return programme ? <ProgrammeTopic topic={topic} slug={programme.slug} title={programme.title} feature={feature} /> : <AskTopic topic={topic} feature={feature} />;
}

const compactColumns = (count: number) => (count === 1 ? "" : count === 3 ? "md:grid-cols-2 lg:grid-cols-3" : count === 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-4");

/**
 * Every topic of an area as a ruled grid of paper cells, one per group: the group's number in mono,
 * its name, and its topic count as a large light figure, then its topics, each a link to its
 * programme page or to the enquiry form. Each cell is an anchor target (`#group-…`) with no
 * scroll-margin of its own: html's scroll-padding-top (96px) already clears the header on arrival
 * from another page, and SmoothAnchors uses the same 96px for same-page clicks.
 *
 * `feature` (area pages): two cells across, type-h3 group names, the topics as ruled rows (with their
 * one-line `notes` where given); with an odd number of groups the last cell spans both columns and
 * its rows run in two columns, so no cell of the grid is left empty. `compact` (catalogue): up to four cells across, the topics as chips
 * from md and as rows below it. A single group spreads its rows over columns instead. `hideTitle`
 * keeps a lone group's title for screen readers only, for when it would just repeat the section
 * heading above it.
 */
export function TopicGroups({ groups, variant = "feature", headingLevel = 3, hideTitle = false, notes, className = "" }: { groups: TopicGroup[]; variant?: "feature" | "compact"; headingLevel?: 3 | 4; hideTitle?: boolean; notes?: Record<string, string>; className?: string }) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  const feature = variant === "feature";
  const single = groups.length === 1;
  const grid = feature ? (single ? "" : "md:grid-cols-2") : compactColumns(groups.length);
  // A feature cell whose rows run in two columns from md: a lone group, or the last of an odd number,
  // which spans the grid's two columns. Its rows all keep their rule, as the first column's last row
  // is not the list's last; below md the list is one column, so the last row drops it.
  const spread = (index: number) => feature && (single || (groups.length % 2 === 1 && index === groups.length - 1));
  const list = (index: number) => feature
    ? spread(index) ? "md:columns-2 md:gap-x-12" : ""
    : "md:flex md:flex-wrap md:gap-1.5";
  const item = (index: number) => feature
    ? `break-inside-avoid border-b border-border type-body text-foreground max-md:text-[1rem] ${single ? "" : spread(index) ? "max-md:last:border-b-0" : "last:border-b-0"}`
    : "max-md:border-b max-md:border-border max-md:last:border-b-0 type-small text-foreground";
  return <div className={`grid border-l border-t border-border ${grid} ${className}`}>
    {groups.map((group, index) => <div key={group.title} id={groupAnchor(group.title)} className={`min-w-0 border-b border-r border-border bg-surface p-5 lg:p-6 ${!single && spread(index) ? "md:col-span-2" : ""}`}>
      <div className={hideTitle ? "sr-only" : "flex items-start justify-between gap-4"}>
        <div className="min-w-0">
          {!single && <p aria-hidden="true" className="type-mono tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</p>}
          <Heading className={`${single ? "" : "mt-2"} ${feature ? "type-h3" : "type-h4"} text-foreground`}>{group.title}</Heading>
        </div>
        <p className="flex shrink-0 items-baseline gap-1.5">
          <span className={feature ? "type-figure text-foreground" : "text-[2.25rem] font-normal leading-none tracking-[-0.04em] tabular-nums text-foreground [font-family:var(--font-display)]"}>{group.items.length}</span>
          <span className="type-mono text-muted-foreground">{plural(group.items.length, "topic").split(" ")[1]}</span>
        </p>
      </div>
      <ul className={`${hideTitle ? "" : `border-t border-border ${feature ? "mt-5 pt-1" : "mt-4 md:pt-4"}`} ${list(index)}`}>
        {group.items.map((topic) => <li key={topic} className={item(index)}>
          <Topic topic={topic} feature={feature} />
          {notes?.[topic] && <p className="-mt-1 max-w-measure pb-3 type-small text-copy">{notes[topic]}</p>}
        </li>)}
      </ul>
    </div>)}
  </div>;
}
