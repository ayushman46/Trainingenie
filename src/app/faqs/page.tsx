import type { Metadata } from "next";
import { ClosingBand } from "@/components/tg/closing-band";
import { PageHero } from "@/components/tg/page-hero";
import { Section } from "@/components/tg/section";
import { FaqSearch, type FaqGroup, type FaqLink } from "@/components/tg/faq-search";
import { COURSES, FAQS, SITE_URL, TRAINING_PILLARS } from "@/data";
import { jsonLd, ORGANIZATION_ID, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Corporate Training FAQs", "Answers to common questions about TraininGenie: who we are, who founded the company, where we are based, and how our corporate training works.", "/faqs");

// The question count is shown once, in the search status ("N questions in 2 topics"), not repeated here.
const meta = [`${TRAINING_PILLARS.length} training areas`, `${COURSES.length} focused programmes`];

// Words that each find one of the questions below, shown as grey search-term pills. Five short ones; they wrap
// under "Try" in the desktop search column and on phones ("Exam" finds the certification question, "Vendor" the
// vendor registration one).
const suggestions = ["Founder", "Customized", "Onsite", "Exam", "Vendor"];

// The questions sorted by what the reader wants to know: a buyer's questions about training and delivery come
// first, then the company (the spelling of the name last). Each group lists its questions in this order. Each name must match a question in
// FAQS exactly; anything left out is still listed, under "Other questions".
const groups: FaqGroup[] = [
  { id: "training", title: "Training and delivery", questions: ["Can TraininGenie deliver onsite training?", "Can training be customized?", "What training does TraininGenie offer?", "Who is TraininGenie's training for?", "Who can enquire?", "How do certification and examinations work?", "What does the cost of a programme depend on?"] },
  { id: "company", title: "About the company", questions: ["What is TraininGenie?", "Who founded TraininGenie?", "Where is TraininGenie based?", "Is TraininGenie a registered company?", "How do we register TraininGenie as a vendor?", "How do I contact TraininGenie?", "Is it TraininGenie or Training Genie?"] },
];

// Where to read more after an answer.
const related: Record<string, FaqLink> = {
  "What is TraininGenie?": { href: "/about-us", label: "About TraininGenie" },
  "Who founded TraininGenie?": { href: "/our-team", label: "Founder profile" },
  "Where is TraininGenie based?": { href: "/contact-us", label: "Contact details" },
  "What training does TraininGenie offer?": { href: "/corporate-training-services", label: "All training topics" },
  "Can training be customized?": { href: "/training-methodology", label: "See how we work" },
  "Who is TraininGenie's training for?": { href: "/clients-and-testimonials", label: "Selected clients" },
  "Who can enquire?": { href: "/contact-us", label: "Contact us" },
  "Can TraininGenie deliver onsite training?": { href: "/contact-us#enquiry", label: "Share your format and location" },
  "How do we register TraininGenie as a vendor?": { href: "/contact-us?type=vendor#enquiry", label: "Request vendor registration documents" },
  "How do I contact TraininGenie?": { href: "/contact-us#enquiry", label: "Go to the enquiry form" },
  "What does the cost of a programme depend on?": { href: "/contact-us#enquiry", label: "Share your requirement" },
};

// The hero's dark fact card: the number of questions (counted from FAQS), then each topic with its own count,
// as a jump to that group.
const placed = (group: FaqGroup) => group.questions.filter((name) => FAQS.some(([question]) => question === name)).length;
const factCard = <div className="bg-night p-5 text-night-foreground">
  <p className="type-mono text-night-muted">Questions answered</p>
  <p className="mt-3 flex items-baseline gap-2"><span className="type-figure">{FAQS.length}</span><span className="type-ui text-night-muted">in {groups.length} topics</span></p>
  <ul className="mt-4">
    {groups.map((group) => <li key={group.id}><a href={`#faq-${group.id}`} className="flex min-h-11 items-baseline justify-between gap-4 border-t border-night-border py-2.5 type-ui decoration-1 underline-offset-4 hover:underline"><span>{group.title}</span><span className="type-mono tabular-nums text-night-muted">{placed(group)}</span></a></li>)}
  </ul>
</div>;

export default function Page() {
  return <>
    <PageHero crumbs={[{ label: "Frequently Asked Questions" }]} label="FAQs" title="Frequently Asked Questions" size="compact" meta={meta} aside={factCard} lead="Clear answers about corporate training and certification preparation with TraininGenie." />
    {/* The questions, grouped, in Supply UI's accordion, in the page's deeper cream band. */}
    <Section tone="tint" labelledBy="questions-heading">
      <FaqSearch items={FAQS} groups={groups} related={related} suggestions={suggestions} title="Find an answer" intro="Who we are, who founded the company, where we are based, and how our corporate training works." />
    </Section>
    {jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", "@id": `${SITE_URL}/faqs#faq`, url: `${SITE_URL}/faqs`, about: { "@id": ORGANIZATION_ID }, mainEntity: FAQS.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) })}
    <ClosingBand title="Still have a question? Ask TraininGenie directly." />
  </>;
}
