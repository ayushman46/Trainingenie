import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BULB_DARK, BULB_LIGHT, ParticleBulb } from "@/components/brand/particle-bulb";
import { Cin } from "@/components/company/cin";
import { AREAS, TOTAL_TOPICS } from "@/components/site/areas";
import { GROUPS_BY_AREA } from "@/components/catalogue/utils";
import { Accordion, AccordionItem } from "@/components/sui/tabs";
import { AreaTabs } from "@/components/tg/area-tabs";
import { ButtonLink } from "@/components/tg/button";
import { CircuitField } from "@/components/tg/circuit-field";
import { HalftonePanel } from "@/components/tg/halftone-panel";
import { ArrowIcon } from "@/components/tg/icons";
import { ClosingBand } from "@/components/tg/closing-band";
import { Container } from "@/components/tg/container";
import { FactList } from "@/components/tg/fact-list";
import { Label } from "@/components/tg/label";
import { LogoCells } from "@/components/tg/logo-cells";
import { PhaseLine } from "@/components/tg/phase-line";
import { ProgrammeCards } from "@/components/tg/programme-cards";
import { RowLink } from "@/components/tg/programme-list";
import { StatRow } from "@/components/tg/stat-row";
import { Section } from "@/components/tg/section";
import { HEAD, SectionHead } from "@/components/tg/section-head";
import { TextLink } from "@/components/tg/text-link";
import { COMPANY_NAME, COMPANY_TAGLINE, CONTACT_INFO, COURSES, FAQS, LEGAL_ENTITY, SITE_URL, TRAINING_PILLARS } from "@/data";
import { AUDIENCE_LINKS, AUDIENCES, DELIVERY_FORMATS, LANDING_HERO, LANDING_POINTS, PRIMARY_CTA, UI_LABELS } from "@/data/site-copy";
import { jsonLd, ORGANIZATION_ID, SEO_KEYWORDS, WEBSITE_ID } from "@/lib/seo";

const homepageDescription = "TraininGenie provides corporate training in India across technology, leadership, soft skills, ITIL, PRINCE2, Agile, ISO standards and GRC.";
export const metadata: Metadata = { title: { absolute: `${COMPANY_NAME} | Corporate Training Company in India` }, description: homepageDescription, keywords: SEO_KEYWORDS, alternates: { canonical: `${SITE_URL}/` }, openGraph: { title: `${COMPANY_NAME} | Corporate Training Company in India`, description: homepageDescription, url: `${SITE_URL}/`, siteName: COMPANY_NAME, type: "website", locale: "en_IN" }, twitter: { card: "summary_large_image", title: `${COMPANY_NAME} | Corporate Training Company in India`, description: homepageDescription }, robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } } };

// The slogan, the hero's display line, one word per span so the last one can carry the CSS full stop.
const sloganWords = COMPANY_TAGLINE.split(" ");

// The page's one-line description: a quiet caption under the bulb from lg (its last line on the logo
// row's bottom edge), and at the end of the text column on phones, so the bulb has its whole column there.
const heroCaption = "Corporate training and professional learning in India";

// "Who it is for": each audience (existing copy) leads to the page most relevant to it (AUDIENCE_LINKS,
// in the site copy), and its row names that page under the audience, so each link says where it goes:
// a programme page by its title, the other pages by their name or the part of the page it opens.
const destinationName: Record<string, string> = {
  ...Object.fromEntries(COURSES.map((course) => [`/${course.slug}`, course.title])),
  "/technology-training": "Technology Training",
  "/what-we-do": "What we do",
  "/past-trainings#group-technology-training": "Past trainings: business tools, ERP and AI",
  "/leadership-soft-skills-training": "Leadership and Soft Skills",
  "/leadership-soft-skills-training#topics": "Leadership and soft skills topics",
  "/leadership-soft-skills-training#senior-leaders": "Leadership and Soft Skills: for senior leaders",
  "/leadership-soft-skills-training#group-problem-solving-and-growth": "Campus to Corporate and related topics",
};
// "Managers and new joiners" shows as three rows here: senior managers lead to the leadership area's
// pointer for senior leaders, managers to its topics band (Team Management), and new joiners to the group
// that holds Campus to Corporate.
const SPLIT_AUDIENCES: Record<string, [label: string, href: string][]> = {
  "Managers and new joiners": [["Senior managers and leadership teams", "/leadership-soft-skills-training#senior-leaders"], ["Managers, supervisors and team leads", "/leadership-soft-skills-training#topics"], ["New joiners", "/leadership-soft-skills-training#group-problem-solving-and-growth"]],
};
const audienceRows = AUDIENCES.flatMap((audience) => SPLIT_AUDIENCES[audience] ?? [[audience, AUDIENCE_LINKS[audience] ?? "/what-we-do"]]).map(([label, href]) => ({ label, href, meta: destinationName[href] }));

