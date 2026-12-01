import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { lowerFirst } from "@/components/catalogue/utils";
import { PAST_TRAINING_GROUPS } from "@/components/company/past-training-groups";
import { EMBLEM_BY_PATH } from "@/components/brand/emblems";
import { areaByTitle } from "@/components/site/areas";
import { Chip } from "@/components/sui/surfaces";
import { Accordion, AccordionItem } from "@/components/sui/tabs";
import { ButtonLink } from "@/components/tg/button";
import { ClientProof } from "@/components/tg/client-proof";
import { ClosingBand } from "@/components/tg/closing-band";
import { ConceptList } from "@/components/tg/concept-list";
import { DeliveryLine } from "@/components/tg/delivery-line";
import { HalftonePanel } from "@/components/tg/halftone-panel";
import { IndexList } from "@/components/tg/index-list";
import { Label } from "@/components/tg/label";
import { ProgrammePageHero } from "@/components/tg/programme-page-hero";
import { RelatedProgrammes } from "@/components/tg/related-programmes";
import { Section } from "@/components/tg/section";
import { HEAD, RowHead, SectionHead } from "@/components/tg/section-head";
import { TextLink } from "@/components/tg/text-link";
import { ShareActions } from "@/components/utility/share-actions";
import { ARTICLES } from "@/content/articles";
import { CONTACT_INFO, COURSE_DETAILS, COURSES, SITE_URL } from "@/data";
import { METHOD_STEPS } from "@/data/methodology";
import { DELIVERY_PROMISE, UI_LABELS } from "@/data/site-copy";
import { jsonLd, ORGANIZATION_ID, pageMetadata } from "@/lib/seo";

export function generateStaticParams() { return COURSES.map((course) => ({ slug: course.slug })); }
// Only the programmes above exist: any other single-segment path is a 404 (the site's not-found page)
// without this page rendering at all.
export const dynamicParams = false;
// Each programme shares its own card (./opengraph-image.tsx and ./twitter-image.tsx) rather than the site's.
export function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { return params.then(({ slug }) => { const course = COURSES.find((item) => item.slug === slug); return course ? pageMetadata(course.title.includes("Corporate") ? course.title : course.title.replace(/ Training$/, " Corporate Training"), course.description, `/${course.slug}`, true) : {}; }); }

// Links to the programme's training area, by the area's short name: the header's second action, and
// the "Explore further" row's link (short enough to stay on one line on phones).
const AREA_LINKS: Record<string, { action: string; all: string }> = {
  "technology-training": { action: "Explore technology training", all: "All technology training" },
  "leadership-soft-skills-training": { action: "Explore leadership training", all: "All leadership training" },
  "itil-prince2-agile-training": { action: "Explore frameworks training", all: "All frameworks training" },
  "iso-standards-training": { action: "Explore ISO and GRC training", all: "All ISO and GRC training" },
};
// "ISO 27001 Training" -> "ISO 27001", "ReactJS Corporate Training" -> "ReactJS"
function subjectOf(title: string) { return title.replace(/( Corporate)? (Training|Workshop)$/, ""); }
// Keeps a version number with its name ("ITIL 4", "ISO 9001") when a heading wraps.
function keepNumbers(text: string) { return text.replace(/ (?=\d)/g, " "); }
// Keeps a hyphenated word whole ("full-stack") when a heading wraps, instead of breaking at its hyphen.
function keepHyphenated(text: string): ReactNode[] { return text.split(/(\S+-\S+)/).map((part, index) => index % 2 ? <span key={index} className="whitespace-nowrap">{part}</span> : part); }
// The opening sentence of the overview is set as the lead; the rest follows as body copy.
function splitLead(paragraph: string): [string, string] { const match = /^(.+?[.?!])\s+(?=[A-Z])/.exec(paragraph); return match ? [match[1], paragraph.slice(match[0].length)] : [paragraph, ""]; }

