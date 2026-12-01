import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CompanyLinks } from "@/components/company/company-links";
import { ClosingBand } from "@/components/tg/closing-band";
import { FactList } from "@/components/tg/fact-list";
import { PageHero } from "@/components/tg/page-hero";
import { Label } from "@/components/tg/label";
import { Section } from "@/components/tg/section";
import { HEAD, SectionHead } from "@/components/tg/section-head";
import { TextLink } from "@/components/tg/text-link";
import { CONTACT_INFO, LEGAL_ENTITY, SITE_URL } from "@/data";
import { FOUNDER_ID, jsonLd, ORGANIZATION_ID, pageMetadata, WEBSITE_ID } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Mousumi Chakraborty, Founder Director", "Meet Mousumi Chakraborty, Founder Director of TraininGenie: a Bengaluru-based learning and business leader with more than two decades of experience.", "/our-team");

// The facts in the header beside the name. Only the site's own copy: the delivery units (the
// biography's own sentence, her most concrete achievement, so it leads), "more than two decades"
// (About page and FAQ), the institute and the four languages. Bengaluru is left to the intro and
// the biography, which already say it, and the role to the eyebrow above the name. The registered
// company closes the list, linked to its record on the About page; its middot trails the name, so a
// wrapped line never starts with one.
const glance: [string, ReactNode][] = [
  ["Delivery work", "Worked with teams establishing and executing mid-to-large delivery units"],
  ["Experience", "More than two decades, across multiple businesses and industries"],
  ["Studied at", "Birla Institute of Liberal Arts and Management Sciences"],
  ["Languages", "English, Hindi, Bengali, Odia"],
  ["Company", <>{LEGAL_ENTITY.name}{"\u00a0· "}<TextLink href="/about-us#company" size="sm">Company record</TextLink></>],
];

// Each principle links to the page that shows it in practice.
const principles = [
  { label: "Perspective", title: "Requirement first", text: "Start with the real capability need and work backward from the outcome.", href: "/training-methodology", link: "How we work" },
  { label: "Practice", title: "Learning by doing", text: "Make the experience useful, participatory, and connected to work.", href: "/about-us#philosophy", link: "The learning philosophy" },
  { label: "Values", title: "People and trust", text: "Build respectful relationships that support long-term capability.", href: "/about-us#values", link: "The PRIDE values" },
];

export default function Page() {
  return <>
    <PageHero crumbs={[{ label: "Founder Profile" }]} label="Founder Profile" eyebrow="Founder Director, TraininGenie" title="Mousumi Chakraborty" lead="Meet Mousumi Chakraborty, a Bengaluru-based learning and business leader focused on practical capability building." secondary={{ label: "About TraininGenie", href: "/about-us" }} aside={<FactList title="At a glance" layout="stacked" rows={glance} />}>
      {/* The verification link buyers look for first, directly under the lead */}
      <div className="mt-6"><TextLink href={CONTACT_INFO.directorLinkedIn} external>Founder on LinkedIn</TextLink></div>
    </PageHero>

    {/* Profile, in the page's dark statement band: her focus (the intro's own words) as the statement,
        then the biography in ruled cells. Text only: no portrait. */}
    <Section id="profile" tone="night" labelledBy="founder-profile" className="!py-16 lg:!py-24">
      <div data-reveal className="flex flex-col items-center text-center">
        <Label boxed>Profile</Label>
        <h2 id="founder-profile" className="mt-8 max-w-[22ch] type-statement text-night-foreground">Practical <span className="text-night-muted">capability building.</span></h2>
      </div>
      <div data-reveal className="mt-12 grid gap-px border border-night-border bg-night-border lg:mt-16 lg:grid-cols-3">
        <p className="bg-night p-6 type-body text-night-foreground lg:p-8">Mousumi brings experience across multiple businesses and industries, with a focus on people, process, products, and technology. Her work is grounded in understanding the requirement, building practical solutions, and helping teams apply learning in the workplace.</p>
        <p className="bg-night p-6 type-body text-night-muted lg:p-8">She has worked with teams establishing and executing mid-to-large delivery units focused on end-customer delight. As Founder Director, she leads TraininGenie, whose ambition is to become a learning provider of choice for participants and corporates.</p>
        <p className="bg-night p-6 type-body text-night-muted lg:p-8">Mousumi is based in Bengaluru. She studied at the Birla Institute of Liberal Arts and Management Sciences and works in English, Hindi, Bengali, and Odia.</p>
      </div>
    </Section>

    {/* The three working principles as ruled paper cells, each pointing to the page that shows it in
        practice. Each cell is a column, so the three links share one line. */}
    <Section id="principles" tone="tint" labelledBy="working-principles">
      <SectionHead id="working-principles" label="Working principles" title="Perspective, practice and values." />
      <ul data-reveal className={`${HEAD.body} grid border-l border-t border-border md:grid-cols-3`}>
        {principles.map((item, index) => <li key={item.title} className="flex flex-col border-b border-r border-border bg-surface p-5 md:p-7">
          <p className="flex items-baseline justify-between gap-4 type-mono text-muted-foreground"><span>{item.label}</span><span aria-hidden="true" className="tabular-nums text-accent">0{index + 1}</span></p>
          <h3 className="mt-6 type-h3 text-foreground md:mt-10">{item.title}</h3>
          <p className="mt-2.5 max-w-measure type-small text-copy">{item.text}</p>
          <div className="mt-auto pt-6"><TextLink href={item.href} arrow="right">{item.link}</TextLink></div>
        </li>)}
      </ul>
    </Section>

    <CompanyLinks current="/our-team" divider={false} />
    <ClosingBand />
    {jsonLd({ "@context": "https://schema.org", "@type": "ProfilePage", "@id": `${SITE_URL}/our-team#webpage`, url: `${SITE_URL}/our-team`, name: "Mousumi Chakraborty, Founder Director of TraininGenie", isPartOf: { "@id": WEBSITE_ID }, mainEntity: { "@type": "Person", "@id": FOUNDER_ID, name: "Mousumi Chakraborty", jobTitle: "Founder Director", url: `${SITE_URL}/our-team`, worksFor: { "@id": ORGANIZATION_ID }, alumniOf: { "@type": "CollegeOrUniversity", name: "Birla Institute of Liberal Arts and Management Sciences" }, sameAs: [CONTACT_INFO.directorLinkedIn] } })}
  </>;
}