// The founder facts beside the Company statement. The full company record lives on /about-us. The CIN
// is the copyable, tabular one used there, so it can be pasted into a registry search.
const companyFacts: [string, ReactNode][] = [
  ["Founder Director", "Mousumi Chakraborty"],
  ["Based in", "Bengaluru, India"],
  ["Company", LEGAL_ENTITY.name],
  ["CIN", <Cin key="cin" copyFirst />],
  ["Incorporated", LEGAL_ENTITY.incorporatedLabel],
];

// The four areas for the tabbed section: the area page's own groups, with their topic counts.
const areaTabs = AREAS.map((area) => ({ slug: area.slug, href: area.href, short: area.short, title: area.title, meta: area.meta, intro: area.intro, topics: area.topics, sample: area.sample, groups: (GROUPS_BY_AREA[area.slug] ?? []).map((group) => ({ name: group.title, count: group.items.length })) }));
// The questions a buyer asks before enquiring, previewed from /faqs (the company's own facts are in
// the Company section just above, so the "what is / who founded" questions are left to that page).
const FAQ_PREVIEW = ["Can training be customized?", "Can TraininGenie deliver onsite training?", "How do certification and examinations work?", "What does the cost of a programme depend on?", "Who can enquire?"];
const faqPreview = FAQ_PREVIEW.map((question) => FAQS.find(([q]) => q === question)).filter((faq): faq is [string, string] => Boolean(faq));
// A dark fact card in the hero: a mono label, then hairline rows.
const factCard = "flex flex-col bg-night p-5 text-night-foreground transition-colors duration-200 hover:bg-night-raised";
const factRow = "flex items-baseline justify-between gap-4 border-t border-night-border py-2.5 type-ui";

/**
 * The landing page: a cream page with bulb-red actions and square corners. The hero is centred: the
 * name, the condensed slogan and the value line, then the animated bulb standing on circuit lines
 * that run in from both edges past topic chips, with the "what this is" statement on its left and
 * two dark fact cards on its right. Then a dark statement band with three counted facts, the client
 * grid, the four areas as tabs, the focused programmes as cards, who it is for, how the work runs,
 * the founder and company record, a short FAQ and the closing band.
 */
