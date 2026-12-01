import type { Metadata } from "next";
import { lowerFirst } from "@/components/catalogue/utils";
import { AREAS, PHASES, TOTAL_TOPICS } from "@/components/site/areas";
import { AreaRows } from "@/components/tg/area-rows";
import { ClosingBand } from "@/components/tg/closing-band";
import { DeliveryLine } from "@/components/tg/delivery-line";
import { IndexList } from "@/components/tg/index-list";
import { Label } from "@/components/tg/label";
import { MethodSteps, phaseId, stepRange } from "@/components/tg/method-steps";
import { PageHero } from "@/components/tg/page-hero";
import { ProgrammeList } from "@/components/tg/programme-list";
import { Section } from "@/components/tg/section";
import { HEAD, SectionHead } from "@/components/tg/section-head";
import { StatRow } from "@/components/tg/stat-row";
import { TextLink } from "@/components/tg/text-link";
import { COURSES, METHOD_CONSTANTS, METHOD_STEPS } from "@/data";
import { DELIVERY_FORMATS, UI_LABELS } from "@/data/site-copy";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Corporate Training Methodology", "Understand TraininGenie's requirements-driven approach to customized corporate training and practical learning.", "/training-methodology");

// A same-page link inside running text, set like TextLink: an ink underline that turns grey on hover
// (no red). An invisible ::before pads the hit area to at least 44px tall without moving the line or
// enlarging the focus ring.
const inlineLink = "relative text-foreground before:absolute before:inset-x-0 before:-inset-y-[13px] underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-muted-foreground";

// The two halves of every engagement: the stated sentence, then what each part means, in the site's own words
// (the page intro, the method and the Shape phase). Only definitions that add to the sentence above them; the
// activities and the levels of customization point to the step that names them, rather than listing them again.
const contrast = [
  { title: "What stays consistent", text: METHOD_CONSTANTS.consistent, parts: [
    ["Requirement first", "Every engagement starts with a discussion of the client problem and the desired outcome."],
    ["Starting point", "Pre-assessments or discussion clarify capability needs before the programme is shaped; see step 2."],
    ["Review", "Post-assessments, feedback and the agreed objectives review the learning; see step 6."],
    ["The method", <a key="method" href="#method" className={inlineLink}>Understand, Shape, Deliver</a>],
  ] },
  { title: "What can change", text: METHOD_CONSTANTS.changeable, parts: [
    ["Emphasis and examples", "Adapted around the organization, the participants, and the outcome."],
    ["Learning activities", "Discussed for each engagement; see step 4."],
    ["Delivery choices", "Online, onsite or hybrid."],
    ["Level of customization", "From a fine-tuned standard offering to a need-based intervention; see step 3."],
  ] },
] as const;

// How learning is reviewed is the method's two measuring steps, 02 (pre-assessments or discussion) and
// 06 (post-assessments, feedback and the agreed objectives). The steps above already show both in full,
// so #review answers "how is it measured?" in one line, and the glance row names the two steps by title.
const reviewTitles = METHOD_STEPS.filter(([number]) => number === "02" || number === "06").map(([, title]) => title);

const meta = [`${METHOD_STEPS.length} steps, from requirement to review`, "Online, onsite or hybrid", `${TOTAL_TOPICS} topics`];

// The three phases as jump links, then how learning is reviewed, so the whole method can be read at a
// glance before the detail.
// Below lg it folds into one closed row, as the phases start right under the hero.
const glance = <IndexList id="glance-heading" title="The method at a glance" collapsible sections={[{
  rows: PHASES.map((phase) => ({
    href: `#${phaseId(phase.name)}`,
    label: `${phase.name} · ${stepRange(phase.steps)}`,
    sub: phase.steps.map(([, title], index) => index ? lowerFirst(title) : title).join(", "),
    arrow: "down" as const,
  })).concat({ href: "#review", label: "How learning is reviewed", sub: reviewTitles.map((title, index) => index ? lowerFirst(title) : title).join(", "), arrow: "down" as const }),
}]} />;

