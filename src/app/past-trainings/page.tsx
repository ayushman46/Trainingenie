import type { Metadata } from "next";
import Link from "next/link";
import { slugify } from "@/components/catalogue/utils";
import { CompanyLinks } from "@/components/company/company-links";
import { OnThisPage } from "@/components/company/on-this-page";
import { PAST_TRAINING_GROUPS } from "@/components/company/past-training-groups";
import { Chip } from "@/components/sui/surfaces";
import { ClosingBand } from "@/components/tg/closing-band";
import { Label } from "@/components/tg/label";
import { PageHero } from "@/components/tg/page-hero";
import { Section } from "@/components/tg/section";
import { HEAD } from "@/components/tg/section-head";
import { TextLink } from "@/components/tg/text-link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Past Corporate Trainings", "Training topics recently delivered by TraininGenie: SAP DRC, Advanced Excel and VBA, AI for finance and procurement, leadership, and Design Thinking.", "/past-trainings");


// A link inside running text, set like TextLink: an ink underline that turns grey on hover (no red).
// An invisible ::before pads the hit area to at least 44px tall without moving the line or enlarging
// the focus ring.
const inlineLink = "relative text-foreground before:absolute before:inset-x-0 before:-inset-y-2 underline decoration-1 underline-offset-[0.14em] transition-colors duration-200 hover:text-accent";

// The hero aside: one jump link per group, to its heading. The counts stay beside each group's heading.
const chapters = PAST_TRAINING_GROUPS.map((group) => ({ href: `#group-${group.key}`, label: group.title }));

export default function Page() {
  return <>
    <PageHero crumbs={[{ label: "Past Trainings" }]} label="Company" title="Past Trainings" lead="Topics recently delivered: a selection of the training TraininGenie has run, spanning business tools, ERP and AI, leadership, team effectiveness, and innovation." secondary={{ label: "See clients", href: "/clients-and-testimonials" }} size="compact" aside={<OnThisPage items={chapters} />} />

    {/* A tight band under a compact hero, so the first training follows the hero (as the Clients
        page's cells do). Every group and training is open on the page: each has its own anchor
        (#group-…, #past-…), so a link or a search result can land on it. */}
    <Section id="topics" size="tight" divider labelledBy="past-topics">
      <div data-reveal>
        <Label>By training area</Label>
        <h2 id="past-topics" className="mt-4 max-w-[22ch] type-h2 text-foreground">Topics we have recently delivered.</h2>
      </div>
      {/* One block per area: the count, the area and its link over a strong rule, then its trainings
          as ruled paper cells (title, tags, what it covers, and its links). A training that has its
          own programme page links to it. */}
      <div className={`${HEAD.body} space-y-14 lg:space-y-20`}>{PAST_TRAINING_GROUPS.map((group) => <section key={group.key} aria-labelledby={`group-${group.key}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border-strong pb-5">
          <div>
            <p className="flex items-center gap-2 type-mono tabular-nums text-muted-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />{group.items.length} {group.items.length === 1 ? "training" : "trainings"}</p>
            <h3 id={`group-${group.key}`} className="mt-3 scroll-mt-28 type-h3 text-foreground">{group.title}</h3>
          </div>
          {group.area && <TextLink href={group.area.href} size="sm" arrow="right">Explore the area<span className="sr-only">: {group.area.title}</span></TextLink>}
        </div>
        <ul className="grid border-l border-border md:grid-cols-2">
          {group.items.map((item) => <li key={item.title} id={`past-${slugify(item.title)}`} className="flex scroll-mt-28 flex-col border-b border-r border-border bg-surface p-5 md:p-7 md:last:odd:col-span-2">
            <h4 className="type-h3 text-foreground">{item.title}</h4>
            <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-1.5">{item.tags.map((tag) => <li key={tag} className="flex"><Chip size="sm">{tag}</Chip></li>)}</ul>
            {item.about && <p className="mt-4 max-w-measure type-ui text-copy">{item.about}</p>}
            {/* Its links: the programme page when it has one, and an enquiry with the topic filled in.
                They wrap with 20px between lines so their hit areas never overlap. */}
            <div className="mt-auto flex flex-wrap gap-x-8 gap-y-5 pt-6">
              {item.programme && <TextLink href={item.programme.href} size="sm">See the programme<span className="sr-only">: {item.programme.title}</span></TextLink>}
              <TextLink href={`/contact-us?topic=${encodeURIComponent(item.title)}#enquiry`} size="sm">Discuss a similar programme<span className="sr-only">: {item.title}</span></TextLink>
            </div>
          </li>)}
        </ul>
      </section>)}</div>

      {/* The closing line closes the index itself as a two-tone statement, so the page has one enquiry prompt before the dark band */}
      <div className="mt-16 lg:mt-24">
        <p className="max-w-[26ch] type-statement text-foreground">Each new programme is shaped around the organization, the audience, and the desired outcome. <span className="text-muted-foreground"><Link href="/contact-us#enquiry" className={inlineLink}>Discuss a similar programme</Link> for your team.</span></p>
        <div className="mt-8"><TextLink href="/training-methodology" arrow="right">See how we work</TextLink></div>
      </div>
    </Section>

    <CompanyLinks current="/past-trainings" />
    <ClosingBand />
  </>;
}