export default function Home() {
  return <>
    {/* Hero. The h1 reads "TraininGenie Transcend Beyond Growth": the name as a small line, then the
        condensed slogan as the display line, its full stop drawn by CSS. `sloganFont.variable` scopes
        the condensed Archivo face to this section. In the source the text comes first, then the bulb
        row, so a screen reader meets the h1 and the actions before anything else. */}
    <section className="relative isolate overflow-hidden bg-background">
      <div aria-hidden="true" className="hero-grid" />
      <Container className="pb-8 pt-10 sm:pt-14 lg:pt-20 xl:pb-5">
        <div className="mx-auto flex max-w-[52rem] flex-col items-center text-center">
          <h1 className="hero-rise">
            {/* The line above the headline: who this is, with the bulb mark, in plain medium type. */}
            <span className="mx-auto flex w-fit items-center gap-1.5 text-[0.9375rem] font-medium tracking-[-0.01em] text-foreground">Corporate training by
              {/* eslint-disable-next-line @next/next/no-img-element -- the 18px brand mark, already loaded by the header */}
              <img src="/logo_icon.png" alt="" width={315} height={279} className="ml-0.5 h-[18px] w-auto" />{COMPANY_NAME}</span>{" "}
            {/* Two lines: the first two words, then the last; the middle word is the quiet one. */}
            <span className="mt-6 block type-slogan text-foreground">
              {sloganWords.map((word, index) => <span key={word} className={index === 1 ? "text-taupe" : index === sloganWords.length - 1 ? "block after:content-['.']" : undefined}>{word}{index < sloganWords.length - 1 ? " " : ""}</span>)}
            </span>
          </h1>
          <p className="hero-rise mt-5 max-w-[26ch] text-[1.0625rem] leading-[1.4] tracking-[-0.015em] text-muted-foreground [--rise-delay:60ms] sm:max-w-[34ch] sm:text-[1.125rem]">{LANDING_HERO.lead}</p>
          <div data-cta-zone className="hero-rise mt-7 flex w-full flex-col gap-3 [--rise-delay:120ms] sm:w-auto sm:flex-row">
            <ButtonLink href={PRIMARY_CTA.href} arrow>{PRIMARY_CTA.label}</ButtonLink>
            <ButtonLink href="/corporate-training-services" variant="secondary">See all training topics</ButtonLink>
          </div>
        </div>

        {/* The bulb between the statement and the fact cards. From xl (1280px) one row of three, sharing a
            bottom edge; below it the bulb, then the statement, then the cards: three columns are too
            narrow for the statement and the cards on a 1024px screen. */}
        <div className="relative mt-6 grid items-end gap-x-10 gap-y-8 lg:mt-8 xl:grid-cols-[minmax(0,1fr)_minmax(300px,380px)_minmax(0,1fr)]">
          <CircuitField className="-z-10 max-xl:hidden" />
          <div className="hero-rise flex h-[30svh] max-h-[340px] min-h-[200px] items-center justify-center [--rise-delay:180ms] xl:order-2 xl:h-[min(48svh,420px)] xl:max-h-none xl:min-h-[330px] xl:pt-12">
            <div className="relative flex aspect-[1000/843] h-full max-w-full items-center"><div aria-hidden="true" className="bulb-light" /><ParticleBulb palette={BULB_LIGHT} /></div>
          </div>
          <div className="hero-rise [--rise-delay:240ms] xl:order-1 xl:pb-2">
            <p className="flex items-center gap-2 type-mono text-copy"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />In brief<span className="sr-only">: {heroCaption}</span></p>
            <p className="mt-4 max-w-[32rem] text-[1.375rem] leading-[1.16] tracking-[-0.035em] text-taupe sm:text-[1.75rem]"><span className="text-foreground">Technology, leadership and soft skills, management systems, and ISO standards and GRC.</span> Customized or standard, delivered online, onsite or hybrid.</p>
          </div>
          <div className="hero-rise grid gap-3 [--rise-delay:300ms] max-sm:hidden sm:grid-cols-2 xl:order-3">
            <a href="#training-areas" className={factCard}>
              <span className="type-mono text-night-muted">Training areas</span>
              <span className="mt-3 block">{AREAS.map((area) => <span key={area.slug} className={factRow}><span>{area.short}</span><span className="type-mono tabular-nums text-night-muted">{area.topics}</span></span>)}</span>
            </a>
            <a href="#how-we-work" className={factCard}>
              <span className="type-mono text-night-muted">{UI_LABELS.delivered}</span>
              <span className="mt-3 block">{DELIVERY_FORMATS.map((format) => <span key={format.name} className={factRow}><span>{format.name}</span></span>)}<span className={factRow}><span>Across India</span></span></span>
            </a>
          </div>
        </div>
      </Container>
    </section>

    {/* The dark statement band: what TraininGenie does in one two-tone sentence, the three ways it
        works, and three counted facts. */}
    <Section id="what-we-do" tone="night" labelledBy="what-we-do-heading" className="!py-16 lg:!py-24">
      <div data-reveal className="flex flex-col items-center text-center">
        <Label boxed>What we do</Label>
        <h2 id="what-we-do-heading" className="mt-10 max-w-[24ch] type-statement text-night-foreground">TraininGenie shapes training around your requirement, <span className="text-night-foreground/65">not a fixed syllabus. Organizations bring a capability need; we design and deliver the learning around it.</span></h2>
      </div>
      <StatRow tone="night" className="mt-12 lg:mt-20" items={[{ value: TOTAL_TOPICS, label: "Training topics" }, { value: COURSES.length, label: "Focused programmes" }, { value: AREAS.length, label: "Training areas" }]} />
      <ul data-reveal className="mt-10 grid gap-px border border-night-border bg-night-border lg:mt-14 lg:grid-cols-3">
        {LANDING_POINTS.map((point, index) => <li key={point.title} className="bg-night p-6 lg:p-8">
          <p className="type-mono tabular-nums text-night-muted">0{index + 1}</p>
          <h3 className="mt-4 type-h3 text-night-foreground">{point.title}</h3>
          <p className="mt-2.5 max-w-[34ch] type-small text-night-muted">{point.text}</p>
        </li>)}
      </ul>
      <div className="mt-10 flex justify-center"><TextLink href="/what-we-do" tone="night" arrow="right">See what we do</TextLink></div>
    </Section>

    {/* Selected clients, as a ruled grid of cells. The references note is shown once per page, in the
        footer's legal lines. */}
    <Section id="clients" labelledBy="clients-heading">
      <div data-reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <Label>Selected clients</Label>
          <h2 id="clients-heading" className="mt-4 max-w-[20ch] type-h2 text-foreground">Organizations we have trained.</h2>
        </div>
        <TextLink href="/clients-and-testimonials" arrow="right">See clients</TextLink>
      </div>
      <LogoCells className={HEAD.rowBody} />
    </Section>

    {/* Training areas, as tabs. */}
    <Section id="training-areas" tone="tint" labelledBy="training-areas-heading">
      <SectionHead id="training-areas-heading" layout="stack" label="Training areas" title={`Four training areas, ${TOTAL_TOPICS} topics.`} intro="Each programme can be adapted around the organization, the participants, and the outcome." />
      <div data-reveal className={HEAD.body}><AreaTabs areas={areaTabs} /></div>
      <div className={HEAD.action}><TextLink href="/corporate-training-services" arrow="right">All training topics</TextLink></div>
    </Section>

    {/* Focused programmes, as cards. */}
    <Section id="programmes" labelledBy="programmes-heading">
      <SectionHead id="programmes-heading" layout="stack" label="Focused programmes" title="Standard programmes, fine-tuned to your context." intro="Each has its own page: what it covers, who it is for, and how it is customized." />
      <ProgrammeCards className={HEAD.body} trailing={<Link href="/corporate-training-services" className="group/card block h-full">
        <HalftonePanel className="flex h-full min-h-[240px] flex-col justify-end gap-6 p-6 sm:p-8">
          <p className="flex items-center gap-2 type-mono text-white/85"><span aria-hidden="true" className="size-1.5 bg-white" />Not on this list?</p>
          <div>
            <p className="max-w-[22ch] type-h2 text-white">{TOTAL_TOPICS} topics across four areas, including communication, presentation skills and campus to corporate.</p>
            <span className="mt-6 flex items-center gap-1.5 text-[1rem] font-medium text-white">See all training topics<ArrowIcon className="size-4 transition-transform duration-200 ease-out group-hover/card:translate-x-[3px]" /></span>
          </div>
        </HalftonePanel>
      </Link>} />
    </Section>

    {/* Who it is for: each audience leads to its most relevant page, named under it. */}
    <Section id="who-it-is-for" divider labelledBy="who-heading">
      <SectionHead id="who-heading" label="Who it is for" title="Find the training for your team." />
      <div data-reveal className={`${HEAD.body} lg:pl-col-4`}>
        <ul aria-label="Who it is for" className="grid md:grid-cols-2 md:gap-x-10">
          {audienceRows.map((row) => <li key={row.label} className="border-border first:border-t md:[&:nth-child(2)]:border-t"><RowLink href={row.href} title={row.label} meta={row.meta} className="h-full" /></li>)}
        </ul>
      </div>
    </Section>

    {/* How we work: the three phases, how learning is reviewed, then on to the methodology. */}
    <Section id="how-we-work" tone="tint" labelledBy="how-we-work-heading">
      <SectionHead id="how-we-work-heading" label="How we work" title={<><span className="lg:block lg:whitespace-nowrap">Start with the requirement.</span>{" "}<span className="lg:block lg:whitespace-nowrap">Work backward from the outcome.</span></>} intro="The approach begins by understanding the client problem and the desired outcome." />
      <div data-reveal className={`${HEAD.body} lg:pl-col-4`}>
        <PhaseLine />
        <p className="mt-10 border-t border-border pt-5 type-ui text-copy lg:mt-12"><span className="font-medium text-foreground">{UI_LABELS.reviewed}:</span> {UI_LABELS.reviewedValue}.</p>
      </div>
      <div className={`${HEAD.action} lg:pl-col-4`}><TextLink href="/training-methodology" arrow="right">See how we work</TextLink></div>
    </Section>

    {/* Company: who stands behind it, with the founder and company facts. */}
    <Section id="company" labelledBy="company-heading">
      <SectionHead id="company-heading" label="Company" title="Founded and led by Mousumi Chakraborty." />
      <div data-reveal className={`${HEAD.body} lg:grid lg:grid-cols-12 lg:gap-x-10`}>
        <div className="grid gap-12 lg:col-span-9 lg:col-start-4 xl:grid-cols-9 xl:gap-x-10">
          <div className="xl:col-span-5">
            <p className="max-w-measure type-lead text-copy">Mousumi brings more than two decades of experience across multiple businesses and industries. Her experience includes navigating challenges involving people, process, products, and technology.</p>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 sm:gap-x-10 xl:gap-x-8">
              <TextLink href="/our-team">Founder profile</TextLink>
              <TextLink href={CONTACT_INFO.directorLinkedIn} external>Founder on LinkedIn</TextLink>
              <TextLink href="/about-us#company">Company record</TextLink>
            </div>
          </div>
          <FactList rows={companyFacts} layout="auto" className="max-w-[34rem] xl:col-span-4 xl:max-w-none" />
        </div>
      </div>
    </Section>

    {/* Common questions: the first five from /faqs, in Supply UI's accordion. */}
    <Section id="questions" divider labelledBy="questions-heading">
      <SectionHead id="questions-heading" label="Common questions" title="Before you enquire." />
      <div data-reveal className={`${HEAD.body} lg:pl-col-4`}>
        <Accordion className="landing-faq max-w-[46rem]">
          {faqPreview.map(([question, answer]) => <AccordionItem key={question} title={question}><p className="max-w-measure type-body text-copy">{answer}</p></AccordionItem>)}
        </Accordion>
      </div>
      <div className={`${HEAD.action} lg:pl-col-4`}><TextLink href="/faqs" arrow="right">All questions</TextLink></div>
    </Section>

    <ClosingBand visual={<div className="hidden w-[280px] lg:block"><ParticleBulb palette={BULB_DARK} intro={false} /></div>} />
    {jsonLd({ "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/#webpage`, name: `${COMPANY_NAME} | Corporate Training Company in India`, url: `${SITE_URL}/`, isPartOf: { "@id": WEBSITE_ID }, about: { "@id": ORGANIZATION_ID }, mainEntity: { "@type": "ItemList", name: `${COMPANY_NAME} training areas`, itemListElement: TRAINING_PILLARS.map((pillar, index) => ({ "@type": "ListItem", position: index + 1, name: pillar.title, description: pillar.description, url: `${SITE_URL}/${pillar.slug}` })) } })}
  </>;
}
