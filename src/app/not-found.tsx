import type { Metadata } from "next";
import { DocumentTitle } from "@/components/document-title";
import { SearchField } from "@/components/kit/command-menu";
import { ButtonLink } from "@/components/tg/button";
import { DotNumeral } from "@/components/tg/dot-numeral";
import { ClientOnly } from "@/components/utility/client-only";
import { LinkRows } from "@/components/tg/programme-list";
import { StatusState } from "@/components/utility/status-state";
import { COMPANY_NAME, COURSES, FAQS, METHOD_STEPS } from "@/data";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };

// Useful places to go from a broken link (the buttons above already lead home and to the training catalogue).
const links = [
  { href: "/about-us", title: "About TraininGenie", meta: "Vision, mission, values and the registered company" },
  { href: "/corporate-training-services#programmes", title: "Focused programmes", meta: `${COURSES.length} programme pages` },
  { href: "/training-methodology", title: "How we work", meta: `${METHOD_STEPS.length} steps, from requirement to review` },
  { href: "/faqs", title: "FAQs", meta: `${FAQS.length} questions answered` },
  { href: "/contact-us", title: "Contact", meta: "Email, phone and the enquiry form" },
];

// Site search needs JavaScript, so its trigger is only rendered in the browser; the links work without it. It
// comes after the links, in a paper panel, so its arrival once the page hydrates never pushes them down.
const after = <>
  <nav aria-labelledby="status-links" className="mt-12">
    <h2 id="status-links" className="flex items-center gap-2 type-mono text-muted-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />Where to go next</h2>
    <LinkRows items={links} className="mt-4" />
  </nav>
  <ClientOnly>
    <div className="mt-10 border border-border bg-surface p-5">
      <p className="flex items-center gap-2 type-mono text-muted-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />Or search the site</p>
      <SearchField placeholder="Search topics and pages" className="mt-3" />
    </div>
  </ClientOnly>
</>;

// "404" in the bulb's dot language, drawn large on the white page; it is the page's visible label, so the text label
// is for screen readers only.
const numeral = <DotNumeral value="404" size="lg" label="Error 404" className="mx-auto h-auto w-[272px] sm:w-[400px] lg:w-[470px]" />;

export default function NotFound() {
  return <>
    <DocumentTitle title={`Page not found | ${COMPANY_NAME}`} />
    <StatusState visual={numeral} label={<span className="tabular-nums">404</span>} hideLabel title="Page not found" after={after} actions={<>
      <ButtonLink href="/" className="max-sm:w-full">Return home</ButtonLink>
      <ButtonLink href="/corporate-training-services" variant="secondary" className="max-sm:w-full">All training topics</ButtonLink>
    </>}>
      The page you are looking for does not exist or has moved.
    </StatusState>
  </>;
}