// A section opening beside its content: the label, then the h2, 20px apart, as in a stacked
// SectionHead, so every h2 on the page starts at column 1.
const headBlock = "flex flex-col items-start";
const headingClass = "mt-5 max-w-[22ch] type-h2 text-foreground";
// How a programme is customized: the methodology's requirement, assessment, customization and review
// steps, in its own words.
const CUSTOMIZE_STEPS = [0, 1, 2, 5].map((index) => METHOD_STEPS[index]);
// "What we discuss with you": three chips under the section's intro.
const DISCUSS = ["Audience", "Business objective", "Preferred format"];
// A Supply UI chip whose label may wrap (a long concept name on a narrow column) instead of widening the page.
const chipWrap = "h-auto min-h-8 whitespace-normal py-1.5 leading-[1.3]";
// A link in the hero's "At a glance" card: an ink link with a 1px underline that turns grey on hover,
// as TextLink does. Its hit area is padded to 45px (4px up, 22px down); the card's last row pads
// 10px up and 16px down instead, so it stays inside the card.
const glanceLinkBase = "relative underline decoration-1 underline-offset-4 transition-colors duration-200 ease-out hover:text-muted-foreground before:absolute before:inset-x-0";
const glanceLink = `${glanceLinkBase} before:-top-1 before:-bottom-[22px]`;
const glanceLastLink = `${glanceLinkBase} before:-top-[10px] before:-bottom-4`;
// A link inside running text (the founder's name), as on the methodology page: the same underline,
// with an invisible ::before padding the hit area to 44px tall. It never wraps, so that pad is one box.
const inlineLinkBase = "relative whitespace-nowrap underline decoration-1 underline-offset-4 transition-colors duration-200 ease-out before:absolute before:inset-x-0 before:-inset-y-[13px]";
const inlineLink = `${inlineLinkBase} text-foreground hover:text-muted-foreground`;
// The same link on the deep maroon Next steps panel.
const nightInlineLink = `${inlineLinkBase} font-medium text-night-foreground hover:text-night-muted print:text-foreground`;

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = COURSES.find((item) => item.slug === slug);
  const detail = COURSE_DETAILS[slug];
  if (!course || !detail) notFound();
  const subject = keepNumbers(subjectOf(course.title));
  const url = `${SITE_URL}/${course.slug}`;
  const area = areaByTitle(course.pillar);
  const related = detail.related.map((item) => COURSES.find((other) => other.slug === item)).filter((item) => item !== undefined);
  // PRINCE2 and Scrum name each other for PMOs combining the two.
  const crossCourse = detail.crossLink && COURSES.find((other) => other.slug === detail.crossLink?.[1]);
  const crossLink = detail.crossLink && crossCourse ? [detail.crossLink[0], crossCourse] as const : undefined;
  const [lead, leadRest] = splitLead(detail.overview[0] ?? "");
  const overviewBody = [leadRest, ...detail.overview.slice(1)].filter(Boolean);
  const areaLinks = AREA_LINKS[area.slug] ?? { action: `Explore ${area.title}`, all: `All ${lowerFirst(area.short)} training` };
  // "What is PRINCE2?", "What are Scrum and Agile?"
  const question = `${subject.includes(" and ") ? "What are" : "What is"} ${subject}?`;
  // The past trainings whose topic is this programme (today only the Design Thinking workshop).
  const delivered = PAST_TRAINING_GROUPS.flatMap((group) => group.items).filter((training) => training.programme?.href === `/${course.slug}`);
  // Practical facts beside the title: where the programme sits, how it is delivered and how learning
  // is reviewed (the method's pre- and post-assessment steps), who it is for, and, where the programme
  // is among the past trainings, a link back to them. The audience keeps its full stop: this is the
  // only place its sentence renders exactly as written. What the programme covers is listed under the
  // hero's actions instead.
  // Where a programme's FAQs cover examination arrangements, At a glance points to them.
  const examFaq = detail.faqs.some(([, answer]) => /examination/i.test(answer));
  const glance: [string, ReactNode][] = [
    ["Training area", <Link key="area" href={area.href} className={glanceLink}>{course.pillar}</Link>],
    ["Delivery formats", DELIVERY_PROMISE],
    [UI_LABELS.reviewed, UI_LABELS.reviewedValue],
    ["Who it is for", course.audience],
    [examFaq ? "Duration, pricing and exam" : "Duration and pricing", examFaq ? <>Agreed with you for each engagement. <Link key="exam" href="#faqs" className={delivered.length > 0 ? glanceLink : glanceLastLink}>See the FAQs below</Link></> : "Scoped with you"],
    ...(delivered.length > 0 ? [["Recently delivered", <Link key="delivered" href="/past-trainings" className={glanceLastLink}>{delivered.map((training) => training.title).join(", ")}</Link>] as [string, ReactNode]] : []),
  ];
  // The rest of the page in reading order, listed in the hero aside under At a glance.
  const contents: [string, string][] = [["#key-concepts", "Key concepts covered"], ["#audience", "Who should attend"], ["#overview", question], ["#customization", "Customization and delivery"], ["#next-steps", "Next steps"], ["#faqs", `${subject} training FAQs`], ["#related", "Other focused programmes"]];
  // The hero, Next steps and closing band pills all open the enquiry form with this programme as the
  // topic, and their "Email us" links start an email whose subject names it.
  const enquiryHref = `/contact-us?topic=${encodeURIComponent(course.title)}#enquiry`;
  // The hero and Next steps pills name the programme, as the area pages' pills name their area.
  const discussLabel = `Discuss ${subject} training`;
  const emailSubject = `Training enquiry: ${course.title}`;

  return <>
    {/* The visible trail names the Training level above the area (by its short name on phones, so
        the trail reads in full there); the BreadcrumbList JSON-LD keeps its area → programme trail.
        Beside the text, the deep maroon halftone panel carries the programme's emblem and the
        "At a glance" card; the page's own index follows it as one closed disclosure row. What the
        programme covers is the text column's footer, as chips, from lg, under the client proof. Phones
        skip the chips, as the Key concepts band right after the hero lists them. */}
    <ProgrammePageHero
      crumbs={[{ label: "Training", href: "/corporate-training-services" }, { label: area.title, href: area.href, short: area.short }, { label: course.title }]}
      ldCrumbs={[{ label: course.pillar, href: area.href }, { label: course.title }]}
      label="Focused programme"
      title={course.title}
      lead={course.description}
      emblem={EMBLEM_BY_PATH[`/${course.slug}`]}
      panelLabel={area.short}
      glance={glance}
      aside={<IndexList id="on-this-page" title="On this page" collapsible="always" className="mt-4 print:hidden" sections={[{ rows: contents.map(([href, label]) => ({ href, label })) }]} />}
      proof={<ClientProof className="mt-8 sm:mt-10" />}
      footer={<div className="mt-10 max-lg:hidden lg:mt-12">
        <p className="flex items-center gap-2 type-mono text-muted-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />Covers</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {detail.concepts.map((concept) => <li key={concept.name} className="max-w-full"><Chip size="sm" className={chipWrap}>{concept.name}</Chip></li>)}
        </ul>
      </div>}
    >
      <div data-cta-zone className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
        <ButtonLink href={enquiryHref}>{discussLabel}</ButtonLink>
        <ButtonLink href={area.href} variant="secondary">{areaLinks.action}</ButtonLink>
      </div>
      {/* Individuals land here from search too; the enquiry form's "Training for myself" request type and the "Who can enquire?" FAQ cover them. */}
      <p className="mt-4 type-small text-muted-foreground">Enquiring for your team or for yourself? Use the same form.</p>
    </ProgrammePageHero>

    {/* The programme itself first, on the deeper cream band: what it covers, as a ruled grid of cells. */}
    <Section id="key-concepts" tone="tint" labelledBy="concepts-heading">
      <SectionHead id="concepts-heading" layout="stack" label="What participants learn" title="Key concepts covered" intro="The emphasis, examples, and exercises are shaped around the team's context and objectives." />
      <ConceptList items={detail.concepts} className={HEAD.body} />
    </Section>

    {/* Who should attend, as one statement, beside what they can do afterwards on a dark fact card. */}
    <Section id="audience" labelledBy="audience-heading">
      <div className="grid gap-y-10 lg:grid-cols-12 lg:items-start lg:gap-x-10">
        <div data-reveal className={`${headBlock} lg:col-span-7`}>
          <Label>Who should attend</Label>
          <h2 id="audience-heading" className="mt-5 max-w-[24ch] type-statement text-foreground"><span className="text-muted-foreground">Designed for</span> {keepHyphenated(lowerFirst(course.audience))}</h2>
        </div>
        <div data-reveal className="bg-night p-5 text-night-foreground sm:p-6 lg:col-span-5">
          <h3 className="flex items-start gap-2 type-mono text-night-muted"><span aria-hidden="true" className="mt-[0.45em] size-1.5 shrink-0 bg-accent" />After the programme, participants can</h3>
          <ol className="mt-5">
            {detail.outcomes.map((outcome, index) => <li key={outcome} className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-night-border py-3.5">
              <span aria-hidden="true" className="pt-[0.2em] type-mono tabular-nums text-night-muted">{String(index + 1).padStart(2, "0")}</span>
              <span className="type-ui text-night-foreground">{outcome}</span>
            </li>)}
          </ol>
        </div>
      </div>
    </Section>

    {/* In brief, for readers new to the subject, straight after who should attend and before how the
        programme is shaped: the question beside its answer, the overview's opening sentence as the
        lead (in ink), the rest beneath it. */}
    <Section id="overview" divider labelledBy="overview-heading">
      <div className="grid gap-y-8 lg:grid-cols-12 lg:gap-x-10">
        <div data-reveal className={`${headBlock} lg:col-span-4`}>
          <Label>In brief</Label>
          <h2 id="overview-heading" className={headingClass}>{question}</h2>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <p className="max-w-measure type-lead text-foreground">{lead}</p>
          {overviewBody.length > 0 && <div className="mt-5 space-y-5">
            {overviewBody.map((paragraph) => <p key={paragraph.slice(0, 40)} className="max-w-measure type-body text-copy">{paragraph}</p>)}
          </div>}
        </div>
      </div>
    </Section>

    {/* How the programme is shaped and run, on the deeper cream band: the four steps as a numbered
        ruled list, what to discuss and the delivery formats (the method itself is set out on the
        methodology page), then the next step. */}
    <Section id="customization" tone="tint" labelledBy="customization-heading">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-y-10 lg:grid-cols-12 lg:gap-x-10">
        <div data-reveal className={`${headBlock} lg:col-span-4`}>
          <Label>Customization and delivery</Label>
          {/* Its last two words stay together, except below 360px, where together they are wider than the column. */}
          <h2 id="customization-heading" className={headingClass}>How is the <span className="whitespace-nowrap max-[359px]:whitespace-normal">programme customized?</span></h2>
          <p className="mt-6 max-w-measure type-body text-copy">TraininGenie uses a requirements-driven approach. Standard offerings can be fine-tuned to specific requirements.</p>
          <p className="mt-8 type-mono text-muted-foreground">What we discuss with you</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {DISCUSS.map((item) => <li key={item}><Chip size="sm">{item}</Chip></li>)}
          </ul>
        </div>
        <div className="min-w-0 lg:col-span-7 lg:col-start-6">
          <ol className="border-t border-border-strong">
            {CUSTOMIZE_STEPS.map(([, title, text], index) => <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-border py-5 sm:grid-cols-[4rem_1fr] lg:py-6">
              <span aria-hidden="true" className="pt-[0.3em] type-mono tabular-nums text-accent">{`0${index + 1}`}</span>
              <span className="block">
                <span className="block type-h4 text-foreground">{title}<span className="sr-only">.</span></span>
                <span className="mt-1.5 block max-w-measure type-ui text-copy">{text}</span>
              </span>
            </li>)}
          </ol>
          {/* What follows the steps, as further rows of the same ruled list, evenly spaced: the companion
              programme, any related reading, then the delivery formats with the link to the method
              (side by side from md). The steps' last rule opens the group and a hairline parts its rows. */}
          <div className="divide-y divide-border">
            {crossLink && <p className="py-4 type-ui text-copy">{crossLink[0]}: <Link href={`/${crossLink[1].slug}`} className={inlineLink}>{crossLink[1].title}</Link>.</p>}
            {/* Articles that compare this programme's subject with another. A long title wraps on phones. */}
            {ARTICLES.filter((article) => article.courses.includes(course.slug)).map((article) => <p key={article.slug} className="py-4 type-ui text-copy">Related reading: <Link href={`/blog/${article.slug}`} className={`${inlineLink} max-sm:whitespace-normal`}>{article.title}</Link></p>)}
            <div className="flex flex-col items-start gap-3 pt-4 md:flex-row md:items-baseline md:justify-between md:gap-6">
              <DeliveryLine className="!border-t-0 !pt-0" />
              <TextLink href="/training-methodology" arrow="right">See how we work</TextLink>
            </div>
          </div>
        </div>
      </div>
      {/* Where a reader is ready to act, as a deep maroon halftone panel: how an engagement is scoped
          and who stands behind it, then the enquiry button with "Email us" beside it (the address
          itself is in the footer and on the contact page), and on a row of their own the quiet Share
          and Print actions for passing the programme on to an approver. The panel's dots keep to a
          strip along its top edge (behind the boxed label on phones, within the top padding from lg),
          so none show through the body text. `data-cta-zone` tells the
          phone's sticky enquiry bar to step aside while this button is on screen, so the two never
          double up. */}
      <HalftonePanel tone="night" angle="200deg" dotsClassName="inset-x-0 top-0 h-20 lg:h-6" className="mt-12 text-night-foreground lg:mt-16 print:bg-transparent print:text-foreground">
        <div id="next-steps" data-cta-zone className="grid scroll-mt-24 gap-y-6 p-6 sm:p-8 lg:grid-cols-12 lg:gap-x-10 lg:p-12">
          <div className="lg:col-span-4">
            <Label boxed>{subject} training</Label>
            <h3 className="mt-6 type-h2 text-night-foreground print:text-foreground">Next steps</h3>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="max-w-measure type-body text-night-foreground print:text-foreground">Each engagement is scoped with you: programme duration, delivery mode, pricing, and certification or examination arrangements are agreed around your team&apos;s requirement. Pricing depends on duration, group size, delivery format and the level of customization.</p>
            <p className="mt-4 max-w-measure type-body text-night-foreground print:text-foreground">TraininGenie is led by its founder, <Link href="/our-team" className={nightInlineLink}>Mousumi Chakraborty</Link>, who brings more than two decades of experience across multiple businesses and industries.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              {/* The enquiry form's topic is prefilled with this programme, and the email's subject names it. */}
              <ButtonLink href={enquiryHref} variant="light" arrow className="max-sm:w-full">{discussLabel}</ButtonLink>
              <TextLink href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(emailSubject)}`} tone="night">{UI_LABELS.emailUs}</TextLink>
            </div>
            <ShareActions title={course.title} url={url} tone="night" className="mt-6 border-t border-night-border pt-4" />
          </div>
        </div>
      </HalftonePanel>
    </Section>

    {/* The questions in Supply UI's accordion, then the link to the site-wide FAQs: beside the heading
        from lg, after the answers on phones, so a phone reader meets the questions before a way off
        the page. Version numbers stay with their names in the visible questions ("ITIL 4"); the
        FAQPage JSON-LD below keeps the strings exactly as written. */}
    <Section id="faqs" labelledBy="faqs-heading">
      <div className="grid gap-y-8 lg:grid-cols-12 lg:gap-x-10">
        <div data-reveal className={`${headBlock} lg:col-span-4`}>
          <Label>Questions</Label>
          <h2 id="faqs-heading" className={headingClass}>{subject} training FAQs</h2>
          <p className="mt-6 max-lg:hidden"><TextLink href="/faqs" arrow="right">Read the FAQs</TextLink></p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <Accordion className="landing-faq">
            {detail.faqs.map(([faqQuestion, answer]) => <AccordionItem key={faqQuestion} title={keepNumbers(faqQuestion)}><p className="max-w-measure type-body text-copy">{answer}</p></AccordionItem>)}
          </Accordion>
          <p className="mt-6 lg:hidden"><TextLink href="/faqs" arrow="right">Read the FAQs</TextLink></p>
        </div>
      </div>
    </Section>

    {/* The related programmes as the site's programme cards, with the link to the whole area. */}
    <Section id="related" divider labelledBy="related-heading">
      <RowHead id="related-heading" label="Explore further" title="Other focused programmes" action={<TextLink href={area.href} size="sm">{areaLinks.all}</TextLink>} />
      <RelatedProgrammes items={related} className={HEAD.rowBody} />
    </Section>

    <ClosingBand href={enquiryHref} emailSubject={emailSubject} />

    {jsonLd({ "@context": "https://schema.org", "@type": "Course", "@id": `${url}#course`, name: course.title, description: course.description, url, inLanguage: "en-IN", teaches: detail.concepts.map((concept) => concept.name), audience: { "@type": "Audience", audienceType: course.audience }, provider: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "TraininGenie", url: SITE_URL } })}
    {jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", "@id": `${url}#faq`, url, mainEntity: detail.faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) })}
  </>;
}