export default function Page() {
  return <>
    <PageHero crumbs={[{ label: "Training Methodology" }]} label="How we work" title="Training Methodology" lead="TraininGenie works backward from the client problem and desired outcome to formulate a training solution that fits the actual requirement." meta={meta} aside={glance} />

    {/* The method, opened by the page's dark statement band: the heading as a two-tone statement (it
        breaks after its first sentence, as on the landing page), the intro, and three facts counted
        from the method's own data. */}
    <Section id="method" tone="night" labelledBy="method-heading" className="!py-16 lg:!py-24">
      <div data-reveal className="flex flex-col items-center text-center">
        <Label boxed>{`The method, in ${METHOD_STEPS.length} steps`}</Label>
        <h2 id="method-heading" className="mt-8 type-statement text-night-foreground"><span className="block">Start with the requirement.</span> <span className="block text-night-muted">Work backward from the outcome.</span></h2>
        <p className="mt-8 max-w-measure type-lead text-night-muted">The approach begins by understanding the client problem and the desired outcome. That context shapes the learning experience, the activities, and the practical application.</p>
      </div>
      <StatRow tone="night" className="mt-10 border-t border-night-border lg:mt-14" items={[{ value: PHASES.length, label: "Phases" }, { value: METHOD_STEPS.length, label: "Steps, from requirement to review" }, { value: DELIVERY_FORMATS.length, label: "Delivery formats" }]} />
    </Section>

    {/* The six steps as one numbered, ruled sequence in three phases: Understand, Shape, Deliver. */}
    <Section id="steps" ariaLabel={`The ${METHOD_STEPS.length} steps`}>
      <MethodSteps />
      <DeliveryLine className="mt-10" />

      {/* How learning is reviewed: one ruled paper row in the landing's words, naming the two steps
          above that measure it (no repeat of their text). */}
      <section id="review" aria-labelledby="review-heading" className="mt-12 grid scroll-mt-28 border border-border bg-surface lg:mt-16 lg:grid-cols-12">
        <div data-reveal className="p-5 max-lg:pb-0 md:p-7 lg:col-span-4">
          <h3 id="review-heading" className="type-h3 text-foreground">How learning is reviewed</h3>
        </div>
        <div className="p-5 md:p-7 lg:col-span-8 lg:border-l lg:border-border">
          <p className="type-mono text-accent">Before and after</p>
          <p className="mt-2 type-body text-copy">{UI_LABELS.reviewedValue} (steps 2 and 6).</p>
        </div>
      </section>
    </Section>

    {/* What is fixed and what is shaped, on the deeper cream band: two ruled paper cells, each with
        what its parts mean as a description list, then the way on to the catalogue. */}
    <Section id="every-engagement" tone="tint" labelledBy="every-engagement-heading">
      <SectionHead id="every-engagement-heading" label="Every engagement" title="Consistent in approach, shaped in the detail." />
      <div className={`${HEAD.body} grid border-l border-t border-border md:grid-cols-2`}>
        {contrast.map((side, index) => <div key={side.title} className="border-b border-r border-border bg-surface p-5 md:p-7">
          <p aria-hidden="true" className="type-mono tabular-nums text-accent">0{index + 1}</p>
          <h3 className="mt-4 type-h3 text-foreground">{side.title}</h3>
          <p className="mt-2.5 max-w-measure type-small text-copy">{side.text}</p>
          <dl className="mt-6 border-t border-border">
            {side.parts.map(([term, detail]) => <div key={term} className="border-b border-border py-4 last:border-b-0 last:pb-0">
              <dt className="type-mono text-muted-foreground">{term}</dt>
              <dd className="mt-1.5 type-ui text-copy">{detail}</dd>
            </div>)}
          </dl>
        </div>)}
      </div>
      <div className={HEAD.action}><TextLink href="/corporate-training-services" arrow="right">All training topics</TextLink></div>
    </Section>

    {/* The same method behind each training area and each focused programme. */}
    <Section id="where-it-applies" labelledBy="where-it-applies-heading">
      <SectionHead id="where-it-applies-heading" label="Where it applies" title={`One method, across all ${AREAS.length} training areas.`} intro="The same steps sit behind each training area and each focused programme." />
      <AreaRows descriptionKey="description" className="mt-12 lg:mt-16" />
      {/* The focused programmes as open link rows, each with its training area, so the list scans like an index.
          Two columns, not three: at three, most titles wrap beside their area name. */}
      <div className="mt-14 grid gap-y-6 lg:grid-cols-12 lg:gap-x-10">
        <h3 className="lg:col-span-3 lg:pt-4"><Label as="span">{COURSES.length} focused programmes</Label></h3>
        <ProgrammeList columns={2} className="lg:col-span-9" />
      </div>
    </Section>

    <ClosingBand />
  </>;
}
