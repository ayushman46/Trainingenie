import type { Metadata } from "next";
import Link from "next/link";
import { EmblemDots } from "@/components/brand/emblem-dots";
import { EMBLEM_BY_PATH } from "@/components/brand/emblems";
import { TOTAL_TOPICS } from "@/components/site/areas";
import { ClosingBand } from "@/components/tg/closing-band";
import { HalftonePanel } from "@/components/tg/halftone-panel";
import { ArrowIcon } from "@/components/tg/icons";
import { PageHero } from "@/components/tg/page-hero";
import { LinkRows } from "@/components/tg/programme-list";
import { Section } from "@/components/tg/section";
import { HEAD, SectionHead } from "@/components/tg/section-head";
import { ARTICLES } from "@/content/articles";
import { COMPANY_NAME, COURSES, FAQS, METHOD_STEPS, TRAINING_PILLARS } from "@/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Corporate Training Blog and Resources", "Plain answers to the questions training buyers ask, starting with ITIL vs PRINCE2, plus the site's reference pages on topics, method and past trainings.", "/blog");

// The kinds of resource named in the page introduction, named on one line as forthcoming.
const forthcoming = ["More articles", "Buyer guides", "Checklists", "Practical learning resources"];

// Pages on the site that already work as reference material, in the order a buyer would read them.
// The past-training total is not promoted until the owner supplies real scale numbers.
const available = [
  { href: "/corporate-training-services", title: "All training topics", meta: `${TOTAL_TOPICS} topics across ${TRAINING_PILLARS.length} training areas` },
  { href: "/corporate-training-services#programmes", title: "Focused programmes", meta: `${COURSES.length} programme pages, explained in depth` },
  { href: "/training-methodology", title: "How we work", meta: `${METHOD_STEPS.length} steps, from requirement to review` },
  { href: "/past-trainings", title: "Past trainings", meta: "Recently delivered topics, by training area" },
  { href: "/faqs", title: "FAQs", meta: `${FAQS.length} questions answered` },
  { href: "/about-us", title: "About TraininGenie", meta: "The company, its founder and its values" },
];

// Nike's inline link, as TextLink: ink with a 1px underline that stays on hover while the colour turns grey.
const inlineLink = "font-medium text-foreground underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-muted-foreground";

// "2026-11-23" -> "23 November 2026", without depending on the build machine's time zone.
function longDate(iso: string) { const [year, month, day] = iso.split("-").map(Number); return `${day} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][month - 1]} ${year}`; }

// The newest article leads as a feature card; any others follow as ruled rows.
const [lead, ...others] = ARTICLES;
// The programme pages an article links to, by title, as its topic chips.
const articleTopics = (slugs: string[]) => slugs.flatMap((slug) => COURSES.filter((course) => course.slug === slug)).map((course) => course.title.replace(/ Training$/, ""));

export default function Page() {
  return <>
    <PageHero crumbs={[{ label: "Blog" }]} label="Blog" title="Blog and Resources" lead="Insights, buyer guides, checklists, and practical learning resources from TraininGenie." />

    {/* The articles lead. The newest is a feature card: a bulb-red halftone panel carrying the blog's dot-matrix
        emblem and the article's topics, beside a paper card with the question it answers, its one-line summary and
        its date. The whole card is one link. Older articles follow as ruled rows. */}
    <Section divider labelledBy="articles">
      <SectionHead id="articles" layout="stack" label="Articles" title="Questions training buyers ask, answered." />
      {lead && <Link href={`/blog/${lead.slug}`} data-reveal className={`${HEAD.body} group/card grid bg-surface outline-offset-4 transition-shadow duration-200 hover:shadow-[0_20px_44px_-24px_rgb(42_22_20/0.5)] lg:grid-cols-12`}>
        <HalftonePanel angle="160deg" className="flex min-h-[200px] flex-col justify-between p-5 sm:min-h-[260px] sm:p-8 lg:col-span-5 lg:min-h-[360px]">
          <EmblemDots name={EMBLEM_BY_PATH["/blog"]} tone="night" columns={30} className="absolute -bottom-6 -right-4 -z-10 size-[58%] opacity-80 transition-transform duration-500 ease-out group-hover/card:-translate-y-1" />
          <span className="flex w-fit items-center gap-2 bg-surface px-2.5 py-1.5 type-mono text-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />Latest article</span>
          <span className="flex flex-wrap gap-2">{articleTopics(lead.courses).map((topic) => <span key={topic} className="bg-night px-2.5 py-1.5 type-mono text-night-foreground">{topic}</span>)}</span>
        </HalftonePanel>
        <span className="flex flex-col border border-border p-5 max-lg:border-t-0 sm:p-8 lg:col-span-7 lg:border-l-0 lg:p-10">
          <span className="type-mono text-muted-foreground">Updated {longDate(lead.updated)} <span aria-hidden="true">/</span> By {COMPANY_NAME}</span>
          <h3 className="mt-4 max-w-[20ch] type-h2 text-foreground">{lead.title}</h3>
          <span className="mt-4 block max-w-measure type-lead text-copy">{lead.description}</span>
          <span className="mt-auto flex items-center gap-1.5 pt-8 text-[1rem] font-medium text-foreground">Read the article<ArrowIcon className="size-4 transition-transform duration-200 ease-out group-hover/card:translate-x-[3px]" /></span>
        </span>
      </Link>}
      {others.length > 0 && <LinkRows className="mt-8" items={others.map((article) => ({ href: `/blog/${article.slug}`, title: article.title, meta: article.description }))} />}
    </Section>

    <Section tone="tint" labelledBy="read-now">
      <SectionHead id="read-now" label="Reference pages" title="Pages to start with." intro="Also on the site: what TraininGenie teaches, how training is shaped, and what has been delivered." />
      {/* The reference pages as a ruled grid of paper cells, each one link behind its mono number; three to a row
          on desktop. */}
      <ul data-reveal className={`${HEAD.body} grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3`}>
        {available.map((resource, index) => <li key={resource.href} className="flex">
          <Link href={resource.href} className="group/cell flex min-h-[9.5rem] flex-1 flex-col bg-surface p-5 transition-colors duration-200 hover:bg-background focus-visible:rounded-none sm:p-6">
            <span aria-hidden="true" className="type-mono tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
            <span className="mt-4 flex items-center justify-between gap-4 type-h4 text-foreground">{resource.title}<ArrowIcon className="size-4 shrink-0 text-muted-foreground transition-[color,translate] duration-200 group-hover/cell:translate-x-[3px] group-hover/cell:text-foreground" /></span>
            <span className="mt-1.5 type-ui tabular-nums text-copy">{resource.meta}</span>
          </Link>
        </li>)}
      </ul>
    </Section>

    {/* What is being written: the split head, then the resource types from column 4, under the heading, as mono
        chips rather than rows that look like links, as nothing is written under them yet. A real list, so screen
        readers count the names. */}
    <Section labelledBy="blog-status">
      <SectionHead id="blog-status" label="In preparation" title="More articles, buyer guides, and practical learning resources are on the way." intro={<>In the meantime, browse the <Link href="/corporate-training-services" className={inlineLink}>training catalogue</Link> or read the <Link href="/faqs" className={inlineLink}>FAQs</Link>.</>} />
      <ul className={`${HEAD.action} flex flex-wrap gap-2 lg:ml-col-4`}>{forthcoming.map((title) => <li key={title} className="border border-border-strong px-3 py-2 type-mono text-foreground">{title}</li>)}</ul>
    </Section>

    <ClosingBand />
  </>;
}
