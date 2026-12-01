import type { ReactNode } from "react";
import { EmblemDots } from "@/components/brand/emblem-dots";
import type { EmblemName } from "@/components/brand/emblems";
import { breadcrumbJsonLd } from "@/lib/seo";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Container } from "./container";
import { HalftonePanel } from "./halftone-panel";
import { Label } from "./label";

/** A text h1 of three or more words keeps its last two together (as PageHero does), except below 360px. */
function keepLastPair(title: string) {
  const words = title.split(" ");
  if (words.length < 3) return title;
  return <>{words.slice(0, -2).join(" ")} <span className="min-[360px]:whitespace-nowrap">{words.slice(-2).join(" ")}</span></>;
}

/**
 * A focused programme's opening: breadcrumbs, then the label, the h1, the lead and `children` (the
 * actions), `proof` (the client proof) and `footer` (what it covers), top-aligned at their own spacing, in columns 1–6, beside a deep maroon halftone panel in
 * columns 7–12 that carries the programme's dot-matrix emblem, the area's name and a paper
 * "At a glance" card of hairline rows (two columns of rows from `xl`, an odd last row across both). `aside` follows the panel (the page's own index). From `lg`
 * the two columns are equally tall: the panel's emblem band is short (112px at least) and takes up whatever
 * height the text column has to spare, so the aside ends level with the footer without gaps opening
 * between the text's blocks. Below `lg` the panel follows the text. Emits the BreadcrumbList JSON-LD as PageHero does: `ldCrumbs` overrides
 * its items when they differ from the visible `crumbs`.
 */
export function ProgrammePageHero({ crumbs, ldCrumbs, label, title, lead, emblem, panelLabel, glanceTitle = "At a glance", glance, aside, proof, footer, children }: { crumbs: Crumb[]; ldCrumbs?: Crumb[]; label: ReactNode; title: string; lead: ReactNode; emblem?: EmblemName; panelLabel: ReactNode; glanceTitle?: string; glance: [term: string, detail: ReactNode][]; aside?: ReactNode; proof?: ReactNode; footer?: ReactNode; children?: ReactNode }) {
  return <header className="bg-background">
    <Container className="pb-12 pt-8 sm:pt-10 md:pb-16 lg:pb-20 lg:pt-12">
      <Breadcrumbs items={crumbs} />
      <div className="mt-8 grid gap-y-12 lg:mt-12 lg:grid-cols-12 lg:gap-x-10">
        <div className="min-w-0 lg:col-span-6">
          <div>
            <Label>{label}</Label>
            <h1 className="mt-5 max-w-[20ch] type-display text-foreground">{keepLastPair(title)}</h1>
            <p className="mt-7 max-w-measure type-lead text-copy">{lead}</p>
            {children}
          </div>
          {proof && <div>{proof}</div>}
          {footer && <div>{footer}</div>}
        </div>
        <div data-hero-aside className="min-w-0 lg:col-span-6 lg:flex lg:flex-col">
          <HalftonePanel tone="night" angle="160deg" className="p-4 sm:p-6 lg:flex lg:flex-1 lg:flex-col print:bg-transparent print:p-0">
            {/* The emblem's band: the area's name on the left, the emblem on the right edge. */}
            <div className="relative flex h-40 items-start sm:h-52 lg:h-auto lg:min-h-28 lg:flex-1 print:hidden">
              <p className="flex items-center gap-2 type-mono text-night-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />{panelLabel}</p>
              {emblem && <EmblemDots name={emblem} tone="night" columns={34} className="absolute -right-1 -top-1 -z-10 h-[calc(100%+0.5rem)] w-auto opacity-90 sm:-top-2 lg:max-h-52" />}
            </div>
            <div className="bg-surface px-5 pb-1 pt-5 text-foreground">
              <p className="flex items-center gap-2 type-mono text-muted-foreground"><span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />{glanceTitle}</p>
              <dl className="mt-4 xl:grid xl:grid-cols-2 xl:gap-x-6">
                {glance.map(([term, detail]) => <div key={term} className="border-t border-border py-3 xl:last:odd:col-span-2">
                  <dt className="type-mono text-muted-foreground">{term}</dt>
                  <dd className="mt-1 type-ui text-foreground">{detail}</dd>
                </div>)}
              </dl>
            </div>
          </HalftonePanel>
          {aside}
        </div>
      </div>
    </Container>
    {breadcrumbJsonLd(ldCrumbs ?? crumbs)}
  </header>;
}
